/*
# Add params column to designs (design version parameters)

1. Modified Tables
- `designs`: adds `params jsonb` — stores editable design version parameters
  (width_m, length_m, height_m, floors, rooms, style) so saved design versions
  can be re-analyzed and compared.

2. Security
- No policy changes; existing table-level grants already cover the new column.
*/

ALTER TABLE public.designs ADD COLUMN IF NOT EXISTS params jsonb;
