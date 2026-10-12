# Offline artwork image-retrieval PoC report

Evaluation experiment only. Not wired into production.
Generated artifacts live under `data/poc-artwork-image-retrieval/`.
Scripts live under `scripts/poc-image-retrieval/` (isolated venv; never imported by Next.js).

## Fixed pass gates

1. Recall@5 >= 0.85
2. no increase in confident false-positive identity after optional VLM verify
3. reasonable retrieval latency at PoC scale

## Results checklist

| # | Item | Value |
| --- | --- | --- |
| 1 | PoC artwork count | **39** |
| 2 | Korean / Western / object | **24 / 15 / 15** (paintings 24) |
| 3 | Embedding model | **open_clip ViT-B-32 / openai weights** |
| 4 | Recall@1 | **0.987** (156 positive queries) |
| 5 | Recall@5 | **1.000** |
| 6 | Crop Recall@5 | **1.000** |
| 7 | Perspective Recall@5 | **1.000** |
| 8 | Lighting Recall@5 | **1.000** |
| 9 | Korean Recall@5 | **1.000** |
| 10 | Western Recall@5 | **1.000** |
| 11 | Confusable same-group false Top1 rate | **0.006** |
| 12 | Grande Jatte retrieval | Canonical Top1+Top5 on all transforms; studies Top1 for their own rows |
| 13 | 추성부도 | All 4 transforms Top1+Top5 exact |
| 14 | Negatives | Synthetic non-art / out-of-index still return a nearest neighbor (expected); scores lower; **not treated as identity** |
| 15 | Latency median / p95 | **0.042 ms / 0.058 ms** (in-process cosine over 39 vectors after embed) |
| 16 | VLM verification (offline sample n=54) | exact_match_rate **0.556**; **wrong_confident_count = 12**; correct Top5→wrong ID = 12 |
| 17 | Production routes untouched | PoC paths not imported by `app/`, `lib/` (except offline verify script importing identify-verify), `components/` |
| 18 | tsc / build | **`npm run build` exit 0** (Next.js 16.3.4 compiled + TypeScript passed) |
| 19 | Verdict | see below |

## Lee Jung-seob 〈황소〉

**NOT EVALUATED BY IMAGE RETRIEVAL** because no verified reusable exact reference image is available (MMCA metadata-only; `image_url` null).

## Gate evaluation

| Gate | Result |
| --- | --- |
| Recall@5 >= 0.85 | **PASS** (1.000) |
| Reasonable PoC retrieval latency | **PASS** (sub-ms ANN over 39 refs; embed is offline) |
| No confident false-positive identity after VLM verify | **FAIL** (12 high-confidence wrong IDs) |

### VLM false-positive detail (critical)

Retrieval Top1 was correct, but existing VLM verify chose a **confusable sibling** with `confidence: high`:

- Canonical Grande Jatte → Met **Study for Grande Jatte** (all 4 transforms)
- Oil Sketch → same **Study**
- Nearly identical 정병 앵무 pair swapped
- 유병 oil-bottle pair swapped
- AIC 수련 → Cleveland 수련 (아가판서스)

Several additional non-matches were `matchId: null` under OpenAI **429 rate limits** (not counted as wrong_confident).

This means: **naive Top-K → current VLM verify can reintroduce the Grande Jatte study confusion** the product already worked to prevent.

## Method notes

- Index = locked reusable catalog references only (CHA 공공누리, museum OA/CC0, Commons PD, Met OA, etc.). No MMCA images.
- Query transforms: original / center crop / mild perspective / lighting.
- Caveat: `original` is a re-encoded copy of the indexed reference (near-duplicate). Crop / perspective / lighting are the meaningful robustness checks — and they also hit Recall@5 = 1.0.
- Embeddings and CLIP weights are **script/venv-only**. Production `package.json` unchanged.

## Final verdict

### FAIL → do not integrate; keep current Scan

Reasons (gates are AND):

1. Retrieval quality at PoC scale is excellent, **but**
2. Offline VLM replay produced **12 confident wrong identities** when verifying retrieval Top-5, including systematic Grande Jatte canonical→study swaps.
3. Therefore production integration is **not** justified yet.

What this PoC still proves (for a future design, not for shipping):

- Global image similarity retrieval is feasible offline with CLIP.
- Korean traditional paintings/objects and Western canon retrieve robustly under crop/perspective/lighting at this scale.
- Any future design must change verify policy (e.g. retrieval-score gate, Top1-only verify, confusable-group exclusion) before wiring into `/api/artworks/identify`.

**No production integration was implemented.**
