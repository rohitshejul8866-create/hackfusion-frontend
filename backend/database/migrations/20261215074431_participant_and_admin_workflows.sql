begin;

create schema hackfusion_private;
revoke all on schema hackfusion_private from public, anon, authenticated;
grant usage on schema hackfusion_private to authenticated;

create function hackfusion_private.verified_user() returns uuid
language sql stable security definer set search_path = '' as $$
    select id from auth.users
    where id = (select auth.uid()) and email_confirmed_at is not null
$$;
revoke all on function hackfusion_private.verified_user() from public, anon, authenticated;

alter function public.register_team(jsonb) set schema hackfusion_private;

create or replace function hackfusion_private.register_team(payload jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
    actor uuid := hackfusion_private.verified_user();
    team uuid;
    registration uuid;
    key text;
    position integer := 0;
begin
    if jsonb_typeof(payload) is distinct from 'object'
        or octet_length(payload::text) > 4096 then
        raise exception using errcode = '22023', message = 'Invalid registration';
    end if;
    if exists (select 1 from jsonb_object_keys(payload) as keys(name)
        where name not in ('teamName', 'leaderName', 'leaderEmail', 'memberTwo', 'memberThree', 'memberFour')) then
        raise exception using errcode = '22023', message = 'Unknown registration field';
    end if;
    if actor is null or not exists (
        select 1 from auth.users
        where id = actor and lower(email) = lower(btrim(payload->>'leaderEmail'))
    ) then
        raise exception using errcode = '42501', message = 'Verified leader email required';
    end if;
    foreach key in array array['teamName', 'leaderName', 'memberTwo', 'memberThree', 'memberFour'] loop
        if key = 'memberFour' and not (payload ? key) then continue; end if;
        if jsonb_typeof(payload->key) is distinct from 'string'
            or char_length(btrim(payload->>key)) not between 1 and 100 then
            raise exception using errcode = '22023', message = 'Invalid team or member name';
        end if;
    end loop;
    insert into public.teams (leader_id, name)
        values (actor, btrim(payload->>'teamName')) returning id into team;
    foreach key in array array['leaderName', 'memberTwo', 'memberThree', 'memberFour'] loop
        if not (payload ? key) then continue; end if;
        position := position + 1;
        insert into public.team_members (team_id, name, position)
            values (team, btrim(payload->>key), position);
    end loop;
    insert into public.registrations (team_id) values (team) returning id into registration;
    return registration;
end
$$;

create function hackfusion_private.update_own_team(target_team uuid, patch jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
    actor uuid := hackfusion_private.verified_user();
    member jsonb := patch->'member';
    member_id uuid;
    member_position integer;
    key text;
begin
    if actor is null then
        raise exception using errcode = '42501', message = 'Verified team leader required';
    end if;
    perform 1 from public.teams where id = target_team and leader_id = actor for update;
    if not found then
        raise exception using errcode = '42501', message = 'Verified team leader required';
    end if;
    if jsonb_typeof(patch) is distinct from 'object' or patch = '{}'::jsonb
        or octet_length(patch::text) > 4096 then
        raise exception using errcode = '22023', message = 'Invalid team update';
    end if;
    if exists (select 1 from jsonb_object_keys(patch) as keys(name)
        where name not in ('college', 'city', 'member')) then
        raise exception using errcode = '22023', message = 'Unknown team field';
    end if;
    foreach key in array array['college', 'city'] loop
        if patch ? key and (jsonb_typeof(patch->key) not in ('null', 'string')
            or char_length(btrim(patch->>key)) not between 1 and 100) then
            raise exception using errcode = '22023', message = 'Invalid team detail';
        end if;
    end loop;
    if patch ? 'member' then
        if jsonb_typeof(member) is distinct from 'object'
            or jsonb_typeof(member->'id') is distinct from 'string'
            or not (member ?| array['name', 'email', 'phone']) then
            raise exception using errcode = '22023', message = 'Invalid member update';
        end if;
        if exists (select 1 from jsonb_object_keys(member) as keys(name)
            where name not in ('id', 'name', 'email', 'phone')) then
            raise exception using errcode = '22023', message = 'Unknown member field';
        end if;
        member_id := (member->>'id')::uuid;
        select position into member_position from public.team_members
            where id = member_id and team_id = target_team for update;
        if not found then
            raise exception using errcode = '42501', message = 'Member is not on this team';
        end if;
        if (member ? 'name' and (jsonb_typeof(member->'name') <> 'string'
                or char_length(btrim(member->>'name')) not between 1 and 100))
            or (member ? 'phone' and (jsonb_typeof(member->'phone') not in ('null', 'string')
                or (member->>'phone') !~ '^\+?[0-9(). -]{5,24}$'))
            or (member ? 'email' and (member_position = 1
                or jsonb_typeof(member->'email') not in ('null', 'string')
                or char_length(member->>'email') > 254
                or (member->>'email') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')) then
            raise exception using errcode = '22023', message = 'Invalid member detail';
        end if;
        update public.team_members set
            name = case when member ? 'name' then btrim(member->>'name') else name end,
            email = case when member ? 'email' then btrim(member->>'email') else email end,
            phone = case when member ? 'phone' then btrim(member->>'phone') else phone end,
            updated_at = now()
        where id = member_id and team_id = target_team;
    end if;
    update public.teams set
        college = case when patch ? 'college' then btrim(patch->>'college') else college end,
        city = case when patch ? 'city' then btrim(patch->>'city') else city end,
        updated_at = now()
    where id = target_team and leader_id = actor;
exception when invalid_text_representation then
    raise exception using errcode = '22023', message = 'Invalid member ID';
end
$$;

create function hackfusion_private.review_registration(target_registration uuid, next_status text) returns text
language plpgsql security definer set search_path = '' as $$
declare
    actor uuid := hackfusion_private.verified_user();
    previous text;
begin
    if actor is null or not exists (select 1 from public.admin_users where id = actor) then
        raise exception using errcode = '42501', message = 'Administrator required';
    end if;
    if next_status is null or next_status not in ('approved', 'rejected') then
        raise exception using errcode = '22023', message = 'Invalid review status';
    end if;
    select status into previous from public.registrations where id = target_registration for update;
    if not found then
        raise exception using errcode = 'P0002', message = 'Registration not found';
    end if;
    if previous = next_status then return previous; end if;
    if previous <> 'pending' then
        raise exception using errcode = 'P0001', message = 'Registration already reviewed';
    end if;
    update public.registrations set status = next_status where id = target_registration;
    insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
        values (actor, 'review_registration', 'registration', target_registration,
            jsonb_build_object('previous_status', previous, 'status', next_status));
    return next_status;
end
$$;

create function public.register_team(payload jsonb) returns uuid
language sql security invoker set search_path = '' as $$
    select hackfusion_private.register_team(payload)
$$;
create function public.update_own_team(target_team uuid, patch jsonb) returns void
language sql security invoker set search_path = '' as $$
    select hackfusion_private.update_own_team(target_team, patch)
$$;
create function public.review_registration(target_registration uuid, next_status text) returns text
language sql security invoker set search_path = '' as $$
    select hackfusion_private.review_registration(target_registration, next_status)
$$;

revoke all on function hackfusion_private.register_team(jsonb),
    hackfusion_private.update_own_team(uuid, jsonb), hackfusion_private.review_registration(uuid, text),
    public.register_team(jsonb), public.update_own_team(uuid, jsonb), public.review_registration(uuid, text)
    from public, anon, authenticated;
grant execute on function hackfusion_private.register_team(jsonb),
    hackfusion_private.update_own_team(uuid, jsonb), hackfusion_private.review_registration(uuid, text),
    public.register_team(jsonb), public.update_own_team(uuid, jsonb), public.review_registration(uuid, text)
    to authenticated;

alter table public.submissions
    add constraint submission_title_length check (char_length(btrim(title)) between 1 and 150) not valid,
    add constraint submission_url_length check (
        char_length(project_url) <= 2048 and project_url ~ '^https://[^[:space:]/?#]+'
        and project_url !~ '[[:space:]]'
    ) not valid;

commit;
