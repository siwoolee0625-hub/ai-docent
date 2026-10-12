# Curated artist profiles — final exclusion registry

Documentation/QA only. **Do not** surface these codes in the product UI.

Last updated: 2026-09-26 (final coverage pass)

## Purpose

After exhausting verifiable human artists in the artwork catalog, some names remain without a curated profile. A documented gap is preferred over a fabricated biography.

## Reason codes

| Code | Meaning |
|------|---------|
| `INSUFFICIENT_BIOGRAPHICAL_EVIDENCE` | Identity may be known, but life facts cannot support ≥5 meaningful `life_ko` sentences without padding |
| `INSUFFICIENT_ARTISTIC_PRACTICE_EVIDENCE` | Not enough reliable description of artistic practice for ≥5 meaningful `art_style_ko` sentences |
| `AMBIGUOUS_IDENTITY` | Name is too common / poorly disambiguated to attach a safe biography |
| `CREATOR_CREDIT_UNCERTAIN` | Catalog “artist” may be probable, sitter-adjacent, or otherwise uncertain as creator |
| `WORKSHOP_OR_ORGANIZATION` | Credit is primarily a foundry, firm, or collective workshop practice |
| `SOURCE_QUALITY_TOO_LOW` | Only Commons / personal gallery / weak secondary pages; not museum-grade artist evidence |

## Excluded unresolved humans (after final pass)

| Catalog name | Count | Code | Notes / sources checked |
|---|---:|---|---|
| Marie-Claire Lefébure | 2 | SOURCE_QUALITY_TOO_LOW | Commons self-uploads; personal site only |
| Vitaly Dobrovolsky | 1 | SOURCE_QUALITY_TOO_LOW | Mosaic directory / Arthive; no museum artist page sufficient for standard |
| Thomas Gatzemeier | 1 | SOURCE_QUALITY_TOO_LOW | Commercial gallery bios only |
| Ignace Graba | 1 | SOURCE_QUALITY_TOO_LOW | Wikipedia + personal site; insufficient museum-level artist pages |
| Tomasz Steifer | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | No reliable artist-level biography located |
| Saotome Ietada | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Met armor signatures exist; conflicting/thin lifespan; cannot support 5-sentence life without inference |
| C. Liger | 1 | AMBIGUOUS_IDENTITY | Met sword credit; sparse personal biography under initial-only name |
| Sabatino de Angelis | 1 | WORKSHOP_OR_ORGANIZATION | Naples bronze foundry reproducing antiquities; not an originating sculptor biography case |
| Sarah Furman Warner Williams | 1 | CREATOR_CREDIT_UNCERTAIN | Met coverlet is “Probably …” attribution; birth year only |
| David II Pfau | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Winterthur-associated stove tile maker; insufficient artist-level narrative |
| Mary Wright | 1 | AMBIGUOUS_IDENTITY | Common name; embroidered picture without secure unique identity |
| Johann Erhard Heiglen | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Augsburg goldsmith object records; life narrative too thin |
| Heinrich Heid von Winterthur | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Crossbow maker; insufficient biographical depth |
| Johann Michael Bauer | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Seat furniture attribution; thin personal record |
| John Targee | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Met silversmith dates known; practice evidence too thin for full standard without padding |
| Peter Peck | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Munich gunmaker object known; life/practice sentences would be padded |
| Joseph Deutschmann | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Hunting sword carving; insufficient verified life narrative |
| Julia Ann Fitch | 1 | INSUFFICIENT_BIOGRAPHICAL_EVIDENCE | Sampler/needlework; insufficient artist-level sources |
| 이영일 | 1 | SOURCE_QUALITY_TOO_LOW | Catalog row present; no authoritative museum/encyclopedia artist page verified for full standard |

## Possible catalog credit issues (do not auto-edit rows)

| Catalog artist string | Example artwork | Reason | Recommended correction (manual) |
|---|---|---|---|
| Sabatino de Angelis | Bust of Seleucus Nicator of Syria | Foundry reproduction after antique models | Credit as foundry/manufacturer; separate original sculptor if known |
| Sarah Furman Warner Williams | Phebe Warner Coverlet | Met marks maker as “Probably …” | Keep uncertain attribution language on artwork; avoid firm artist profile |
| Jacopo [Giacomo] Barozzi da Vignola | Farnese table | Architect/designer credit vs cabinet maker may be conflated on object | Confirm design vs manufacture roles on artwork metadata |
| Francesco di Giorgio Martini | Gubbio studiolo | Collaborative palace interior; design leadership vs workshop execution | Prefer “designed by / associated with” wording if schema allows |
| C. Liger | Congressional Presentation Sword… | Sparse maker identity under initials | Enrich maker full name if discovered; else keep as limited maker credit |

## Future enrichment

Any excluded name may be promoted later **only** if museum/foundation-grade artist evidence appears that can support the same `life_ko` / `art_style_ko` standard as existing curated profiles—without padding.
