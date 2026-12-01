-- Migration 011
-- Establish secure school and campus access.

-- 1. Remove existing application data privileges.
-- REFERENCES is intentionally left unchanged.

REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER
ON TABLE public.schools, public.campuses
FROM anon, authenticated;


-- 2. Grant school and campus read access.
GRANT SELECT
ON TABLE public.schools, public.campuses
TO authenticated;


-- 3. Grant restricted school update access.
-- School IDs, status and timestamps remain protected.

GRANT UPDATE (
    name,
    slug,
    country_code,
    timezone,
    currency
)
ON TABLE public.schools
TO authenticated;


-- 4. Grant restricted campus creation access.
-- is_main, id and timestamps cannot be supplied directly.

GRANT INSERT (
    school_id,
    name,
    slug,
    timezone,
    address,
    status
)
ON TABLE public.campuses
TO authenticated;


-- 5. Grant restricted campus update access.
-- school_id, is_main, id and timestamps remain protected.

GRANT UPDATE (
    name,
    slug,
    timezone,
    address,
    status
)
ON TABLE public.campuses
TO authenticated;


-- 6. School read policy.
CREATE POLICY "School members can view their school"
ON public.schools
FOR SELECT
TO authenticated
USING (
    (SELECT public.is_active_school_member(id))
);


-- 7. School update policy.
CREATE POLICY "Authorized members can update their school"
ON public.schools
FOR UPDATE
TO authenticated
USING (
    (SELECT public.has_school_permission(id, 'school.update'))
)
WITH CHECK (
    (SELECT public.has_school_permission(id, 'school.update'))
);


-- 8. Campus read policy.
CREATE POLICY "School members can view their campuses"
ON public.campuses
FOR SELECT
TO authenticated
USING (
    (SELECT public.is_active_school_member(school_id))
);


-- 9. Campus creation policy.
CREATE POLICY "Authorized members can create campuses"
ON public.campuses
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT public.has_school_permission(school_id, 'campuses.manage'))
);


-- 10. Campus update policy.
CREATE POLICY "Authorized members can update campuses"
ON public.campuses
FOR UPDATE
TO authenticated
USING (
    (SELECT public.has_school_permission(school_id, 'campuses.manage'))
)
WITH CHECK (
    (SELECT public.has_school_permission(school_id, 'campuses.manage'))
);