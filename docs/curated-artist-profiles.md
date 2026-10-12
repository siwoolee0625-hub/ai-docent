# Curated artist profiles — content standard

Normal-app only. Do **not** change demo (`/demo`, `components/demo/**`) when editing these profiles.

Source of truth: `data/curated-artist-profiles.ts`  
Lookup helpers: `lib/curated-artist-info.ts`

## Goal

Every curated artist eventually covers catalog artists with:

- `descriptor_ko`
- `lifespan` where verified
- `life_ko` (생애) ≥ 5 meaningful sentences
- `art_style_ko` (작품 특징) ≥ 5 meaningful sentences
- authoritative `source_urls`

This file documents the standard for **existing upgrades** and **all future batches**. Do not expand the remaining non-curated catalog artists until the curated set meets this standard.

## Data shape

```ts
{
  key,
  name_ko,
  name,
  aliases?,
  descriptor_ko,
  lifespan?,
  places_ko?,
  life_ko,        // 생애
  art_style_ko,   // 작품 특징
  source_urls
}
```

Do **not** store one undifferentiated giant biography as the primary fields.

`bio_ko` is deprecated. Prefer `life_ko` + `art_style_ko`. Keep `bio_ko` only if temporary compatibility requires it; UI must use the two structured sections.

## Length

Existing 2–3 sentence bios are **not** sufficient.

| Section | Minimum | Typical | Length guide |
|---------|---------|---------|--------------|
| 생애 (`life_ko`) | 5 meaningful sentences | 5–7 | ~250–500 Korean characters |
| 작품 특징 (`art_style_ko`) | 5 meaningful sentences | 5–7 | ~250–500 Korean characters |

Do not pad by splitting one idea into tiny sentences. Each sentence must add useful information. On a ~390px phone each section should normally occupy several readable lines.

## 생애

Chronological and selective. Prioritize when relevant:

1. Birth region / era
2. Education or path into art
3. Main cities / countries of activity
4. Important moves or stage changes
5. Career turning points
6. Personal/historical experiences that directly relate to the work
7. Later years

Not every artist needs every item. This is not a full encyclopedia entry.

## 작품 특징

Art-historical, **not** a second biography. Explain:

1. Main subjects
2. Representative ways of painting / making
3. Color / line / form / composition / materials where relevant
4. How the work changed over time
5. Relation to a movement or contemporaries
6. Recurring themes
7. What a visitor should look for in a museum

Do not merely list famous titles. Aim for: “이 작가의 작품을 실제 미술관에서 봤을 때 무엇을 보면 되는가?”

## Sources

Research every profile. Prefer authoritative institutions (MMCA, Whanki Museum, Lee Jung Seop Art Museum, Van Gogh Museum, MoMA, Tate, Met, Rijksmuseum, Orsay, Prado, Guggenheim, Getty, Smithsonian, artist foundations, etc.).

- ≥1 authoritative URL per artist
- Prefer 2 for major artists when useful
- Wikipedia must **not** be the sole source

## Writing style

- Korean: `-습니다` / `-ㅂ니다`
- Accessible museum-docent tone
- No academic-paper prose, exaggerated praise, or labels like “천재”, “비운의 화가”
- Vary openings; avoid repeating “OO는 OO에서 태어난 화가입니다.” on every profile

## No unsupported psychology

Avoid claims such as “우울한 그림을 주로 그렸습니다” or “정신병 때문에 이런 그림을 그렸습니다” unless an authoritative source supports the specific relationship. Separate documented life facts from interpretive claims about what a painting “expresses.” Do not diagnose historical artists.

## UI

| Surface | Content |
|---------|---------|
| Explore / list cards | Name + `descriptor_ko` only — **no** long biography |
| Artwork detail → 작가 tab | 작가 한눈에 보기 → name, descriptor, lifespan, 생애, 작품 특징 |
| Artist page | Same structured sections |
| Exhibition artist lists | Keep compact (descriptor); full text on artist page |

Mobile (~390px): clear headings, comfortable line-height, no horizontal overflow, normal page scroll. Do not truncate full detail to 2–3 lines. Collapsed “더보기” is allowed only if full content remains easy to open.

## Future batches

When adding artists:

1. Research with authoritative sources first
2. Write `life_ko` and `art_style_ko` to the length standard
3. Add `descriptor_ko`, verified `lifespan`, and `source_urls`
4. Register aliases for lookup
5. Run `npx tsc --noEmit` and a sentence-count QA check

Do not invent biographies at runtime when a curated row is missing.

## Final exclusions

Names intentionally left without profiles (insufficient evidence, ambiguous identity, workshop/foundry credits, etc.) are recorded in [`docs/curated-artist-exclusions.md`](curated-artist-exclusions.md). Prefer a documented gap over a fabricated biography.
