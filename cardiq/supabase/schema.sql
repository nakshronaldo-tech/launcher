-- =============================================================================
-- Auric Credit Card Reward Optimizer — Supabase PostgreSQL Schema
-- Includes: pgvector semantic matching, Row Level Security (RLS),
-- automated sync changelog, user wallets, statement imports, and views.
-- =============================================================================

-- Required extensions
create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
do $$ begin
  create type card_region as enum ('IN', 'US', 'GLOBAL');
exception when duplicate_object then null; end $$;

do $$ begin
  create type currency_code as enum ('INR', 'USD');
exception when duplicate_object then null; end $$;

do $$ begin
  create type card_network as enum ('VISA_INFINITE', 'MASTERCARD_WORLD_ELITE', 'AMEX', 'VISA_SIGNATURE');
exception when duplicate_object then null; end $$;

do $$ begin
  create type spend_category as enum (
    'flights_hotels',
    'dining',
    'online_shopping',
    'fuel_utilities',
    'international_forex',
    'general_offline'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type changelog_severity as enum ('devaluation', 'upgrade', 'cap_change', 'fee_change', 'info');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- Updated-at trigger helper
-- -----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. Cards catalog (pre-seeded & updated by /api/cron/sync-rewards)
-- -----------------------------------------------------------------------------
create table if not exists public.cards (
  id                     text primary key,
  slug                   text unique not null,
  name                   text not null,
  issuer                 text not null,
  region                 card_region not null,
  currency               currency_code not null,
  network                card_network not null,
  tier                   text not null default 'Metal Flagship',
  annual_fee             numeric(12, 2) not null default 0,
  annual_fee_waiver_spend numeric(14, 2),
  annual_credits         numeric(12, 2) not null default 0,
  reward_unit            text not null, -- e.g. 'RP', 'EDGE Rewards', 'EDGE Miles', 'MR Points', 'Cashback', 'UR Points'
  base_rate_points       numeric(10, 4) not null, -- points earned per spend_unit
  spend_unit             numeric(10, 2) not null default 100,
  point_value_baseline   numeric(10, 4) not null, -- cash/portal redemption value per point in card currency
  forex_markup_pct       numeric(6, 3) not null default 3.5,
  forex_net_rebate_pct   numeric(6, 3) not null default 0, -- e.g. Global Value Program 1% cashback
  category_rules         jsonb not null default '[]'::jsonb,
  merchant_rules         jsonb not null default '[]'::jsonb,
  monthly_caps           jsonb not null default '[]'::jsonb,
  tier_thresholds        jsonb not null default '[]'::jsonb, -- e.g. Axis Magnus Burgundy 12 -> 35 above ₹1.5L
  milestones             jsonb not null default '[]'::jsonb,
  transfer_partners      jsonb not null default '[]'::jsonb,
  perks                  jsonb not null default '[]'::jsonb,
  aesthetic              jsonb not null default '{}'::jsonb,
  official_url           text not null,
  mitc_url               text,
  last_synced_at         timestamptz not null default timezone('utc', now()),
  last_sync_status       text not null default 'verified',
  sync_hash              text,
  embedding              vector(1536), -- for semantic card perk / merchant matching
  created_at             timestamptz not null default timezone('utc', now()),
  updated_at             timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_cards_updated_at on public.cards;
create trigger trg_cards_updated_at
  before update on public.cards
  for each row execute function set_updated_at();

create index if not exists idx_cards_region on public.cards (region);
create index if not exists idx_cards_issuer on public.cards (issuer);
create index if not exists idx_cards_embedding on public.cards
  using ivfflat (embedding vector_cosine_ops) with (lists = 16);

-- -----------------------------------------------------------------------------
-- 2. Automated reward changelog & devaluation alerts
-- -----------------------------------------------------------------------------
create table if not exists public.reward_changelog (
  id                uuid primary key default gen_random_uuid(),
  card_id           text not null references public.cards(id) on delete cascade,
  severity          changelog_severity not null default 'info',
  field_changed     text not null,
  title             text not null,
  summary           text not null,
  previous_value    text,
  new_value         text,
  source_url        text not null,
  confidence_score  numeric(4, 3) not null default 0.950,
  acknowledged      boolean not null default false,
  detected_at       timestamptz not null default timezone('utc', now())
);

create index if not exists idx_changelog_card_detected
  on public.reward_changelog (card_id, detected_at desc);

-- -----------------------------------------------------------------------------
-- 3. Sync job runs audit log
-- -----------------------------------------------------------------------------
create table if not exists public.sync_runs (
  id              uuid primary key default gen_random_uuid(),
  trigger_source  text not null default 'cron', -- 'cron' | 'manual'
  status          text not null default 'running', -- 'running' | 'completed' | 'partial' | 'failed'
  cards_checked   integer not null default 0,
  changes_found   integer not null default 0,
  provider_used   text not null default 'firecrawl',
  details         jsonb not null default '{}'::jsonb,
  started_at      timestamptz not null default timezone('utc', now()),
  completed_at    timestamptz
);

-- -----------------------------------------------------------------------------
-- 4. User wallets (owned cards + live monthly/annual utilization)
-- -----------------------------------------------------------------------------
create table if not exists public.user_wallets (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  card_id             text not null references public.cards(id) on delete cascade,
  monthly_spend_used  numeric(14, 2) not null default 0,
  monthly_points_used numeric(14, 2) not null default 0,
  annual_spend_used   numeric(14, 2) not null default 0,
  preferred_partner   text,
  is_primary          boolean not null default false,
  created_at          timestamptz not null default timezone('utc', now()),
  updated_at          timestamptz not null default timezone('utc', now()),
  unique (user_id, card_id)
);

drop trigger if exists trg_user_wallets_updated_at on public.user_wallets;
create trigger trg_user_wallets_updated_at
  before update on public.user_wallets
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. User statement imports & parsed transactions (OCR engine)
-- -----------------------------------------------------------------------------
create table if not exists public.statement_imports (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references auth.users(id) on delete cascade,
  card_id               text references public.cards(id) on delete set null,
  filename              text not null,
  statement_month       text not null, -- e.g. '2026-12'
  currency              currency_code not null default 'INR',
  total_spend           numeric(14, 2) not null default 0,
  actual_rewards_value  numeric(14, 2) not null default 0,
  optimal_rewards_value numeric(14, 2) not null default 0,
  missed_rewards_value  numeric(14, 2) not null default 0,
  parser_engine         text not null default 'csv',
  created_at            timestamptz not null default timezone('utc', now())
);

create table if not exists public.statement_transactions (
  id                  uuid primary key default gen_random_uuid(),
  import_id           uuid not null references public.statement_imports(id) on delete cascade,
  user_id             uuid not null references auth.users(id) on delete cascade,
  tx_date             date not null,
  merchant            text not null,
  amount              numeric(14, 2) not null,
  category            spend_category not null,
  is_foreign          boolean not null default false,
  recommended_card_id text references public.cards(id) on delete set null,
  missed_value        numeric(12, 2) not null default 0,
  created_at          timestamptz not null default timezone('utc', now())
);

create index if not exists idx_statement_tx_import
  on public.statement_transactions (import_id);

-- -----------------------------------------------------------------------------
-- 6. FX Rates cache
-- -----------------------------------------------------------------------------
create table if not exists public.fx_rates (
  pair        text primary key, -- e.g. 'USD_INR'
  rate        numeric(14, 6) not null,
  source      text not null default 'open.er-api.com',
  fetched_at  timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.cards enable row level security;
alter table public.reward_changelog enable row level security;
alter table public.sync_runs enable row level security;
alter table public.user_wallets enable row level security;
alter table public.statement_imports enable row level security;
alter table public.statement_transactions enable row level security;
alter table public.fx_rates enable row level security;

-- Public read-only access to card catalog, changelog, FX rates
drop policy if exists "Public can read cards" on public.cards;
create policy "Public can read cards"
  on public.cards for select using (true);

drop policy if exists "Public can read reward_changelog" on public.reward_changelog;
create policy "Public can read reward_changelog"
  on public.reward_changelog for select using (true);

drop policy if exists "Public can read sync_runs" on public.sync_runs;
create policy "Public can read sync_runs"
  on public.sync_runs for select using (true);

drop policy if exists "Public can read fx_rates" on public.fx_rates;
create policy "Public can read fx_rates"
  on public.fx_rates for select using (true);

-- Service role writes (cron sync & FX updater)
drop policy if exists "Service role manages cards" on public.cards;
create policy "Service role manages cards"
  on public.cards for all using (auth.role() = 'service_role');

drop policy if exists "Service role manages reward_changelog" on public.reward_changelog;
create policy "Service role manages reward_changelog"
  on public.reward_changelog for all using (auth.role() = 'service_role');

drop policy if exists "Service role manages sync_runs" on public.sync_runs;
create policy "Service role manages sync_runs"
  on public.sync_runs for all using (auth.role() = 'service_role');

drop policy if exists "Service role manages fx_rates" on public.fx_rates;
create policy "Service role manages fx_rates"
  on public.fx_rates for all using (auth.role() = 'service_role');

-- Strictly scoped user policies
drop policy if exists "Users manage own wallets" on public.user_wallets;
create policy "Users manage own wallets"
  on public.user_wallets for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own statement_imports" on public.statement_imports;
create policy "Users manage own statement_imports"
  on public.statement_imports for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own statement_transactions" on public.statement_transactions;
create policy "Users manage own statement_transactions"
  on public.statement_transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- Useful semantic search RPC (pgvector)
-- -----------------------------------------------------------------------------
create or replace function public.match_cards(
  query_embedding vector(1536),
  match_count int default 3
)
returns table (
  id text,
  name text,
  issuer text,
  similarity float
)
language sql stable
as $$
  select
    c.id,
    c.name,
    c.issuer,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.cards c
  where c.embedding is not null
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
