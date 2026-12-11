
from pathlib import Path
from urllib.parse import urlparse
from io import BytesIO

import json
import re
import time

import requests

from PIL import Image


# ==========================================
# JATI. ROMAN CATALOGUE DOWNLOADER
# VERIFIED MATERIALS ONLY
# ==========================================

SOURCE_FILE = Path(
    "src/data/romanProductSources.json"
)

VERIFIED_FILE = Path(
    "scripts/catalogue/roman-prepared/verified-names.json"
)

OUTPUT_DIR = Path(
    "src/assets/images/materials/roman"
)

REPORT_FILE = Path(
    "scripts/catalogue/roman-report.json"
)

MAX_IMAGE_SIZE = 1600
WEBP_QUALITY = 90
DOWNLOAD_DELAY = 2


session = requests.Session()

session.headers.update({
    "User-Agent": "JATI-Catalogue-Importer/1.0"
})


class AccessRestricted(Exception):
    pass


def load_json(path):

    return json.loads(
        path.read_text(encoding="utf-8")
    )


def save_json(path, data):

    path.write_text(
        json.dumps(
            data,
            indent=2,
            ensure_ascii=False
        ) + "\n",
        encoding="utf-8"
    )


# ==========================================
# PRODUCT VALIDATION
# ==========================================

def normalize_name(name):

    return re.sub(
        r"[^a-z0-9]+",
        "",
        name.lower().strip()
    )


def is_valid_product(product, verified_names):

    warehouse_name = product.get(
        "warehouseName"
    )

    official_name = product.get(
        "officialName"
    )

    if not warehouse_name or not official_name:
        return False

    return (
        verified_names.get(warehouse_name)
        == official_name
    )


def is_valid_image_url(product):

    image_url = product.get("imageUrl")
    code = product.get("productCode")

    if not image_url or not code:
        return False

    parsed = urlparse(image_url)

    return (
        parsed.scheme == "https"
        and parsed.hostname == "roman.co.id"
        and parsed.port in (None, 443)
        and parsed.username is None
        and parsed.password is None
        and parsed.path.startswith(
            f"/storage/products/{code}/"
        )
    )


# ==========================================
# EXISTING IMAGE CHECK
# ==========================================

def is_complete(folder, product):

    manifest_path = folder / "manifest.json"

    if not manifest_path.is_file():
        return False

    try:

        manifest = load_json(manifest_path)

        for item in manifest:

            if item.get("type") != "product":
                continue

            if item.get("sourceUrl") != product["imageUrl"]:
                continue

            if normalize_name(
                item.get("alt", "")
            ) != normalize_name(
                product["officialName"]
            ):
                continue

            image_path = folder / "product.webp"

            if (
                item.get("filename") != "product.webp"
                or not image_path.is_file()
            ):
                continue

            with Image.open(image_path) as image:
                image.verify()

            return True

        return False

    except (ValueError, KeyError, TypeError, OSError):

        return False


# ==========================================
# IMAGE DOWNLOAD
# ==========================================

def download_product(product, verified_names):

    slug = product["slug"]
    name = product["officialName"]
    code = product["productCode"]

    print(f"PRODUCT: {name}")
    print(f"CODE: {code}")

    if not is_valid_product(
        product,
        verified_names
    ):

        print("  REVIEW: Name not verified")

        return "review"

    if not re.fullmatch(
        r"[a-z0-9]+(?:-[a-z0-9]+)*",
        slug
    ):

        print("  REVIEW: Invalid material slug")

        return "review"

    if not is_valid_image_url(product):

        print("  REVIEW: Invalid image source")

        return "review"

    folder = OUTPUT_DIR / slug

    if is_complete(folder, product):

        print("  SKIPPED: Verified image exists")

        return "skipped"

    image_url = product["imageUrl"]

    print("  SOURCE:", image_url)

    response = session.get(
        image_url,
        timeout=30,
        allow_redirects=False
    )

    if response.status_code in (403, 429):

        raise AccessRestricted(
            f"HTTP {response.status_code}"
        )

    if response.status_code == 404:

        print("  NOT FOUND")

        return "not_found"

    if response.status_code != 200:

        print(
            f"  FAILED: HTTP {response.status_code}"
        )

        return "failed"

    content_type = response.headers.get(
        "Content-Type",
        ""
    )

    if not content_type.startswith("image/"):

        print("  REVIEW: Response is not an image")

        return "review"

    with Image.open(
        BytesIO(response.content)
    ) as original:

        image = original.convert("RGB")

    original_width, original_height = image.size

    image.thumbnail((
        MAX_IMAGE_SIZE,
        MAX_IMAGE_SIZE
    ))

    folder.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = "product.webp"

    image_path = folder / filename

    temporary_path = folder / "product.tmp.webp"

    image.save(
        temporary_path,
        format="WEBP",
        quality=WEBP_QUALITY
    )

    temporary_path.replace(image_path)

    manifest = [
        {
            "id": f"{slug}-product-1",
            "filename": filename,
            "type": "product",
            "alt": name,
            "sourceUrl": image_url
        }
    ]

    manifest_path = folder / "manifest.json"

    save_json(
        manifest_path,
        manifest
    )

    file_size = image_path.stat().st_size

    print(
        f"  ORIGINAL: "
        f"{original_width} x {original_height}"
    )

    print(
        f"  SAVED: "
        f"{image.width} x {image.height}"
    )

    print(
        f"  FILE SIZE: "
        f"{file_size / 1024:.1f} KB"
    )

    print("  SUCCESS: product.webp")
    print("  SUCCESS: manifest.json")

    return "success"


# ==========================================
# MAIN PROCESS
# ==========================================

def main():

    products = load_json(SOURCE_FILE)

    verified_names = load_json(VERIFIED_FILE)

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    results = {
        "success": [],
        "skipped": [],
        "not_found": [],
        "review": [],
        "failed": [],
        "restricted": [],
        "pending": []
    }

    total = len(products)

    print("=" * 60)
    print("JATI. ROMAN MASS IMAGE DOWNLOADER")
    print("=" * 60)

    print("Total products:", total)

    print(
        "Verified names:",
        len(verified_names)
    )

    for index, product in enumerate(
        products,
        start=1
    ):

        print("\n" + "-" * 60)
        print(f"[{index}/{total}]")

        try:

            status = download_product(
                product,
                verified_names
            )

        except AccessRestricted as error:

            print(
                f"ACCESS RESTRICTED: {error}"
            )

            results["restricted"].append(
                product["slug"]
            )

            results["pending"] = [
                item["slug"]
                for item in products[index:]
            ]

            break

        except Exception as error:

            print(f"  FAILED: {error}")

            status = "failed"

        results[status].append(
            product["slug"]
        )

        if status != "skipped":

            time.sleep(DOWNLOAD_DELAY)

    save_json(
        REPORT_FILE,
        results
    )

    print("\n" + "=" * 60)
    print("JATI. ROMAN DOWNLOAD REPORT")
    print("=" * 60)

    print(f"Total products : {total}")

    for status, items in results.items():

        print(
            f"{status.title():15}: {len(items)}"
        )

    print(
        "\nAvailable images:",
        len(results["success"])
        + len(results["skipped"])
    )

    for status in (
        "not_found",
        "review",
        "failed",
        "restricted",
        "pending"
    ):

        if results[status]:

            print(f"\n{status.upper()}:")

            for slug in results[status]:

                print(f"  - {slug}")

    print("\nReport saved:", REPORT_FILE)


if __name__ == "__main__":

    main()
