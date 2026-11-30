-- Protect the identity of system roles.
CREATE OR REPLACE FUNCTION public.protect_system_roles()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
    -- Prevent direct deletion of system roles.
    -- Allow deletion when the parent school is being deleted.
    IF TG_OP = 'DELETE' THEN
        IF OLD.is_system_role
           AND EXISTS (
               SELECT 1
               FROM public.schools
               WHERE id = OLD.school_id
           )
        THEN
            RAISE EXCEPTION
                'System roles cannot be deleted individually.';
        END IF;

        RETURN OLD;
    END IF;

    -- Prevent changes to the identity of existing system roles.
    IF OLD.is_system_role THEN
        IF NEW.id IS DISTINCT FROM OLD.id
           OR NEW.school_id IS DISTINCT FROM OLD.school_id
           OR NEW.name IS DISTINCT FROM OLD.name
           OR NEW.is_system_role IS DISTINCT FROM OLD.is_system_role
        THEN
            RAISE EXCEPTION
                'The identity of a system role cannot be changed.';
        END IF;
    END IF;

    -- Prevent custom roles from being promoted to system roles.
    IF NOT OLD.is_system_role AND NEW.is_system_role THEN
        RAISE EXCEPTION
            'Custom roles cannot be promoted to system roles.';
    END IF;

    RETURN NEW;
END;
$function$;
-- Apply protection before role updates and deletions.
CREATE TRIGGER protect_system_roles_trigger
BEFORE UPDATE OR DELETE
ON public.roles
FOR EACH ROW
EXECUTE FUNCTION public.protect_system_roles();


-- Prevent direct execution of the trigger function.
REVOKE EXECUTE
ON FUNCTION public.protect_system_roles()
FROM PUBLIC, anon, authenticated;