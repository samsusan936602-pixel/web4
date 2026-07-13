# Catalog Copy Cleanup Design

## Goal

Make every customer-visible product title and description readable, natural English while preserving verified product identity and preventing encoding damage from returning during future imports.

## Scope

The cleanup covers every catalog category and every public product. It updates titles, vendor names, descriptions, image alternative text, SEO titles, SEO descriptions, and other public product labels derived from those fields. Existing product IDs, SKUs, prices, variants, image paths, product URLs, and audit/source records remain stable.

## Language and naming rules

- Customer-facing copy is English.
- Official brand spelling is preserved, including correct marks such as `L'Oréal` and `Ushuaïa`.
- Product titles follow `Brand + Product line/name + Product type + meaningful variant + size` when the source data supports each part.
- Repeated brands and duplicated product-name fragments are removed.
- French or other source-language product terms are translated into plain English when the meaning is reliable.
- Unknown or ambiguous phrases are replaced with a conservative English product-type label rather than guessed claims.
- Capitalization, spacing, apostrophes, units, and common product-type spelling are normalized.

## Description rules

- Descriptions use one or two concise shopping-oriented sentences.
- Copy may describe product type, format, size, texture, scent designation, routine placement, and label facts already present in the record.
- Copy must not invent efficacy duration, ingredients, certifications, skin compatibility, medical outcomes, or regulated claims.
- Repeated templates such as `is selected for the edit using public label data` are removed from public output.
- When source data is sparse, the description remains factual and modest instead of adding generic promotional language.

## Cleanup architecture

The ingest normalization layer becomes the source of truth for reusable cleanup rules:

1. Repair known mojibake sequences and reject unresolved encoding artifacts.
2. Normalize official brand names.
3. remove duplicate brand/name fragments and normalize title casing.
4. Apply a small explicit correction map for records whose intended English name cannot be safely inferred by generic rules.
5. Generate description, image alt text, and SEO fields from the cleaned identity.

The current audited catalog source and generated public/private modules are then regenerated or updated deterministically from the same rules. The correction map is keyed by stable product code or SKU, not array position.

## Quality gates

Automated tests scan every public product field for:

- common mojibake markers such as `茅`, `鈥`, `脿`, `莽`, `猫`, `卯`, and the Unicode replacement character;
- repeated brand prefixes and adjacent duplicate words;
- known misspellings such as `invicible`;
- non-English template fragments and the old ingest-template description;
- empty titles, descriptions, vendors, SEO fields, or image alt text;
- accidental changes to product IDs, SKUs, prices, image paths, and catalog count.

The final gate runs type checking, all unit tests, the build-output scan, and a production build. Visual checks cover home/category cards and representative product pages from every category at desktop and mobile widths.

## Deployment

After local verification, upload only changed source and generated catalog files, rebuild on the Linux server, restart the systemd service, and verify representative live category and product routes. Cloudflare DNS and the current HTTPS certificate remain unchanged.
