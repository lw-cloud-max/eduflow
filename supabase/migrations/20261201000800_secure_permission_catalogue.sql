-- Allow authenticated users to read the global permission catalogue.
-- Anonymous and authenticated users cannot modify permission definitions.

REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER
ON TABLE public.permissions
FROM anon;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER
ON TABLE public.permissions
FROM authenticated;

GRANT SELECT
ON TABLE public.permissions
TO authenticated;

CREATE POLICY "Authenticated users can view permissions"
ON public.permissions
FOR SELECT
TO authenticated
USING (true);