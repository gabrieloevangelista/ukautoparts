-- Part reviews. Run once in the Supabase SQL editor, or with `supabase db push`.
-- Same design as the forum: the browser never writes. A server action checks the member, the wording
-- and the limits, then writes with the service role key. The public can read visible reviews only.

create table public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  -- Slug of the part, as in src/data/products.ts.
  product text not null check (char_length(product) between 2 and 120),
  author_id uuid not null references public.forum_profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  car text not null default '' check (char_length(car) <= 60),
  body text not null check (char_length(body) between 10 and 1000),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now(),
  -- One review per member per part.
  unique (product, author_id)
);
create index product_reviews_product_idx on public.product_reviews (product, created_at desc);

alter table public.product_reviews enable row level security;
create policy "visible reviews are public" on public.product_reviews for select using (status = 'visible');

revoke all on public.product_reviews from anon, authenticated;
grant select on public.product_reviews to anon, authenticated;
grant all on public.product_reviews to service_role;
