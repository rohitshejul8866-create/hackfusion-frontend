BEGIN;

ALTER TABLE public.teams
    ADD COLUMN college text,
    ADD COLUMN city text,
    ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.team_members

    ADD COLUMN email text,
    ADD COLUMN phone text,
    ADD COLUMN profile_url text,
    ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id)
        ON DELETE CASCADE,
    full_name text,
    phone text,

    college text,
    city text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    email text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    status text NOT NULL DEFAULT 'unread'
        CHECK (status IN ('unread', 'read', 'resolved')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid REFERENCES auth.users(id)
        ON DELETE SET NULL,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid,
    details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.profiles,
    public.contact_messages,
    public.audit_logs
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;

CREATE POLICY profile_read_own
ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid());

COMMIT;
