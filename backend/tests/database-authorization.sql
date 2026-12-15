begin;

set local role anon;
do $$
begin
    begin perform count(*) from public.teams;
        raise exception 'Anonymous role can read teams';
    exception when insufficient_privilege then null; end;
    begin perform public.register_team('{}');
        raise exception 'Anonymous role can call registration RPC';
    exception when insufficient_privilege then null; end;
end
$$;
reset role;

set local role authenticated;
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000004';
do $$
begin
    begin perform public.register_team('{"leaderEmail":"unverified@example.test","teamName":"Invalid","leaderName":"A","memberTwo":"B","memberThree":"C"}');
        raise exception 'Unverified user can register a team';
    exception when insufficient_privilege then null; end;
end
$$;

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
do $$
declare
    payload jsonb := '{"leaderEmail":"leader-a@example.test","teamName":"Team A","leaderName":"Leader A","memberTwo":"A2","memberThree":"A3","memberFour":"A4"}';
    team uuid;
    member uuid;
    registration uuid;
begin
    if exists (select from public.teams) then raise exception 'Leader A can see another team'; end if;
    begin perform public.register_team(payload || '{"leaderEmail":"leader-b@example.test"}');
        raise exception 'Forged leader email accepted';
    exception when insufficient_privilege then null; end;
    begin perform public.register_team(payload || '{"role":"admin"}');
        raise exception 'Forged role accepted';
    exception when invalid_parameter_value then null; end;
    begin perform public.register_team(payload || '{"memberFour":42}');
        raise exception 'Non-string fourth member accepted';
    exception when invalid_parameter_value then null; end;
    if exists (select from public.teams) then raise exception 'Failed registration left a team'; end if;
    registration := public.register_team(payload);
    select id into strict team from public.teams;
    select id into strict member from public.team_members where position = 2;
    if (select count(*) from public.team_members) <> 4 then raise exception 'Incorrect member count'; end if;
    if (select status from public.registrations where id = registration) <> 'pending' then
        raise exception 'Registration was not pending';
    end if;
    begin perform public.register_team(payload);
        raise exception 'Duplicate registration accepted';
    exception when unique_violation then null; end;
    begin perform public.update_own_team('20000000-0000-4000-8000-000000000002', '{"city":"Wrong"}');
        raise exception 'Cross-team modification allowed';
    exception when insufficient_privilege then null; end;
    begin update public.teams set city = 'Direct edit' where id = team;
        raise exception 'Direct table edit bypassed the RPC';
    exception when insufficient_privilege then null; end;
    begin perform public.update_own_team(team, '{"college":42}');
        raise exception 'Invalid direct RPC input accepted';
    exception when invalid_parameter_value then null; end;
    perform public.update_own_team(team, jsonb_build_object('city', 'Test city', 'member', jsonb_build_object('id', member, 'name', 'Updated')));
    if (select city from public.teams where id = team) <> 'Test city'
        or (select name from public.team_members where id = member) <> 'Updated' then
        raise exception 'Authorized update failed';
    end if;
    begin perform public.review_registration(registration, 'approved');
        raise exception 'Regular user can review registrations';
    exception when insufficient_privilege then null; end;
    begin insert into public.submissions (team_id, title, project_url) values (team, 'Pending project', 'https://example.test/project');
        raise exception 'Pending team can submit';
    exception when insufficient_privilege then null; end;
end
$$;

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000002';
do $$
declare
    team uuid;
begin
    select id into strict team from public.teams where name = 'Existing team' and college = 'Existing college';
    if (select count(*) from public.team_members) <> 3 or (select count(*) from public.teams) <> 1 then
        raise exception 'Existing team changed or leader B can read team A';
    end if;
    insert into public.submissions (team_id, title, project_url) values (team, 'Eligible project', 'https://example.test/project');
    begin insert into public.submissions (team_id, title, project_url) values (team, 'Duplicate', 'https://example.test/duplicate');
        raise exception 'Duplicate submission accepted';
    exception when unique_violation then null; end;
end
$$;

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000003';
do $$
declare
    registration uuid;
    existing_member uuid;
    team uuid;
begin
    if (select count(*) from public.registrations) <> 2 then raise exception 'Admin cannot list both registrations'; end if;
    select r.id, t.id into strict registration, team from public.registrations r
        join public.teams t on r.team_id = t.id where t.name = 'Team A';
    select id into strict existing_member from public.team_members
        where team_id = '20000000-0000-4000-8000-000000000002' and position = 1;
    begin perform public.update_own_team(team, jsonb_build_object('member', jsonb_build_object('id', existing_member, 'name', 'Wrong')));
        raise exception 'Admin can alter a team through the participant RPC';
    exception when insufficient_privilege then null; end;
    perform public.review_registration(registration, 'approved');
    perform public.review_registration(registration, 'approved');
    begin perform public.review_registration(registration, 'rejected');
        raise exception 'Reviewed status can be overwritten';
    exception when raise_exception then
        if SQLERRM <> 'Registration already reviewed' then raise; end if;
    end;
end
$$;
reset role;
do $$
begin
    if (select count(*) from public.audit_logs where action = 'review_registration'
        and actor_id = '10000000-0000-4000-8000-000000000003'
        and details = '{"previous_status":"pending","status":"approved"}') <> 1 then
        raise exception 'Decision did not record exactly one audit entry';
    end if;
end
$$;
rollback;
