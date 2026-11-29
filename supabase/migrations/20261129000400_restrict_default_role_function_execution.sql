REVOKE EXECUTE
ON FUNCTION public.create_default_school_roles(UUID)
FROM PUBLIC;

REVOKE EXECUTE
ON FUNCTION public.create_default_school_roles(UUID)
FROM anon, authenticated;