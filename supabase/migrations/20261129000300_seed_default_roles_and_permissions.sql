
-- EduFlow: Default roles and permissions
-- Migration: 20261129000300

-- 1. Create the initial permission catalogue.
INSERT INTO public.permissions (permission_key, description)
VALUES
    ('school.view', 'View school information'),
    ('school.update', 'Update school settings'),
    ('campuses.manage', 'Manage school campuses'),
    ('students.view', 'View student records'),
    ('students.create', 'Create student records'),
    ('students.update', 'Update student records'),
    ('guardians.manage', 'Manage guardian records'),
    ('staff.view', 'View staff records'),
    ('staff.manage', 'Manage staff records'),
    ('academics.manage', 'Manage academic structure'),
    ('attendance.view', 'View attendance records'),
    ('attendance.record', 'Record student attendance'),
    ('assessments.view', 'View assessments and scores'),
    ('assessments.manage', 'Manage assessments and scores'),
    ('reports.view', 'View school reports'),
    ('reports.publish', 'Publish academic reports'),
    ('finance.view', 'View financial records'),
    ('finance.manage', 'Manage school finances'),
    ('admissions.manage', 'Manage student admissions'),
    ('memberships.manage', 'Manage school memberships'),
    ('roles.manage', 'Manage school roles and permissions'),
    ('invitations.manage', 'Invite school users'),
    ('audit.view', 'View school audit records')
ON CONFLICT (permission_key) DO NOTHING;


-- 2. Create a function to generate default roles for a school.
CREATE FUNCTION public.create_default_school_roles(p_school_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    -- Create the eight standard roles.
    INSERT INTO public.roles (school_id, name, description, is_system_role)
    VALUES
        (p_school_id, 'School Owner', 'Full control of this school', true),
        (p_school_id, 'School Administrator', 'General school administration', true),
        (p_school_id, 'Principal', 'Academic and school leadership', true),
        (p_school_id, 'Teacher', 'Teaching and assigned academic duties', true),
        (p_school_id, 'Registrar', 'Student records and admissions', true),
        (p_school_id, 'Bursar', 'School financial management', true),
        (p_school_id, 'Guardian', 'Access to linked children records', true),
        (p_school_id, 'Student', 'Access to own permitted records', true)
    ON CONFLICT (school_id, name) DO NOTHING;


    -- School Owner receives every school-level permission.
    INSERT INTO public.role_permissions (
        school_id, role_id, permission_id
    )
    SELECT
        p_school_id,
        r.id,
        p.id
    FROM public.roles r
    CROSS JOIN public.permissions p
    WHERE r.school_id = p_school_id
      AND r.name = 'School Owner'
    ON CONFLICT DO NOTHING;


    -- Assign permissions to the remaining default roles.
    INSERT INTO public.role_permissions (
        school_id, role_id, permission_id
    )
    SELECT
        p_school_id,
        r.id,
        p.id
    FROM (
        VALUES
        -- School Administrator
        ('School Administrator', 'school.view'),
        ('School Administrator', 'school.update'),
        ('School Administrator', 'campuses.manage'),
        ('School Administrator', 'students.view'),
        ('School Administrator', 'students.create'),
        ('School Administrator', 'students.update'),
        ('School Administrator', 'guardians.manage'),
        ('School Administrator', 'staff.view'),
        ('School Administrator', 'staff.manage'),
        ('School Administrator', 'academics.manage'),
        ('School Administrator', 'attendance.view'),
        ('School Administrator', 'attendance.record'),
        ('School Administrator', 'assessments.view'),
        ('School Administrator', 'assessments.manage'),
        ('School Administrator', 'reports.view'),
        ('School Administrator', 'reports.publish'),
        ('School Administrator', 'admissions.manage'),
        ('School Administrator', 'memberships.manage'),
        ('School Administrator', 'invitations.manage'),

        -- Principal
        ('Principal', 'school.view'),
        ('Principal', 'students.view'),
        ('Principal', 'students.update'),
        ('Principal', 'staff.view'),
        ('Principal', 'academics.manage'),
        ('Principal', 'attendance.view'),
        ('Principal', 'attendance.record'),
        ('Principal', 'assessments.view'),
        ('Principal', 'assessments.manage'),
        ('Principal', 'reports.view'),
        ('Principal', 'reports.publish'),

        -- Teacher
        ('Teacher', 'school.view'),
        ('Teacher', 'students.view'),
        ('Teacher', 'attendance.view'),
        ('Teacher', 'attendance.record'),
        ('Teacher', 'assessments.view'),
        ('Teacher', 'assessments.manage'),
        ('Teacher', 'reports.view'),

        -- Registrar
        ('Registrar', 'school.view'),
        ('Registrar', 'students.view'),
        ('Registrar', 'students.create'),
        ('Registrar', 'students.update'),
        ('Registrar', 'guardians.manage'),
        ('Registrar', 'admissions.manage'),

        -- Bursar
        ('Bursar', 'school.view'),
        ('Bursar', 'students.view'),
        ('Bursar', 'finance.view'),
        ('Bursar', 'finance.manage'),

        -- Guardian
        ('Guardian', 'school.view'),

        -- Student
        ('Student', 'school.view')
    ) AS assignments(role_name, permission_key)
    JOIN public.roles r
      ON r.school_id = p_school_id
     AND r.name = assignments.role_name
    JOIN public.permissions p
      ON p.permission_key = assignments.permission_key
    ON CONFLICT DO NOTHING;

END;
$$;


-- 3. Automatically create default roles for every new school.
CREATE FUNCTION public.handle_new_school_roles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM public.create_default_school_roles(NEW.id);
    RETURN NEW;
END;
$$;

CREATE TRIGGER schools_create_default_roles
AFTER INSERT ON public.schools
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_school_roles();


-- 4. Add default roles to schools that already exist.
SELECT public.create_default_school_roles(id)
FROM public.schools;
