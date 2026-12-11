
from pathlib import Path
from urllib.parse import urlparse

import json

from playwright.sync_api import sync_playwright


SOURCE_FILE = Path(
    "scripts/catalogue/roman-prepared/product-sources.json"
)

DEBUG_DIR = Path(
    "scripts/catalogue/debug/roman"
)

DEBUG_DIR.mkdir(
    parents=True,
    exist_ok=True
)

TEST_PRODUCTS = [
    "dSpezia Perla",
    "dBangka Grey",
    "dTravessa Cube",
    "dLumber Brown",
]


def load_products():

    return json.loads(
        SOURCE_FILE.read_text(
            encoding="utf-8"
        )
    )


def inspect_product(page, product):

    name = product["officialName"]
    code = product["productCode"]
    slug = product["slug"]

    url = product.get("productUrl")

    print("\n" + "=" * 60)
    print("PRODUCT:", name)
    print("CODE:", code)
    print("DETAIL URL:", url)
    print("=" * 60)

    if not url:

        print("REVIEW: Detail URL unavailable")

        return

    if (
        urlparse(url).scheme != "https"
        or urlparse(url).hostname != "roman.co.id"
    ):

        print("REVIEW: Unexpected URL")

        return

    response = page.goto(
        url,
        wait_until="domcontentloaded",
        timeout=60000
    )

    if response:

        print("HTTP STATUS:", response.status)

        if response.status in (403, 429):

            raise RuntimeError(
                "Access restricted. Inspection stopped."
            )

        if response.status >= 400:

            print("REVIEW: Product page unavailable")

            return

    page.wait_for_timeout(3000)

    print("FINAL URL:", page.url)

    body_text = page.locator(
        "body"
    ).inner_text()

    print("\nPRODUCT NAME FOUND:", name.lower() in body_text.lower())

    print("PRODUCT CODE FOUND:", code in body_text)

    print("\nPAGE TEXT:")

    print(body_text[:12000])

    print("\nHEADINGS:")

    for heading in page.locator(
        "h1, h2, h3, h4"
    ).all_text_contents():

        print(heading.strip())

    print("\nBREADCRUMB:")

    breadcrumbs = page.locator(
        "nav[aria-label='breadcrumb'], "
        "[class*='breadcrumb']"
    ).all_text_contents()

    for breadcrumb in breadcrumbs:

        print(breadcrumb.strip())

    print("\nPRODUCT IMAGES:")

    images = page.locator("img").evaluate_all(
        """elements => elements.map(img => ({
            alt: img.alt,
            src: img.currentSrc || img.src,
            width: img.naturalWidth,
            height: img.naturalHeight
        }))"""
    )

    for image in images:

        if f"/products/{code}/" in image["src"]:

            print(json.dumps(
                image,
                ensure_ascii=False
            ))

    html_path = DEBUG_DIR / f"{slug}-detail.html"

    html_path.write_text(
        page.content(),
        encoding="utf-8"
    )

    print("\nHTML SAVED:", html_path)


if __name__ == "__main__":

    products = load_products()

    selected = [
        product
        for product in products
        if product["officialName"] in TEST_PRODUCTS
    ]

    print("=" * 60)
    print("JATI. ROMAN PRODUCT CATEGORY INSPECTOR")
    print("=" * 60)

    print("Test products:", len(selected))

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

            if (
                urlparse(response.url).hostname == "roman.co.id"
                and response.status in (403, 429)
            ):

                restricted.append(response.url)

        page.on("response", check_response)

        try:

            for product in selected:

                if restricted:

                    raise RuntimeError(
                        "Access restricted. Inspection stopped."
                    )

                inspect_product(page, product)

                if restricted:

                    raise RuntimeError(
                        "Access restricted. Inspection stopped."
                    )

                page.wait_for_timeout(2000)

        finally:

            browser.close()

    print("\nInspection finished.")
