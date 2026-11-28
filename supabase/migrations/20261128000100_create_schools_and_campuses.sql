
-- EduFlow: Initial schools and campuses schema
-- Migration: 20261128000100

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 1. Schools: each independently governed school is a tenant.
CREATE TABLE public.schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    country_code CHAR(2) NOT NULL DEFAULT 'NG',
    timezone TEXT NOT NULL DEFAULT 'Africa/Lagos',
    currency CHAR(3) NOT NULL DEFAULT 'NGN',
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT schools_name_not_empty
        CHECK (length(trim(name)) > 0),
    CONSTRAINT schools_slug_format
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT schools_country_code_format
        CHECK (country_code ~ '^[A-Z]{2}$'),
    CONSTRAINT schools_currency_format
        CHECK (currency ~ '^[A-Z]{3}$'),

    -- Supports tenant-aware composite foreign keys later.
    CONSTRAINT schools_id_unique UNIQUE (id)
);

-- 2. Campuses: each school receives at least one campus
-- automatically when its school record is created.
CREATE TABLE public.campuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id)
        ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    is_main BOOLEAN NOT NULL DEFAULT false,
    timezone TEXT,
    address TEXT,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT campuses_name_not_empty
        CHECK (length(trim(name)) > 0),
    CONSTRAINT campuses_slug_format
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT campuses_school_slug_unique
        UNIQUE (school_id, slug),
    CONSTRAINT campuses_school_id_id_unique
        UNIQUE (school_id, id)
);

-- A school can have only one main campus.
CREATE UNIQUE INDEX campuses_one_main_per_school
    ON public.campuses (school_id)
    WHERE is_main = true;

-- 3. Automatically create Main Campus for every new school.
CREATE FUNCTION public.create_default_campus()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.campuses (
        school_id,
        name,
        slug,
        is_main
    )
    VALUES (
        NEW.id,
        'Main Campus',
        'main-campus',
        true
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER schools_create_default_campus
AFTER INSERT ON public.schools
FOR EACH ROW
EXECUTE FUNCTION public.create_default_campus();

-- 4. Enable Row Level Security.
-- No client policies are added yet: access remains denied
-- until authentication and membership policies are implemented.
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campuses ENABLE ROW LEVEL SECURITY;
