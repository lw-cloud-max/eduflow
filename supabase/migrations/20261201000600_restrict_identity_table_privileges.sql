-- Remove unnecessary privileges from client-facing roles.
-- RLS does not protect against TRUNCATE, so remove it explicitly.

REVOKE TRUNCATE, TRIGGER
ON TABLE
    public.profiles,
    public.school_memberships,
    public.membership_roles,
    public.roles,
    public.role_permissions
FROM anon, authenticated;