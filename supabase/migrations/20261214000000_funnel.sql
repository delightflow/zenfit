-- 울트라바디 웹 퀴즈 퍼널: 이벤트 + 단건 결제 주문
create table if not exists public.funnel_events (
  id bigserial primary key,
  event text not null,
  session_id text not null,
  props jsonb not null default '{}',
  attribution jsonb not null default '{}',
  client_ts text,
  created_at timestamptz not null default now()
);
create index if not exists funnel_events_event_idx on public.funnel_events (event, created_at);
create index if not exists funnel_events_session_idx on public.funnel_events (session_id);

create table if not exists public.plan_orders (
  order_id text primary key,
  payment_key text not null,
  plan text not null check (plan in ('plan_4w', 'plan_8w')),
  weeks int not null,
  amount int not null,
  status text not null,
  method text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 클라이언트(anon) 접근 차단: Edge Function(service role)만 쓴다
alter table public.funnel_events enable row level security;
alter table public.plan_orders enable row level security;

-- 퍼널 전환 요약 (세션 기준)
-- security_invoker: 조회하는 사용자의 권한(RLS)으로 실행 → anon에게 데이터가 새지 않음
create or replace view public.funnel_summary with (security_invoker = true) as
select
  e.event,
  count(distinct e.session_id) as sessions
from public.funnel_events e
group by e.event;
