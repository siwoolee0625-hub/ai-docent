# Catalog expansion Korean SQL chunks

Split from `supabase/catalog-expansion-final-ko.sql` for the Supabase SQL Editor.
Artwork data, IDs, translations, and `ON CONFLICT` logic are unchanged.
Do not apply these files automatically; paste them in order.

## Execution order

1. `supabase/catalog-expansion-final-ko-01.sql` (68 artworks, rows 1–68)
2. `supabase/catalog-expansion-final-ko-02.sql` (67 artworks, rows 69–135)
3. `supabase/catalog-expansion-final-ko-03.sql` (67 artworks, rows 136–202)
4. `supabase/catalog-expansion-final-ko-04.sql` (67 artworks, rows 203–269)
5. `supabase/catalog-expansion-final-ko-05.sql` (67 artworks, rows 270–336)
6. `supabase/catalog-expansion-final-ko-06.sql` (67 artworks, rows 337–403)
7. `supabase/catalog-expansion-final-ko-07.sql` (67 artworks, rows 404–470)
8. `supabase/catalog-expansion-final-ko-08.sql` (67 artworks, rows 471–537)

## Counts

- `catalog-expansion-final-ko-01.sql`: 68 artworks
- `catalog-expansion-final-ko-02.sql`: 67 artworks
- `catalog-expansion-final-ko-03.sql`: 67 artworks
- `catalog-expansion-final-ko-04.sql`: 67 artworks
- `catalog-expansion-final-ko-05.sql`: 67 artworks
- `catalog-expansion-final-ko-06.sql`: 67 artworks
- `catalog-expansion-final-ko-07.sql`: 67 artworks
- `catalog-expansion-final-ko-08.sql`: 67 artworks
- **Total artworks across chunks:** 537
- **Expected final catalog total:** 1,207 (current 670 + 537 new)

## Notes

- Each chunk is a sequence of complete `INSERT ... ON CONFLICT (external_source, external_id) DO UPDATE` statements.
- Each artwork appears in exactly one chunk.
- The original unsplit file remains at `supabase/catalog-expansion-final-ko.sql`.
- The untranslated backup remains at `supabase/catalog-expansion-final.sql`.
