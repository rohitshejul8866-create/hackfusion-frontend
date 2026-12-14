begin;
create table public.teams(id uuid primary key default gen_random_uuid(),leader_id uuid not null unique references auth.users(id),name text not null unique,created_at timestamptz not null default now());
create table public.team_members(id uuid primary key default gen_random_uuid(),team_id uuid not null references public.teams(id) on delete cascade,name text not null,position int not null check(position between 1 and 4),unique(team_id,position));
create table public.registrations(id uuid primary key default gen_random_uuid(),team_id uuid not null unique references public.teams(id),status text not null default 'pending' check(status in ('pending','approved','rejected')),created_at timestamptz not null default now());
create table public.admin_users(id uuid primary key references auth.users(id));
create table public.submissions(id uuid primary key default gen_random_uuid(),team_id uuid not null unique references public.teams(id),title text not null,project_url text not null check(project_url like 'https://%'),created_at timestamptz not null default now());
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.registrations enable row level security;
alter table public.admin_users enable row level security;
alter table public.submissions enable row level security;
revoke all on public.teams,public.team_members,public.registrations,public.admin_users,public.submissions from anon,authenticated;
grant select on public.teams,public.team_members,public.registrations,public.admin_users,public.submissions to authenticated;
grant insert(team_id,title,project_url) on public.submissions to authenticated;
create policy admin_self on public.admin_users for select to authenticated using(id=auth.uid());
create policy team_read on public.teams for select to authenticated using(leader_id=auth.uid() or exists(select 1 from public.admin_users where id=auth.uid()));
create policy member_read on public.team_members for select to authenticated using(exists(select 1 from public.teams where id=team_id));
create policy registration_read on public.registrations for select to authenticated using(exists(select 1 from public.teams where id=team_id));
create policy submission_read on public.submissions for select to authenticated using(exists(select 1 from public.teams where id=team_id));
create policy submission_insert on public.submissions for insert to authenticated with check(exists(select 1 from public.teams t join public.registrations r on r.team_id=t.id where t.id=submissions.team_id and t.leader_id=auth.uid() and r.status='approved'));
create function public.register_team(payload jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare tid uuid; rid uuid; k text; v text; pos int:=0;
begin
if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null and lower(email)=lower(payload->>'leaderEmail')) then raise exception 'Unauthorized'; end if;
foreach k in array array['teamName','leaderName','memberTwo','memberThree'] loop
v:=trim(payload->>k); if v is null or length(v) not between 1 and 100 then raise exception 'Invalid field'; end if;
end loop;
insert into public.teams(leader_id,name) values(auth.uid(),trim(payload->>'teamName')) returning id into tid;
foreach k in array array['leaderName','memberTwo','memberThree','memberFour'] loop
pos:=pos+1; v:=trim(payload->>k); if pos=4 and v is null then continue; end if;
if v is null or length(v) not between 1 and 100 then raise exception 'Invalid member'; end if;
insert into public.team_members(team_id,name,position) values(tid,v,pos);
end loop;
insert into public.registrations(team_id) values(tid) returning id into rid;
return rid;
end; $$;
revoke all on function public.register_team(jsonb) from public,anon,authenticated;
grant execute on function public.register_team(jsonb) to authenticated;
commit;
