-- Seed before the new migration to check that existing data survives.
insert into auth.users values
    ('10000000-0000-4000-8000-000000000001', 'leader-a@example.test', now()),
    ('10000000-0000-4000-8000-000000000002', 'leader-b@example.test', now()),
    ('10000000-0000-4000-8000-000000000003', 'admin@example.test', now()),
    ('10000000-0000-4000-8000-000000000004', 'unverified@example.test', null);
insert into public.admin_users values ('10000000-0000-4000-8000-000000000003');
insert into public.teams (id, leader_id, name, college) values
    ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'Existing team', 'Existing college');
insert into public.registrations (team_id, status)
    values ('20000000-0000-4000-8000-000000000002', 'approved');
insert into public.team_members (team_id, position, name) values
    ('20000000-0000-4000-8000-000000000002', 1, 'Existing lead'),
    ('20000000-0000-4000-8000-000000000002', 2, 'Existing member 2'),
    ('20000000-0000-4000-8000-000000000002', 3, 'Existing member 3');
