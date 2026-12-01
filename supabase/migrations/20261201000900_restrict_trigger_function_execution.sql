-- Restrict direct execution of trigger-only functions.
-- Existing triggers can continue invoking these functions.

REVOKE EXECUTE
ON FUNCTION public.create_default_campus()
FROM PUBLIC;

REVOKE EXECUTE
ON FUNCTION public.handle_new_school_roles()
FROM PUBLIC;

REVOKE EXECUTE
ON FUNCTION public.handle_new_user()
FROM PUBLIC;