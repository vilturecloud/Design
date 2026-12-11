
from pathlib import Path
from io import BytesIO

import json
import time
import requests

from PIL import Image


OUTPUT_DIR = Path("src/assets/images/brands")

REPORT_FILE = Path(
    "scripts/catalogue/brand-logo-download-report.json"
)

LOGOS = {
    "roman": {
        "url": "https://roman.co.id/storage/settings/branding/main-logo-ZceKo1xZ.png",
        "format": "png",
    },

    "niro": {
        "url": "https://img.nirogranite.co.id/2019/06/Nirogranite-logo-min.svg",
        "format": "svg",
    },

    "platinum": {
        "url": "https://platinumceramics.com/assets/source/assets/thumbs/images/dev/images/content/cover_158_57_platinum-logo.png.webp",
        "format": "webp",
    },

    "lifestone": {
        "url": "https://www.lifestoneindonesia.co.id/img/upload/1430.jpeg",
        "format": "jpg",
    },
}


def download_logo(brand, config):

    url = config["url"]
    extension = config["format"]

    destination = (
        OUTPUT_DIR / f"{brand}.{extension}"
    )

    response = requests.get(
        url,
        timeout=30,
        allow_redirects=False,
    )

    if response.status_code in (403, 429):

        raise RuntimeError(
            f"Access restricted: HTTP {response.status_code}"
        )

    response.raise_for_status()

    if response.status_code != 200:

        raise ValueError(
            f"Unexpected HTTP {response.status_code}"
        )

    if extension == "svg":

        content = response.content

        if b"<svg" not in content:

            raise ValueError(
                "Invalid SVG image"
            )

        destination.write_bytes(content)

    else:

        with Image.open(
            BytesIO(response.content)
        ) as source:

            source.verify()

        with Image.open(
            BytesIO(response.content)
        ) as source:

            print(
                f"  ORIGINAL: "
                f"{source.width} x {source.height}"
            )

            if max(source.size) > 1200:

                source.thumbnail((1200, 1200))

            if extension == "jpg":

                source.convert("RGB").save(
                    destination,
                    quality=95,
                )

            else:

                source.save(destination)

    print("  SAVED:", destination)

    return {
        "status": "downloaded",
        "file": str(destination),
        "sourceUrl": url,
    }


def main():

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    report = {}

    print("=" * 60)
    print("JATI. BRAND LOGO DOWNLOADER")
    print("=" * 60)

    for brand, config in LOGOS.items():

        print("\nBRAND:", brand.upper())

        try:

            report[brand] = download_logo(
                brand,
                config,
            )

        except Exception as error:

            report[brand] = {
                "status": "review",
                "reason": str(error),
            }

            print("  REVIEW:", error)

        time.sleep(2)

    REPORT_FILE.write_text(
        json.dumps(
            report,
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    print("\n" + "=" * 60)
    print("JATI. BRAND LOGO DOWNLOAD REPORT")
    print("=" * 60)

    for brand, result in report.items():

        print(
            brand.upper(),
            "-",
            result["status"],
        )

    print("\nReport saved:", REPORT_FILE)


if __name__ == "__main__":

    main()
