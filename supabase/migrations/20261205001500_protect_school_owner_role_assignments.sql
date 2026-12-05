-- Migration 015
-- Protect School Owner role assignments.

CREATE OR REPLACE FUNCTION
public.protect_school_owner_role_assignments()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_is_school_owner boolean;
    v_new_is_school_owner boolean;
    v_membership_status text;
    v_other_active_owners bigint;
BEGIN
    -- Handle new School Owner assignments.
    IF TG_OP = 'INSERT' THEN
        SELECT EXISTS (
            SELECT 1
            FROM public.roles AS r
            WHERE r.school_id = NEW.school_id
              AND r.id = NEW.role_id
              AND r.name = 'School Owner'
              AND r.is_system_role = true
        )
        INTO v_new_is_school_owner;

        IF NOT v_new_is_school_owner THEN
            RETURN NEW;
        END IF;

        -- Serialize new owner assignments with owner removals.
        PERFORM 1
        FROM public.schools AS s
        WHERE s.id = NEW.school_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Cannot assign School Owner to a nonexistent school.'
                USING ERRCODE = '23503';
        END IF;

        -- Only active memberships may become School Owners.
        SELECT sm.status
        INTO v_membership_status
        FROM public.school_memberships AS sm
        WHERE sm.school_id = NEW.school_id
          AND sm.id = NEW.membership_id;

        IF NOT FOUND OR v_membership_status <> 'active' THEN
            RAISE EXCEPTION
                'School Owner role can only be assigned to an active membership.'
                USING ERRCODE = '23514';
        END IF;

        RETURN NEW;
    END IF;
    -- Identify whether the existing assignment is the system
    -- School Owner role.
    SELECT EXISTS (
        SELECT 1
        FROM public.roles AS r
        WHERE r.school_id = OLD.school_id
          AND r.id = OLD.role_id
          AND r.name = 'School Owner'
          AND r.is_system_role = true
    )
    INTO v_is_school_owner;

    IF TG_OP = 'UPDATE' THEN
        -- Allow updates that do not change the assignment.
        IF NEW.school_id IS NOT DISTINCT FROM OLD.school_id
           AND NEW.membership_id IS NOT DISTINCT FROM OLD.membership_id
           AND NEW.role_id IS NOT DISTINCT FROM OLD.role_id
        THEN
            RETURN NEW;
        END IF;

        -- Also check whether the new assignment would become
        -- a School Owner assignment.
        SELECT EXISTS (
            SELECT 1
            FROM public.roles AS r
            WHERE r.school_id = NEW.school_id
              AND r.id = NEW.role_id
              AND r.name = 'School Owner'
              AND r.is_system_role = true
        )
        INTO v_new_is_school_owner;

        -- Require role changes involving School Owner assignments
        -- to use a controlled delete-and-insert workflow.
        IF v_is_school_owner OR v_new_is_school_owner THEN
            RAISE EXCEPTION
                'School Owner assignments cannot be changed directly. Use an authorized role-management workflow.'
                USING ERRCODE = '23514';
        END IF;

        RETURN NEW;
    END IF;

    -- Other role assignments do not need owner protection.
    IF NOT v_is_school_owner THEN
        RETURN OLD;
    END IF;

    -- Serialize owner-removal operations within this school.
    PERFORM 1
    FROM public.schools AS s
    WHERE s.id = OLD.school_id
    FOR UPDATE;

    -- During school deletion cascades, the school may
    -- already be absent. Allow the cascading DELETE.
    IF NOT FOUND THEN
        RETURN OLD;
    END IF;

    -- Determine whether the membership still exists.
    SELECT sm.status
    INTO v_membership_status
    FROM public.school_memberships AS sm
    WHERE sm.school_id = OLD.school_id
      AND sm.id = OLD.membership_id;

    -- During membership deletion cascades, the membership
    -- may already be absent. Allow the cascading DELETE.
    IF NOT FOUND THEN
        RETURN OLD;
    END IF;

    -- Removing an inactive owner's assignment cannot
    -- remove the school's final active owner.
    IF v_membership_status <> 'active' THEN
        RETURN OLD;
    END IF;

    -- Count other active School Owners.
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
      AND sm.id <> OLD.membership_id
      AND sm.status = 'active'
      AND r.name = 'School Owner'
      AND r.is_system_role = true;

    -- Never allow removal of the final active owner.
    IF v_other_active_owners = 0 THEN
        RAISE EXCEPTION
            'Cannot remove the last active School Owner role assignment from this school.'
            USING ERRCODE = '23514';
    END IF;

    RETURN OLD;
END;
$function$;

-- Restrict direct execution of the trigger function.
REVOKE ALL ON FUNCTION
public.protect_school_owner_role_assignments()
FROM PUBLIC, anon, authenticated, service_role;

ALTER FUNCTION
public.protect_school_owner_role_assignments()
OWNER TO postgres;

-- Install the protection trigger.
CREATE TRIGGER protect_school_owner_role_assignments_trigger
BEFORE INSERT OR UPDATE OR DELETE
ON public.membership_roles
FOR EACH ROW
EXECUTE FUNCTION
public.protect_school_owner_role_assignments();