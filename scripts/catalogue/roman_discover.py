
from pathlib import Path
from urllib.parse import urlparse

import json
import re
import time

from playwright.sync_api import (
    sync_playwright,
    TimeoutError as PlaywrightTimeoutError,
)


# ==========================================
# JATI. AUTOMATIC CATALOGUE DISCOVERY
# BRAND: ROMAN
# ==========================================

CATALOGUE_URL = "https://roman.co.id/id/products"

REPORT_FILE = Path(
    "scripts/catalogue/roman-discovery.json"
)

WAREHOUSE_FILE = Path(
    "src/data/warehouse/roman.ts"
)

VERIFICATION_FILE = Path(
    "src/data/romanVerification.ts"
)

MAX_SCROLLS = 30
SCROLL_DELAY = 1.5


def normalize_name(name):
    return re.sub(
        r"[^a-z0-9]+",
        "",
        name.lower().strip()
    )


def make_slug(name):
    return re.sub(
        r"[^a-z0-9]+",
        "-",
        name.lower().strip()
    ).strip("-")


# ==========================================
# WAREHOUSE DATA
# ==========================================

def load_warehouse_names():

    content = WAREHOUSE_FILE.read_text(
        encoding="utf-8"
    )

    match = re.search(
        r"romanWarehouseNames\s*=\s*\[(.*?)\]",
        content,
        re.DOTALL
    )

    if not match:
        raise ValueError(
            "Roman warehouse array not found"
        )

    return re.findall(
        r'"([^"]+)"',
        match.group(1)
    )


def load_verified_names():

    content = VERIFICATION_FILE.read_text(
        encoding="utf-8"
    )

    match = re.search(
        r"romanVerifiedNames[^=]*=\s*\{(.*?)\}",
        content,
        re.DOTALL
    )

    if not match:
        raise ValueError(
            "Roman verification registry not found"
        )

    pairs = re.findall(
        r"""(?:["']([^"']+)["']|([a-zA-Z_$][\w$]*))"""
        r"""\s*:\s*["']([^"']+)["']""",
        match.group(1)
    )

    mappings = {
        normalize_name(quoted or unquoted): official
        for quoted, unquoted, official in pairs
    }

    if not mappings:
        raise ValueError(
            "Verification registry contains no readable mappings"
        )

    return mappings


# ==========================================
# PRODUCT EXTRACTION
# ==========================================

def extract_products(page):

    images = page.locator("img").evaluate_all(
        """elements => elements.map(img => {
            const link = img.closest('a[href]');

            return {
                name: img.alt || '',
                imageUrl: img.currentSrc || img.src,
                productUrl: link ? link.href : null
            };
        })"""
    )

    products = []

    for image in images:

        name = image["name"].strip()
        image_url = image["imageUrl"]

        if not name or not image_url:
            continue

        parsed = urlparse(image_url)

        if parsed.hostname != "roman.co.id":
            continue

        match = re.search(
            r"/storage/products/([^/]+)/",
            parsed.path
        )

        if not match:
            continue

        product_code = match.group(1)

        products.append({
            "officialName": name,
            "productCode": product_code,
            "imageUrl": image_url,
            "productUrl": image["productUrl"],
            "sourceUrl": page.url,
        })

    return products


# ==========================================
# CATALOGUE DISCOVERY
# ==========================================


def discover_catalogue():

    discovered = {}
    pagination = []

    MAX_PAGES = 50

    with sync_playwright() as playwright:

        browser = playwright.chromium.launch(
            headless=True
        )

        page = browser.new_page(
            viewport={
                "width": 1440,
                "height": 1000
            }
        )

        restricted = []

        def check_response(response):

            host = urlparse(
                response.url
            ).hostname

            if (
                host == "roman.co.id"
                and response.status in (403, 429)
            ):
                restricted.append(response.url)

        page.on("response", check_response)

        def ensure_access():

            if restricted:
                raise RuntimeError(
                    "Access restricted. Discovery stopped."
                )

        def wait_for_products():

            page.wait_for_function(
                """() => Array.from(
                    document.querySelectorAll('img')
                ).some(img =>
                    (img.currentSrc || img.src)
                    .includes('/storage/products/')
                )""",
                timeout=30000
            )

        try:

            response = page.goto(
                CATALOGUE_URL,
                wait_until="domcontentloaded",
                timeout=60000
            )

            ensure_access()

            if response and response.status >= 400:
                raise RuntimeError(
                    f"HTTP {response.status}"
                )

            print("FINAL URL:", page.url)

            wait_for_products()

            page.wait_for_timeout(1500)

            for page_number in range(
                1,
                MAX_PAGES + 1
            ):

                ensure_access()

                products = extract_products(page)

                if not products:
                    print("WARNING: No products found")
                    break

                previous_codes = sorted({
                    product["productCode"]
                    for product in products
                })

                new_count = 0

                for product in products:

                    code = product["productCode"]

                    if code not in discovered:
                        new_count += 1

                    discovered[code] = product

                pagination.append({
                    "page": page_number,
                    "products": len(products),
                    "newProducts": new_count,
                    "totalDiscovered": len(discovered)
                })

                print(
                    f"Page {page_number:02d}/{MAX_PAGES} | "
                    f"Found: {len(products):02d} | "
                    f"New: {new_count:02d} | "
                    f"Total: {len(discovered)}"
                )

                next_button = page.get_by_role(
                    "button",
                    name="Halaman berikutnya",
                    exact=True
                )

                if next_button.count() == 0:

                    print(
                        "Next page button not found."
                    )
                    break

                next_button = next_button.first

                aria_disabled = (
                    next_button.get_attribute(
                        "aria-disabled"
                    )
                )

                if (
                    not next_button.is_enabled()
                    or aria_disabled == "true"
                ):

                    print("Last page reached.")
                    break

                if page_number == MAX_PAGES:

                    print("Configured page limit reached.")
                    break

                next_button.scroll_into_view_if_needed()

                next_button.click(timeout=15000)

                try:

                    page.wait_for_function(
                        """previous => {

                            const current = Array.from(
                                document.querySelectorAll('img')
                            )
                            .map(img => {
                                const url =
                                    img.currentSrc || img.src;

                                const match = url.match(
                                    /\\/storage\\/products\\/([^/]+)\\//
                                );

                                return match
                                    ? match[1]
                                    : null;
                            })
                            .filter(Boolean);

                            const unique = [
                                ...new Set(current)
                            ].sort();

                            return (
                                unique.length > 0 &&
                                unique.some(
                                    code => !previous.includes(code)
                                )
                            );
                        }""",
                        arg=previous_codes,
                        timeout=30000
                    )

                    wait_for_products()

                    page.wait_for_timeout(2000)

                    ensure_access()

                except PlaywrightTimeoutError:

                    ensure_access()

                    print(
                        "WARNING: Next page content "
                        "did not change."
                    )

                    break

        finally:

            browser.close()

    return list(discovered.values()), pagination



# ==========================================
# EXACT PRODUCT MATCHING
# ==========================================

def match_warehouse(
    warehouse_names,
    verified_names,
    products
):

    product_index = {}

    for product in products:

        normalized = normalize_name(
            product["officialName"]
        )

        product_index.setdefault(
            normalized,
            []
        ).append(product)

    matched = []
    review = []
    unmatched = []

    for warehouse_name in warehouse_names:

        normalized = normalize_name(
            warehouse_name
        )

        official_candidate = verified_names.get(
            normalized,
            warehouse_name
        )

        candidate_key = normalize_name(
            official_candidate
        )

        candidates = product_index.get(
            candidate_key,
            []
        )

        if len(candidates) == 1:

            product = candidates[0]

            matched.append({
                "warehouseName": warehouse_name,
                "slug": make_slug(warehouse_name),
                **product
            })

        elif len(candidates) > 1:

            review.append({
                "warehouseName": warehouse_name,
                "reason": "Multiple product codes",
                "candidates": candidates
            })

        else:

            unmatched.append({
                "warehouseName": warehouse_name,
                "expectedName": official_candidate
            })

    return matched, review, unmatched


# ==========================================
# MAIN
# ==========================================

if __name__ == "__main__":

    print("=" * 60)
    print("JATI. ROMAN CATALOGUE DISCOVERY")
    print("=" * 60)

    warehouse_names = load_warehouse_names()

    verified_names = load_verified_names()

    print(
        "Warehouse materials:",
        len(warehouse_names)
    )

    print(
        "Existing name mappings:",
        len(verified_names)
    )

    products, pagination = discover_catalogue()

    matched, review, unmatched = match_warehouse(
        warehouse_names,
        verified_names,
        products
    )

    report = {
        "catalogueUrl": CATALOGUE_URL,
        "coverage": "partial-until-pagination-verified",
        "summary": {
            "discovered": len(products),
            "warehouse": len(warehouse_names),
            "matched": len(matched),
            "review": len(review),
            "unmatched": len(unmatched)
        },
        "pagination": pagination,
        "matched": matched,
        "review": review,
        "unmatched": unmatched,
        "allDiscoveredProducts": products
    }

    REPORT_FILE.write_text(
        json.dumps(
            report,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print("\n" + "=" * 60)
    print("DISCOVERY REPORT")
    print("=" * 60)

    print(f"Discovered  : {len(products)}")
    print(f"Warehouse   : {len(warehouse_names)}")
    print(f"Matched     : {len(matched)}")
    print(f"Need review : {len(review)}")
    print(f"Unmatched   : {len(unmatched)}")

    print("\nMATCHED PRODUCTS:")

    for product in matched:

        print(
            f"  {product['warehouseName']}"
            f" -> {product['officialName']}"
            f" [{product['productCode']}]"
        )

    print("\nREVIEW REQUIRED:")

    for product in review:

        print(
            f"  {product['warehouseName']}"
            f" - {product['reason']}"
        )

    print("\nUNMATCHED IN CURRENT SCAN:")

    for product in unmatched:

        print(
            f"  {product['warehouseName']}"
        )

    print(f"\nReport saved: {REPORT_FILE}")
