
from pathlib import Path
from urllib.parse import urlparse

import json
import time

from playwright.sync_api import sync_playwright


BRANDS = {
    "valentino": "https://www.valentinogroup.id/",
    "roman": "https://roman.co.id/id",
    "niro": "https://www.nirogranite.co.id/",
    "platinum": "https://platinumceramics.com/platinum-ceramics",
    "lifestone": "https://www.lifestoneindonesia.co.id/",
}

OUTPUT = Path(
    "scripts/catalogue/brand-logo-report.json"
)


def main():

    report = {}

    print("=" * 60)
    print("JATI. OFFICIAL BRAND LOGO INSPECTOR")
    print("=" * 60)

    with sync_playwright() as playwright:

        browser = playwright.chromium.launch(
            headless=True
        )

        for brand, url in BRANDS.items():

            print("\n" + "-" * 50)
            print("BRAND:", brand.upper())
            print("WEBSITE:", url)

            page = browser.new_page()

            restricted = []

            def check_response(response):
                if response.status in (403, 429):
                    restricted.append(response.url)

            page.on("response", check_response)

            try:

                response = page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=45000
                )

                print(
                    "HTTP:",
                    response.status if response else None
                )

                if restricted:
                    print("ACCESS RESTRICTED")
                    report[brand] = {
                        "status": "restricted"
                    }
                    continue

                if response and response.status >= 400:
                    raise ValueError(
                        f"HTTP {response.status}"
                    )

                page.wait_for_timeout(2000)

                if restricted:
                    print("ACCESS RESTRICTED")
                    report[brand] = {
                        "status": "restricted"
                    }
                    continue

                expected_host = urlparse(
                    url
                ).hostname.removeprefix("www.")

                actual_host = urlparse(
                    page.url
                ).hostname

                if (
                    not actual_host
                    or actual_host.removeprefix("www.")
                    != expected_host
                ):
                    raise ValueError(
                        "Unexpected website redirect"
                    )

                candidates = page.evaluate("""
                    () => {
                        return [...document.images]
                            .map(img => ({
                                alt: img.alt || "",
                                url: img.currentSrc
                                    || img.src,
                                className: img.getAttribute(
                                    "class"
                                ) || "",
                                width: img.naturalWidth,
                                height: img.naturalHeight,
                                inHeader: Boolean(
                                    img.closest(
                                        "header, nav"
                                    )
                                )
                            }))
                            .filter(img => {
                                const text = [
                                    img.alt,
                                    img.url,
                                    img.className
                                ].join(" ").toLowerCase();

                                return img.url && (
                                    text.includes("logo")
                                    || img.inHeader
                                );
                            });
                    }
                """)

                unique = list({
                    item["url"]: item
                    for item in candidates
                    if item["url"].startswith("https://")
                }.values())

                report[brand] = {
                    "website": page.url,
                    "status": "review",
                    "candidates": unique
                }

                print(
                    "LOGO CANDIDATES:",
                    len(unique)
                )

                for item in unique:

                    print(
                        json.dumps(
                            item,
                            ensure_ascii=False
                        )
                    )

                if not unique:

                    print(
                        "REVIEW: No logo image found"
                    )

            except Exception as error:

                report[brand] = {
                    "status": (
                        "restricted"
                        if restricted
                        else "failed"
                    ),
                    "reason": str(error)
                }

                print("FAILED:", error)

            finally:

                page.close()

            time.sleep(2)

        browser.close()

    report["infiniti"] = {
        "status": "manual_review",
        "reason": "Official logo source not confirmed"
    }

    OUTPUT.write_text(
        json.dumps(
            report,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print("\n" + "=" * 60)
    print("JATI. BRAND LOGO INSPECTION FINISHED")
    print("=" * 60)

    for brand, result in report.items():

        print(
            brand.upper(),
            "-",
            result["status"],
            "-",
            len(result.get("candidates", [])),
            "candidates"
        )

    print("\nReport saved:", OUTPUT)


if __name__ == "__main__":

    main()
