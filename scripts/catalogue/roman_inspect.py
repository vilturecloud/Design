
from pathlib import Path
from playwright.sync_api import sync_playwright

import json

SOURCE_FILE = Path(
    "src/data/romanProductSources.json"
)

DEBUG_DIR = Path(
    "scripts/catalogue/debug/roman"
)

DEBUG_DIR.mkdir(
    parents=True,
    exist_ok=True
)


def inspect_product(product):
    url = product["sourceUrl"]
    slug = product["slug"]

    print("=" * 60)
    print("JATI. ROMAN BROWSER INSPECTOR")
    print("=" * 60)

    print("PRODUCT:", product["officialName"])
    print("CODE:", product["productCode"])
    print("REQUEST URL:", url)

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

        response = page.goto(
            url,
            wait_until="domcontentloaded",
            timeout=60000
        )

        print(
            "HTTP STATUS:",
            response.status if response else "Unknown"
        )

        print("FINAL URL:", page.url)

        if response and response.status in (403, 429):
            print("ACCESS RESTRICTED")
            browser.close()
            return

        try:
            page.wait_for_load_state(
                "networkidle",
                timeout=15000
            )
        except Exception:
            print("Network still active.")

        page.wait_for_timeout(3000)

        print("\nPAGE TITLE:")
        print(page.title())

        print("\nHEADINGS:")

        headings = page.locator(
            "h1, h2, h3"
        ).all_text_contents()

        for heading in headings:
            print(heading.strip())

        print("\nPAGE TEXT:")

        body_text = page.locator(
            "body"
        ).inner_text()

        print(body_text[:6000])

        print("\nIMAGE ELEMENTS:")

        images = page.locator("img").evaluate_all(
            """elements => elements.map(img => ({
                alt: img.alt,
                src: img.currentSrc || img.src,
                width: img.naturalWidth,
                height: img.naturalHeight
            }))"""
        )

        for index, image in enumerate(
            images,
            start=1
        ):
            print(f"\nIMAGE {index}")
            print("ALT:", image["alt"])
            print("SRC:", image["src"])
            print(
                "SIZE:",
                image["width"],
                "x",
                image["height"]
            )

        print("\nTOTAL IMAGES:", len(images))

        html_path = DEBUG_DIR / f"{slug}.html"

        html_path.write_text(
            page.content(),
            encoding="utf-8"
        )

        screenshot_path = (
            DEBUG_DIR / f"{slug}.png"
        )

        page.screenshot(
            path=str(screenshot_path),
            full_page=True
        )

        print("\nHTML SAVED:", html_path)
        print("SCREENSHOT SAVED:", screenshot_path)

        browser.close()


if __name__ == "__main__":

    products = json.loads(
        SOURCE_FILE.read_text(
            encoding="utf-8"
        )
    )

    inspect_product(products[0])
