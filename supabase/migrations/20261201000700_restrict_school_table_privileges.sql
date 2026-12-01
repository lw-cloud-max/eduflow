-- Remove unnecessary TRUNCATE and TRIGGER privileges
-- from application-facing roles on school tables.

REVOKE TRUNCATE, TRIGGER
ON TABLE
    public.schools,
    public.campuses
FROM anon, authenticated, service_role;