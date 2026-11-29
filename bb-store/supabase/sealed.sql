-- Sealed product details and pre-orders for the store (safe to re-run).
-- Supabase → SQL Editor → New query → paste this → Run.
alter table items add column if not exists product_type text not null default '';   -- booster_box, etb, bundle, collection, tin, blister, pack, case, other
alter table items add column if not exists preorder boolean not null default false;  -- shows as a pre-order until release_date
alter table items add column if not exists release_date date;                         -- street date; also "ships on" for pre-orders
alter table items add column if not exists max_per_order integer not null default 0;  -- 0 = no limit
alter table items add column if not exists description text not null default '';      -- what's inside, shown on the product page
