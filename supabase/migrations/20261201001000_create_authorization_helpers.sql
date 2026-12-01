-- Authorization helpers for school membership and permissions.
-- These functions always use the currently authenticated user.

CREATE OR REPLACE FUNCTION public.is_active_school_member(
    p_school_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.school_memberships AS sm
        WHERE sm.school_id = p_school_id
          AND sm.user_id = (SELECT auth.uid())
          AND sm.status = 'active'
    );
$$;


CREATE OR REPLACE FUNCTION public.has_school_permission(
    p_school_id uuid,
    p_permission_key text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.school_memberships AS sm
        JOIN public.membership_roles AS mr
          ON mr.school_id = sm.school_id
         AND mr.membership_id = sm.id
        JOIN public.roles AS r
          ON r.school_id = mr.school_id
         AND r.id = mr.role_id
        JOIN public.role_permissions AS rp
          ON rp.school_id = r.school_id
         AND rp.role_id = r.id
        JOIN public.permissions AS p
          ON p.id = rp.permission_id
        WHERE sm.school_id = p_school_id
          AND sm.user_id = (SELECT auth.uid())
          AND sm.status = 'active'
          AND p.permission_key = p_permission_key
    );
$$;


-- Remove default execution access.
REVOKE ALL ON FUNCTION public.is_active_school_member(uuid)
FROM PUBLIC, anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.has_school_permission(uuid, text)
FROM PUBLIC, anon, authenticated, service_role;


-- Allow signed-in users to call the helpers from RLS policies.
GRANT EXECUTE ON FUNCTION public.is_active_school_member(uuid)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.has_school_permission(uuid, text)
TO authenticated;