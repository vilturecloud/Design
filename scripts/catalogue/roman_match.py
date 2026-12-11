
from pathlib import Path
from difflib import SequenceMatcher

import json
import re


DISCOVERY_FILE = Path(
    "scripts/catalogue/roman-discovery.json"
)

REPORT_FILE = Path(
    "scripts/catalogue/roman-matching.json"
)


def normalize_name(name):
    return re.sub(
        r"[^a-z0-9]+",
        "",
        name.lower().strip()
    )


def remove_roman_prefix(name):

    # Only recognize Roman's dName format.
    if re.match(r"^d[A-Z]", name):
        return name[1:]

    return name


def canonical_name(name):

    return normalize_name(
        remove_roman_prefix(name)
    )


def similarity(first, second):

    return SequenceMatcher(
        None,
        canonical_name(first),
        canonical_name(second)
    ).ratio()


def summarize_product(product):

    return {
        "officialName": product["officialName"],
        "productCode": product["productCode"],
        "imageUrl": product.get("imageUrl"),
        "productUrl": product.get("productUrl"),
        "sourceUrl": product.get("sourceUrl"),
    }


def find_candidates(name, products):

    expected = canonical_name(name)

    exact_candidates = [
        product
        for product in products
        if canonical_name(
            product["officialName"]
        ) == expected
    ]

    if exact_candidates:

        return {
            "matchType": "canonical-name",
            "candidates": [
                summarize_product(product)
                for product in exact_candidates
            ]
        }

    ranked = []

    for product in products:

        score = similarity(
            name,
            product["officialName"]
        )

        if score >= 0.75:

            ranked.append({
                **summarize_product(product),
                "similarity": round(
                    score * 100,
                    2
                )
            })

    ranked.sort(
        key=lambda item: item["similarity"],
        reverse=True
    )

    return {
        "matchType": (
            "similar-name"
            if ranked
            else "not-found"
        ),
        "candidates": ranked[:5]
    }


if __name__ == "__main__":

    data = json.loads(
        DISCOVERY_FILE.read_text(
            encoding="utf-8"
        )
    )

    products = data["allDiscoveredProducts"]

    prefix_matches = []
    spelling_candidates = []
    multiple_codes = []
    unresolved = []

    print("=" * 60)
    print("JATI. ROMAN ADVANCED NAME MATCHER")
    print("=" * 60)

    print(
        f"Official catalogue: {len(products)} products"
    )

    print(
        f"Unmatched records: {len(data['unmatched'])}"
    )

    for item in data["unmatched"]:

        name = item["warehouseName"]

        expected_name = item.get(
            "expectedName",
            name
        )

        result = find_candidates(
            expected_name,
            products
        )

        # Try the original warehouse name as well
        # if a previous correction has no exact match.
        if (
            expected_name != name
            and result["matchType"] != "canonical-name"
        ):
            original_result = find_candidates(
                name,
                products
            )

            if (
                original_result["matchType"]
                == "canonical-name"
            ):
                result = original_result

        record = {
            "warehouseName": name,
            "expectedName": expected_name,
            **result
        }

        candidates = result["candidates"]

        print(f"\nWAREHOUSE: {name}")

        if result["matchType"] == "canonical-name":

            if len(candidates) == 1:

                prefix_matches.append(record)

                print("  PREFIX / EXACT CANDIDATE")

            else:

                multiple_codes.append(record)

                print("  MULTIPLE PRODUCT CODES")

        elif result["matchType"] == "similar-name":

            spelling_candidates.append(record)

            print("  SPELLING REVIEW REQUIRED")

        else:

            unresolved.append(record)

            print("  NO CANDIDATES")

        for candidate in candidates:

            print(
                f"  - {candidate['officialName']}"
                f" [{candidate['productCode']}]"
            )

            if "similarity" in candidate:

                print(
                    f"    Similarity:"
                    f" {candidate['similarity']}%"
                )

    report = {
        "summary": {
            "officialProducts": len(products),
            "previousMatched": len(data["matched"]),
            "previousReview": len(data["review"]),
            "prefixMatches": len(prefix_matches),
            "spellingCandidates": len(
                spelling_candidates
            ),
            "multipleCodes": len(multiple_codes),
            "unresolved": len(unresolved)
        },
        "previousMatched": data["matched"],
        "previousReview": data["review"],
        "prefixMatches": prefix_matches,
        "spellingCandidates": spelling_candidates,
        "multipleCodes": multiple_codes,
        "unresolved": unresolved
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
    print("ADVANCED MATCHING REPORT")
    print("=" * 60)

    for key, value in report["summary"].items():

        print(f"{key}: {value}")

    print(f"\nReport saved: {REPORT_FILE}")

    print(
        "No catalogue data has been modified."
    )
