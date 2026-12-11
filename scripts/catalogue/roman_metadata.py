
from pathlib import Path
from urllib.parse import urlparse
from collections import Counter

import json
import re
import time

from playwright.sync_api import sync_playwright


SOURCE_FILE = Path(
    "src/data/romanProductSources.json"
)

OUTPUT_FILE = Path(
    "scripts/catalogue/roman-prepared/metadata.json"
)

REPORT_FILE = Path(
    "scripts/catalogue/roman-metadata-report.json"
)

FAMILIES = {
    "Roman Granit": "romangranit",
    "Roman Classic": "ceramic",
    "Roman moZaik": "mozaik",
    "Special Product": "special",
}


class AccessRestricted(Exception):
    pass


def save_json(path, data):

    path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    path.write_text(
        json.dumps(
            data,
            indent=2,
            ensure_ascii=False
        ) + "\n",
        encoding="utf-8"
    )


def normalize(text):

    return re.sub(
        r"[^a-z0-9]+",
        "",
        text.lower()
    )


def extract_field(lines, label):

    for index, line in enumerate(lines):

        if line.rstrip(":").lower() == label.lower():

            if index + 1 < len(lines):

                return lines[index + 1]

    return None


def extract_size(value):

    if not value:
        return None

    match = re.fullmatch(
        r"(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)",
        value.strip(),
        re.IGNORECASE
    )

    if not match:
        return None

    return {
        "width": float(match.group(1)) * 10,
        "height": float(match.group(2)) * 10,
        "thickness": None,
        "unit": "mm"
    }


def inspect_product(page, product, restricted):

    name = product["officialName"]
    code = product["productCode"]
    url = product.get("productUrl")

    if not url:

        raise ValueError(
            "Missing product URL"
        )

    parsed = urlparse(url)

    if (
        parsed.scheme != "https"
        or parsed.hostname != "roman.co.id"
        or not parsed.path.startswith("/id/products/")
    ):

        raise ValueError(
            "Invalid official product URL"
        )

    response = page.goto(
        url,
        wait_until="domcontentloaded",
        timeout=60000
    )

    if restricted or (
        response
        and response.status in (403, 429)
    ):

        raise AccessRestricted(
            "Roman website access restricted"
        )

    if response and response.status >= 400:

        raise ValueError(
            f"HTTP {response.status}"
        )

    page.get_by_role(
        "heading",
        name=name,
        exact=True
    ).first.wait_for(
        state="visible",
        timeout=30000
    )

    page.get_by_text(
        "Category",
        exact=True
    ).first.wait_for(
        state="visible",
        timeout=30000
    )

    if restricted:

        raise AccessRestricted(
            "Roman website access restricted"
        )

    if urlparse(page.url).hostname != "roman.co.id":

        raise ValueError(
            "Unexpected redirect"
        )

    body = page.locator("body").inner_text()

    lines = [
        line.strip()
        for line in body.splitlines()
        if line.strip()
    ]

    # Exclude similar products and footer metadata.
    for marker in (
        "Similar Product",
        "PT. Satya Langgeng Sentosa"
    ):

        if marker in lines:

            lines = lines[:lines.index(marker)]

    if not any(
        normalize(line) == normalize(name)
        for line in lines
    ):

        raise ValueError(
            "Product name mismatch"
        )

    if code not in lines:

        raise ValueError(
            "Product code mismatch"
        )

    family_label = extract_field(
        lines,
        "Category"
    )

    family = FAMILIES.get(
        family_label
    )

    if not family:

        raise ValueError(
            f"Unknown product family: {family_label}"
        )

    design = extract_field(
        lines,
        "Design"
    )

    if not design:

        raise ValueError(
            "Design metadata unavailable"
        )

    surface = extract_field(
        lines,
        "Surface"
    )

    size = extract_field(
        lines,
        "Size"
    )

    collection = extract_field(
        lines,
        "Collection"
    )

    color = extract_field(
        lines,
        "Warna"
    )

    features_text = extract_field(
        lines,
        "Features & Effect"
    )

    features = (
        [
            item.strip()
            for item in features_text.split(",")
            if item.strip()
        ]
        if features_text
        else []
    )

    return {
        "slug": product["slug"],
        "warehouseName": product["warehouseName"],
        "officialName": name,
        "productCode": code,

        "family": family,
        "familyLabel": family_label,

        "design": design,
        "collection": collection,
        "color": color,

        "surface": surface,
        "size": size,
        "dimensions": extract_size(size),
        "features": features,

        "faceVariation": extract_field(
            lines,
            "Face Variation"
        ),

        "slipResistance": extract_field(
            lines,
            "Slip Resistance"
        ),

        "scratchResistance": extract_field(
            lines,
            "Scratch Resistance"
        ),

        "sourceUrl": page.url
    }


def main():

    products = json.loads(
        SOURCE_FILE.read_text(
            encoding="utf-8"
        )
    )

    metadata = []
    review = []
    pending = []

    total = len(products)

    print("=" * 60)
    print("JATI. ROMAN METADATA MAPPER")
    print("=" * 60)

    print("Total materials:", total)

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
                urlparse(response.url).hostname
                == "roman.co.id"
                and response.status in (403, 429)
            ):

                restricted.append(
                    response.url
                )

        page.on(
            "response",
            check_response
        )

        try:

            for index, product in enumerate(
                products,
                start=1
            ):

                print("\n" + "-" * 50)

                print(
                    f"[{index}/{total}] "
                    f"{product['officialName']}"
                )

                try:

                    if restricted:

                        raise AccessRestricted(
                            "Access restricted"
                        )

                    result = inspect_product(
                        page,
                        product,
                        restricted
                    )

                    metadata.append(result)

                    print(
                        "  FAMILY:",
                        result["familyLabel"]
                    )

                    print(
                        "  DESIGN:",
                        result["design"]
                    )

                    print(
                        "  SIZE:",
                        result["size"]
                    )

                    print(
                        "  SURFACE:",
                        result["surface"]
                    )

                    print("  SUCCESS")

                except Exception as error:

                    if (
                        restricted
                        or isinstance(
                            error,
                            AccessRestricted
                        )
                    ):

                        print(
                            "ACCESS RESTRICTED:",
                            error
                        )

                        pending = [
                            item["slug"]
                            for item in products[index - 1:]
                        ]

                        break

                    review.append({
                        "slug": product["slug"],
                        "name": product["officialName"],
                        "reason": str(error)
                    })

                    print("  REVIEW:", error)

                save_json(
                    OUTPUT_FILE,
                    metadata
                )

                time.sleep(2)

        finally:

            browser.close()

    family_counts = Counter(
        item["familyLabel"]
        for item in metadata
    )

    design_counts = Counter(
        item["design"]
        for item in metadata
    )

    report = {
        "total": total,
        "success": len(metadata),
        "review": review,
        "pending": pending,
        "families": dict(family_counts),
        "designs": dict(design_counts)
    }

    save_json(
        OUTPUT_FILE,
        metadata
    )

    save_json(
        REPORT_FILE,
        report
    )

    print("\n" + "=" * 60)
    print("JATI. ROMAN METADATA REPORT")
    print("=" * 60)

    print("Total materials:", total)
    print("Success:", len(metadata))
    print("Need review:", len(review))
    print("Pending:", len(pending))

    print("\nPRODUCT FAMILIES:")

    for family, count in sorted(
        family_counts.items()
    ):

        print(f"  {family}: {count}")

    print("\nDESIGNS:")

    for design, count in sorted(
        design_counts.items()
    ):

        print(f"  {design}: {count}")

    print("\nREVIEW REQUIRED:")

    for item in review:

        print(
            f"  {item['name']}: "
            f"{item['reason']}"
        )

    print("\nMetadata saved:", OUTPUT_FILE)
    print("Report saved:", REPORT_FILE)


if __name__ == "__main__":

    main()
