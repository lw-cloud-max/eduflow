
-- Migration 014
-- Secure school membership access and protect the last active School Owner.

-- 1. Remove existing privileges from application roles.
REVOKE ALL PRIVILEGES
ON TABLE public.school_memberships
FROM PUBLIC, anon, authenticated, service_role;

-- 2. Allow authenticated users to read memberships.
GRANT SELECT
ON TABLE public.school_memberships
TO authenticated;

-- 3. Allow authorized managers to update membership status only.
GRANT UPDATE (status)
ON TABLE public.school_memberships
TO authenticated;

-- 4. Allow users to view their own memberships.
CREATE POLICY "Users can view their own memberships"
ON public.school_memberships
FOR SELECT
TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR public.has_school_permission(
        school_id,
        'memberships.manage'
    )
);

-- 5. Allow membership managers to update other members' status.
CREATE POLICY "Managers can update other membership statuses"
ON public.school_memberships
FOR UPDATE
TO authenticated
USING (
    public.has_school_permission(
        school_id,
        'memberships.manage'
    )
    AND user_id <> (SELECT auth.uid())
)
WITH CHECK (
    public.has_school_permission(
        school_id,
        'memberships.manage'
    )
    AND user_id <> (SELECT auth.uid())
);

-- No INSERT or DELETE policies are created.
-- Membership creation uses the trusted invitation workflow.

-- 6. Protect the last active School Owner.
CREATE OR REPLACE FUNCTION
public.prevent_last_active_school_owner_removal()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_is_school_owner boolean;
    v_other_active_owners bigint;
BEGIN
    -- Ignore updates that do not remove an active membership.
    IF TG_OP = 'UPDATE' THEN
        IF OLD.status <> 'active' OR NEW.status = 'active' THEN
            RETURN NEW;
        END IF;
    ELSIF TG_OP = 'DELETE' THEN
        IF OLD.status <> 'active' THEN
            RETURN OLD;
        END IF;
    END IF;

    -- Lock the parent school to serialize membership removals
    -- belonging to the same school.
    PERFORM 1
    FROM public.schools AS s
    WHERE s.id = OLD.school_id
    FOR UPDATE;

    -- During a school deletion cascade, the parent school
    -- may no longer be visible. Allow the cascading DELETE.
    IF NOT FOUND THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RAISE EXCEPTION
            'Cannot update a membership whose school no longer exists.'
            USING ERRCODE = '23503';
    END IF;

    -- Determine whether this membership has the system School Owner role.
    SELECT EXISTS (
        SELECT 1
        FROM public.membership_roles AS mr
        JOIN public.roles AS r
          ON r.school_id = mr.school_id
         AND r.id = mr.role_id
        WHERE mr.school_id = OLD.school_id
          AND mr.membership_id = OLD.id
          AND r.name = 'School Owner'
          AND r.is_system_role = true
    )
    INTO v_is_school_owner;

    -- Other membership types do not need last-owner protection.
    IF NOT v_is_school_owner THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RETURN NEW;
    END IF;

    -- Count the other active School Owners in this school.
    SELECT COUNT(DISTINCT sm.id)
    INTO v_other_active_owners
    FROM public.school_memberships AS sm
    JOIN public.membership_roles AS mr
      ON mr.school_id = sm.school_id
     AND mr.membership_id = sm.id
    JOIN public.roles AS r
      ON r.school_id = mr.school_id
     AND r.id = mr.role_id
    WHERE sm.school_id = OLD.school_id
      AND sm.id <> OLD.id
      AND sm.status = 'active'
      AND r.name = 'School Owner'
      AND r.is_system_role = true;

    -- Never allow removal of the final active School Owner.
    IF v_other_active_owners = 0 THEN
        RAISE EXCEPTION
            'Cannot remove the last active School Owner from this school.'
            USING ERRCODE = '23514';
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$function$;

-- 7. Restrict direct execution of the trigger function.
REVOKE ALL ON FUNCTION
public.prevent_last_active_school_owner_removal()
FROM PUBLIC, anon, authenticated, service_role;

ALTER FUNCTION
public.prevent_last_active_school_owner_removal()
OWNER TO postgres;

-- 8. Install the protection trigger.
CREATE TRIGGER prevent_last_active_school_owner_removal_trigger
BEFORE UPDATE OF status OR DELETE
ON public.school_memberships
FOR EACH ROW
EXECUTE FUNCTION
public.prevent_last_active_school_owner_removal();
