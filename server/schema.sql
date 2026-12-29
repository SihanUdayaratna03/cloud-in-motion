-- Every statement can run again without harm. `npm run migrate` runs them before each release.

-- One row for each time somebody starts an exam. The id is secret: whoever has it can answer and hand in.
create table if not exists sittings (
  id uuid primary key,
  exam text not null,
  name text not null,
  date date not null,
  picks jsonb not null,
  answers jsonb not null,
  started timestamptz not null default now(),
  ends timestamptz not null,
  finished timestamptz,
  correct int,
  passed boolean
);
create index if not exists sittings_started on sittings (started);

-- Anybody who knows the number can see the certificate.
create table if not exists certificates (
  number text primary key,
  sitting uuid not null unique references sittings (id) on delete cascade,
  exam text not null,
  name text not null,
  date date not null,
  score int not null,
  issued timestamptz not null default now(),
  corrected boolean not null default false,
  removed timestamptz
);

-- Progress that somebody wants on more than one device. Only a fingerprint of the code is kept.
create table if not exists learners (
  code text primary key,
  progress jsonb not null,
  created timestamptz not null default now(),
  updated timestamptz not null default now()
);

create table if not exists reports (
  id bigint generated always as identity primary key,
  place text not null,
  lang text not null,
  message text not null,
  created timestamptz not null default now()
);

-- How often one address did something in the current hour. The address itself is not kept.
create table if not exists visits (
  who text not null,
  hour timestamptz not null,
  n int not null default 1,
  primary key (who, hour)
);

-- For the owner of the site: how each exam goes, and which questions are answered wrong most often.
create or replace view exam_overview as
select exam,
  count(*)::int as started,
  count(finished)::int as finished,
  (count(*) filter (where passed))::int as passed,
  round(avg(correct) * 100.0 / 40, 1) as average_percent
from sittings
group by exam
order by exam;

create or replace view hard_questions as
select s.exam,
  p.pick ->> 'slug' as lesson,
  case when (p.pick ->> 'own')::boolean then 'exam file' else 'lesson questions' end as source,
  (p.pick ->> 'n')::int + 1 as question,
  count(*)::int as asked,
  round(100.0 * count(*) filter (where (s.answers ->> (p.at - 1)::int) is distinct from (p.pick ->> 'right')) / count(*), 0) as wrong_percent
from sittings s
cross join lateral jsonb_array_elements(s.picks) with ordinality as p (pick, at)
where s.finished is not null
group by 1, 2, 3, 4
order by wrong_percent desc, asked desc;
