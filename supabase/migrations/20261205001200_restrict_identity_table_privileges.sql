-- Migration 012
-- Restrict dangerous table privileges on identity tables.

REVOKE TRUNCATE, TRIGGER
ON TABLE
    public.profiles,
    public.school_memberships,
    public.roles,
    public.membership_roles,
    public.role_permissions,
    public.school_invitations
FROM PUBLIC, anon, authenticated, service_role;
