-- Migration 013
-- Secure user profile access and updates.

-- Remove existing data-access privileges.
REVOKE ALL PRIVILEGES
ON TABLE public.profiles
FROM PUBLIC, anon, authenticated, service_role;

-- Allow authenticated users to read profiles.
GRANT SELECT
ON TABLE public.profiles
TO authenticated;

-- Allow users to update only their permitted profile fields.
GRANT UPDATE (full_name, avatar_url)
ON TABLE public.profiles
TO authenticated;

-- Users can only access their own profile.
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

-- Maintain updated_at automatically.
CREATE OR REPLACE FUNCTION public.set_profile_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;

-- Only the database owner can execute this function directly.
REVOKE ALL ON FUNCTION public.set_profile_updated_at()
FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER set_profile_updated_at_trigger
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_profile_updated_at();
