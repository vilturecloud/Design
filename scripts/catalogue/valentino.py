from pathlib import Path
from urllib.parse import urljoin
from io import BytesIO

import requests
import json
import time
import re

from bs4 import BeautifulSoup
from PIL import Image

# ==========================================
# JATI. CATALOGUE DOWNLOADER
# BRAND: VALENTINO GRESS
# ==========================================

BASE_URL = "https://www.valentinogroup.id"

OUTPUT_DIR = Path(
    "src/assets/images/materials/valentino"
)

WAREHOUSE_FILE = Path(
    "src/data/warehouse/valentino.ts"
)

REPORT_FILE = Path(
    "scripts/catalogue/valentino-report.json"
)

CATALOGUE_PRODUCTS = [
    "ashford-black",
    "orobico-brown",
    "bianco-andes",
    "orobico-grey",
    "alpinus-brown",
    "arabesco-brown",
    "arosa-grey",
    "flusso-beige",
    "balos-beige",
    "black-balmain",
    "bonita-grey",
    "cappucino-beige",
    "cementum-grigio",
    "coppacabbana-beige",
    "graton-bianco",
    "graton-grey",
    "davos-bianco",
    "graton-black",
    "grey-nordic",
    "hermes-grey",
    "manhattan-grey",
    "marmer-italiana",
    "monte-cream",
    "monte-grey",
    "neptune-black",
    "neptune-brown",
    "neptune-grey",
    "tordera-grey",
]

# Finishing variants require manual verification.

REVIEW_REQUIRED = set()

# Official website slug overrides.
# Folder names in JATI remain unchanged.

PRODUCT_URL_OVERRIDES = {
    "urban-perla": "urban-perla-matt",
}

session = requests.Session()

session.headers.update({
    "User-Agent": "JATI-Catalogue-Importer/1.0"
})


class AccessRestricted(Exception):
    pass


def slugify(name):
    return re.sub(
        r"[^a-z0-9]+",
        "-",
        name.lower().strip()
    ).strip("-")


def load_warehouse_products():
    content = WAREHOUSE_FILE.read_text(
        encoding="utf-8"
    )

    match = re.search(
        r"valentinoWarehouseNames\s*=\s*\[(.*?)\]",
        content,
        re.DOTALL
    )

    if not match:
        raise ValueError(
            "Warehouse product list not found."
        )

    names = re.findall(
        r'"([^"]+)"',
        match.group(1)
    )

    return [
        slugify(name)
        for name in names
    ]


def load_products():
    warehouse_products = load_warehouse_products()

    products = list(dict.fromkeys(
        warehouse_products + CATALOGUE_PRODUCTS
    ))

    return products


def is_complete(folder):
    manifest_path = folder / "manifest.json"

    if not manifest_path.exists():
        return False

    try:
        manifest = json.loads(
            manifest_path.read_text(
                encoding="utf-8"
            )
        )

        has_product = any(
            item["type"] == "product"
            for item in manifest
        )

        all_files_exist = all(
            (folder / item["filename"]).is_file()
            for item in manifest
        )

        return has_product and all_files_exist

    except (ValueError, KeyError, TypeError):
        return False


def fetch(url):
    response = session.get(
        url,
        timeout=30
    )

    if response.status_code in (403, 429):
        raise AccessRestricted(
            f"HTTP {response.status_code}: {url}"
        )

    response.raise_for_status()

    return response


def download_product(slug):
    print(f"\nProcessing: {slug}")

    if slug in REVIEW_REQUIRED:
        print("  REVIEW: Finishing needs verification")
        return "review"

    folder = OUTPUT_DIR / slug

    if is_complete(folder):
        print("  SKIPPED: Images already available")
        return "skipped"

    website_slug = PRODUCT_URL_OVERRIDES.get(
       slug,
       slug
    )

    product_url = (
       f"{BASE_URL}/products/{website_slug}"
    )

    response = fetch(product_url)

    soup = BeautifulSoup(
        response.text,
        "html.parser"
    )

    product_name = website_slug.replace("-", " ")

    # Verify that the page belongs to this product.

    headings = [
        slugify(heading.get_text(" ", strip=True))
        for heading in soup.find_all("h1")
    ]

    if website_slug not in headings:
        print("  REVIEW: Product name mismatch")
        return "review"

    folder.mkdir(
        parents=True,
        exist_ok=True
    )

    counts = {
        "product": 0,
        "pattern": 0,
        "application": 0,
    }

    manifest = []
    visited = set()
    failed_images = 0

    for img in soup.find_all("img"):

        alt = img.get("alt", "").strip()

        if product_name not in alt.lower():
            continue

        image_src = (
            img.get("data-src")
            or img.get("src")
        )

        if not image_src:
            continue

        image_url = urljoin(
            product_url,
            image_src
        )

        if image_url in visited:
            continue

        if not image_url.startswith(
            ("https://", "http://")
        ):
            continue

        label = alt.lower()

        if label == product_name:
            image_type = "product"

        elif label.startswith(
            product_name + " "
        ) and "application" in label:
            image_type = "application"

        elif label.startswith(
            product_name + " slab"
        ):
            image_type = "pattern"

        else:
            continue

        visited.add(image_url)

        number = counts[image_type] + 1

        filename = (
            "product.webp"
            if image_type == "product"
            and number == 1
            else f"{image_type}-{number:02}.webp"
        )

        try:
            image_response = fetch(image_url)

            image = Image.open(
                BytesIO(image_response.content)
            ).convert("RGB")

            image.thumbnail((1600, 1600))

            image.save(
                folder / filename,
                "WEBP",
                quality=90
            )

            counts[image_type] += 1

            manifest.append({
                "id": (
                    f"{slug}-{image_type}-{number}"
                ),
                "filename": filename,
                "type": image_type,
                "alt": alt,
                "sourceUrl": image_url,
            })

            print(f"  Downloaded: {filename}")

        except AccessRestricted:
            raise

        except Exception as error:
            failed_images += 1
            print(f"  Image failed: {error}")

        time.sleep(1)

    if counts["product"] == 0:
        print("  FAILED: No product image found")
        return "failed"

    manifest_path = folder / "manifest.json"

    if failed_images > 0:
        print("  FAILED: Incomplete download")
        return "failed"

    manifest_path.write_text(
        json.dumps(
            manifest,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print(f"  Total images: {len(manifest)}")

    return "success"


# ==========================================
# MAIN PROCESS
# ==========================================

if __name__ == "__main__":

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    products = load_products()

    total = len(products)

    results = {
        "success": [],
        "skipped": [],
        "not_found": [],
        "review": [],
        "failed": [],
        "restricted": [],
        "pending": [],
    }

    print("=" * 50)
    print("JATI. VALENTINO CATALOGUE DOWNLOADER")
    print("=" * 50)

    print(f"Total products: {total}")

    for index, product in enumerate(
        products,
        start=1
    ):

        print(f"\n[{index}/{total}]")

        try:
            status = download_product(product)

        except AccessRestricted as error:

            print(f"ACCESS RESTRICTED: {error}")

            results["restricted"].append(product)

            results["pending"] = products[index:]

            print("Stopping downloader.")
            break

        except requests.HTTPError as error:

            if (
                error.response is not None
                and error.response.status_code == 404
            ):
                print("  NOT FOUND")
                status = "not_found"

            else:
                print(f"  FAILED: {error}")
                status = "failed"

        except Exception as error:
            print(f"  FAILED: {error}")
            status = "failed"

        results[status].append(product)

        time.sleep(2)

    REPORT_FILE.write_text(
        json.dumps(
            results,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print("\n" + "=" * 50)
    print("JATI. CATALOGUE DOWNLOAD REPORT")
    print("=" * 50)

    print(f"Total products : {total}")
    print(f"Downloaded     : {len(results['success'])}")
    print(f"Skipped        : {len(results['skipped'])}")
    print(f"Not found      : {len(results['not_found'])}")
    print(f"Need review    : {len(results['review'])}")
    print(f"Failed         : {len(results['failed'])}")
    print(f"Restricted     : {len(results['restricted'])}")
    print(f"Pending        : {len(results['pending'])}")

    for status in (
        "not_found",
        "review",
        "failed",
        "restricted",
        "pending",
    ):
        if results[status]:
            print(f"\n{status.upper()}:")

            for product in results[status]:
                print(f" - {product}")

    print(f"\nReport saved: {REPORT_FILE}")
    print("Catalogue extraction finished.")