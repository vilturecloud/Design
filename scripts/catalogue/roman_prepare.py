
from pathlib import Path

import json
import re


DISCOVERY_FILE = Path(
    "scripts/catalogue/roman-discovery.json"
)

MATCHING_FILE = Path(
    "scripts/catalogue/roman-matching.json"
)

OUTPUT_DIR = Path(
    "scripts/catalogue/roman-prepared"
)


# Product images already tested successfully.
CONFIRMED_CODES = {
    "Stanford Perla": "GT602139CR",
    "Stanford Charcoal": "GT602141CR",
}


def normalize_name(name):

    return re.sub(
        r"[^a-z0-9]+",
        "",
        name.lower().strip()
    )


def canonical_name(name):

    name = name.strip()

    if re.match(r"^d[A-Z]", name):
        name = name[1:]

    return normalize_name(name)


def make_slug(name):

    return re.sub(
        r"[^a-z0-9]+",
        "-",
        name.lower().strip()
    ).strip("-")


def load_json(path):

    return json.loads(
        path.read_text(
            encoding="utf-8"
        )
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


def prepare_registry():

    discovery = load_json(
        DISCOVERY_FILE
    )

    matching = load_json(
        MATCHING_FILE
    )

    products = discovery[
        "allDiscoveredProducts"
    ]

    warehouse_names = set()

    for group in (
        "matched",
        "review",
        "unmatched"
    ):

        for item in discovery[group]:

            warehouse_names.add(
                item["warehouseName"]
            )

    verified = {}
    sources = []
    pending = []

    used_codes = set()

    for name in sorted(warehouse_names):

        candidates = [
            product
            for product in products
            if canonical_name(
                product["officialName"]
            ) == canonical_name(name)
        ]

        selected = None

        if len(candidates) == 1:

            selected = candidates[0]

        elif name in CONFIRMED_CODES:

            code = CONFIRMED_CODES[name]

            confirmed = [
                product
                for product in candidates
                if product["productCode"] == code
            ]

            if len(confirmed) == 1:

                selected = confirmed[0]

        if selected is None:

            pending.append({
                "warehouseName": name,
                "reason": (
                    "multiple-product-codes"
                    if len(candidates) > 1
                    else "identity-not-confirmed"
                ),
                "candidates": candidates
            })

            continue

        code = selected["productCode"]

        if code in used_codes:

            pending.append({
                "warehouseName": name,
                "reason": "duplicate-product-code"
            })

            continue

        used_codes.add(code)

        official_name = selected[
            "officialName"
        ]

        verified[name] = official_name

        sources.append({
            "slug": make_slug(name),
            "warehouseName": name,
            "officialName": official_name,
            "productCode": code,
            "family": "unclassified",
            "category": None,
            "sourceUrl": selected["sourceUrl"],
            "productUrl": selected.get(
                "productUrl"
            ),
            "imageUrl": selected.get(
                "imageUrl"
            ),
            "variants": candidates
        })

        print(
            f"VERIFIED: {name}"
            f" -> {official_name}"
            f" [{code}]"
        )

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    save_json(
        OUTPUT_DIR / "verified-names.json",
        verified
    )

    save_json(
        OUTPUT_DIR / "product-sources.json",
        sources
    )

    save_json(
        OUTPUT_DIR / "pending-review.json",
        pending
    )

    summary = {
        "officialProductCodes": len(products),
        "warehouseMaterials": len(
            warehouse_names
        ),
        "verifiedMaterials": len(verified),
        "pendingMaterials": len(pending),
        "sourceRecords": len(sources),
        "categoryMapping": "pending"
    }

    save_json(
        OUTPUT_DIR / "summary.json",
        summary
    )

    # Generate a preview TypeScript registry.
    lines = [
        "export const romanVerifiedNames:",
        "  Record<string, string> = {"
    ]

    for original, official in verified.items():

        original_json = json.dumps(
            original,
            ensure_ascii=False
        )

        official_json = json.dumps(
            official,
            ensure_ascii=False
        )

        lines.append(
            f"  {original_json}: "
            f"{official_json},"
        )

    lines.append("};")

    preview_file = (
        OUTPUT_DIR
        / "romanVerification.preview.ts"
    )

    preview_file.write_text(
        "\n".join(lines) + "\n",
        encoding="utf-8"
    )

    print("\n" + "=" * 60)
    print("JATI. ROMAN PREPARATION REPORT")
    print("=" * 60)

    for key, value in summary.items():

        print(f"{key}: {value}")

    print("\nPENDING REVIEW:")

    for item in pending:

        print(
            f"  - {item['warehouseName']}"
            f" ({item['reason']})"
        )

    print("\nPrepared files:", OUTPUT_DIR)

    print(
        "Existing catalogue files "
        "have not been modified."
    )


if __name__ == "__main__":

    prepare_registry()
