
-- EduFlow: Identity and Access Management
-- Migration: 20261128000200

-- 1. User profiles
-- Each profile belongs to a Supabase Auth user.
CREATE TABLE public.profiles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id)
        ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Automatically create a profile when a user registers.
CREATE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name)
    VALUES (
        NEW.id,
        NULLIF(NEW.raw_user_meta_data ->> 'full_name', '')
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- 2. School memberships
-- A user can belong to multiple schools.
CREATE TABLE public.school_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id)
        ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(user_id)
        ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended', 'revoked')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT school_memberships_school_user_unique
        UNIQUE (school_id, user_id),

    CONSTRAINT school_memberships_school_id_id_unique
        UNIQUE (school_id, id)
);


-- 3. Permissions
-- A shared catalogue of actions EduFlow can control.
CREATE TABLE public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT permissions_key_format
        CHECK (permission_key ~ '^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$')
);


-- 4. Roles
-- Roles are defined separately for each school.
CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id)
        ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    is_system_role BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT roles_school_name_unique
        UNIQUE (school_id, name),

    CONSTRAINT roles_school_id_id_unique
        UNIQUE (school_id, id),

    CONSTRAINT roles_name_not_empty
        CHECK (length(trim(name)) > 0)
);


-- 5. Role permissions
-- Defines which permissions belong to each school's roles.
CREATE TABLE public.role_permissions (
    school_id UUID NOT NULL,
    role_id UUID NOT NULL,
    permission_id UUID NOT NULL REFERENCES public.permissions(id)
        ON DELETE CASCADE,

    PRIMARY KEY (school_id, role_id, permission_id),

    CONSTRAINT role_permissions_role_same_school
        FOREIGN KEY (school_id, role_id)
        REFERENCES public.roles(school_id, id)
        ON DELETE CASCADE
);


-- 6. Membership roles
-- Assigns roles to a user's membership in a particular school.
CREATE TABLE public.membership_roles (
    school_id UUID NOT NULL,
    membership_id UUID NOT NULL,
    role_id UUID NOT NULL,

    PRIMARY KEY (school_id, membership_id, role_id),

    CONSTRAINT membership_roles_membership_same_school
        FOREIGN KEY (school_id, membership_id)
        REFERENCES public.school_memberships(school_id, id)
        ON DELETE CASCADE,

    CONSTRAINT membership_roles_role_same_school
        FOREIGN KEY (school_id, role_id)
        REFERENCES public.roles(school_id, id)
        ON DELETE CASCADE
);


-- 7. School invitations
CREATE TABLE public.school_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id)
        ON DELETE CASCADE,
    campus_id UUID,
    email TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    invited_by_membership_id UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT school_invitations_email_not_empty
        CHECK (length(trim(email)) > 0),

    CONSTRAINT school_invitations_school_id_id_unique
        UNIQUE (school_id, id),

    CONSTRAINT school_invitations_inviter_same_school
        FOREIGN KEY (school_id, invited_by_membership_id)
        REFERENCES public.school_memberships(school_id, id),

    CONSTRAINT school_invitations_campus_same_school
        FOREIGN KEY (school_id, campus_id)
        REFERENCES public.campuses(school_id, id)
);

-- Prevent multiple pending invitations to the same email
-- within the same school.
CREATE UNIQUE INDEX school_invitations_pending_email_unique
    ON public.school_invitations (school_id, lower(email))
    WHERE status = 'pending';


-- 8. Enable Row Level Security on all seven tables.
-- Policies will be added after we build and test the
-- membership and permission authorization functions.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_invitations ENABLE ROW LEVEL SECURITY;
