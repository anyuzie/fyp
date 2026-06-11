-- SAFE RESET (for development only)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS survey_templates CASCADE;
DROP TABLE IF EXISTS survey_recipients CASCADE;
DROP TABLE IF EXISTS survey_responses CASCADE;
DROP TABLE IF EXISTS dashboards CASCADE;
DROP TABLE IF EXISTS survey_opt_ins CASCADE;
DROP TABLE IF EXISTS surveys CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS shared_routes CASCADE;
DROP TABLE IF EXISTS schools CASCADE;

DROP TYPE IF EXISTS survey_status_enum CASCADE;
DROP TYPE IF EXISTS user_role_enum CASCADE;
DROP TYPE IF EXISTS survey_scope CASCADE;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Schools
CREATE TABLE IF NOT EXISTS schools (
    school_id SERIAL PRIMARY KEY,
    school_name VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    mrt_desc VARCHAR(255),       -- e.g., "Bishan MRT"
    dgp_code VARCHAR(100),       -- e.g., "BISHAN", "YISHUN"
    mainlevel_code VARCHAR(50),  -- e.g., "PRIMARY", "SECONDARY"
    nature_code VARCHAR(50),     -- e.g., Code for Co-ed/Single sex
    type_code VARCHAR(50),       -- e.g., Code for Govt/Aided/Independent
    zone_code VARCHAR(50),       -- e.g., "NORTH", "EAST"
    status VARCHAR(50),          -- e.g., "Closed", "Merging"
    school_email VARCHAR(255),            -- school contact email
    school_number VARCHAR(50),            -- school contact phone number
    is_cooperating boolean DEFAULT FALSE, -- whether the school is cooperating with tcc
    logo_url TEXT,                        -- URL path to school logo
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_school_name UNIQUE (school_name)
);

-- 2. USERS
CREATE TYPE user_role_enum AS ENUM ('admin', 'school_staff', 'parent', 'psg_volunteer');

CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    school_id INT REFERENCES schools(school_id) ON DELETE SET NULL,
    cognito_sub VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(50),
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    full_name VARCHAR(255),
    role user_role_enum NOT NULL DEFAULT 'parent',
    is_active BOOLEAN DEFAULT TRUE,
    user_flags JSONB DEFAULT '{"onboarding_completed": false}'::jsonb,
    logo_url VARCHAR(255),
    number_child INT DEFAULT 0,
    child_details JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMPTZ
);

-- 3. SURVEY TEMPLATES
CREATE TABLE IF NOT EXISTS survey_templates (
    template_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    -- core data needed to recreate a survey
    schema_json JSONB NOT NULL,
    metadata JSONB DEFAULT '{}',

    owner_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT fk_templates_owner
        FOREIGN KEY (owner_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- 4. SURVEYS (QUESTIONS)
-- DROP TABLE IF EXISTS surveys CASCADE;
CREATE TYPE survey_scope AS ENUM ('PUBLIC', 'AUTHENTICATED');
CREATE TYPE survey_status_enum AS ENUM ('draft', 'open', 'ready', 'closed');

CREATE TABLE IF NOT EXISTS surveys (
    form_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL, -- added title 
    description TEXT,            -- added optional description
    tags TEXT[] DEFAULT '{}',
    source_template_id INT,       -- added source_template_id to reference survey_templates
    survey_type survey_scope NOT NULL DEFAULT 'AUTHENTICATED', -- added to distinguish between public and private surveys
    status survey_status_enum NOT NULL DEFAULT 'draft', -- added to distinguish survey statuses
    min_responses INT NOT NULL DEFAULT 0 CHECK (min_responses >= 0),
    is_starred BOOLEAN NOT NULL DEFAULT FALSE,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    schema_json JSONB NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    share_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),

    CONSTRAINT fk_surveys_created_by
        FOREIGN KEY (created_by)
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_surveys_template
        FOREIGN KEY (source_template_id)
        REFERENCES survey_templates(template_id)
        ON DELETE SET NULL
);

ALTER TABLE surveys
ADD COLUMN IF NOT EXISTS is_starred BOOLEAN NOT NULL DEFAULT FALSE;

-- 5. SURVEY RECIPIENTS
CREATE TABLE IF NOT EXISTS survey_recipients (
    survey_id INT NOT NULL,
    school_id INT NOT NULL,
    PRIMARY KEY (survey_id, school_id),
    
    CONSTRAINT fk_recipient_survey
        FOREIGN KEY (survey_id)
        REFERENCES surveys(form_id)
        ON DELETE CASCADE,
        
    CONSTRAINT fk_recipient_school
        FOREIGN KEY (school_id)
        REFERENCES schools(school_id)
        ON DELETE CASCADE
);

-- 6. SURVEY RESPONSES
CREATE TABLE IF NOT EXISTS survey_responses (
    response_id SERIAL PRIMARY KEY,
    form_id INT NOT NULL,
    responses JSONB NOT NULL,
    user_id INT, -- renamed from created_by to user_id and removed 'NOT NULL' so that public users can submit
    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT fk_responses_form
        FOREIGN KEY (form_id)
        REFERENCES surveys(form_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_responses_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE SET NULL
);

-- 7. DASHBOARDS
CREATE TABLE IF NOT EXISTS dashboards (
    dashboard_id SERIAL PRIMARY KEY,
    owner_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    config JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT fk_dashboard_owner
        FOREIGN KEY (owner_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- 8. SURVEY OPT-INS
CREATE TABLE IF NOT EXISTS survey_opt_ins (
    opt_in_id SERIAL PRIMARY KEY,
    survey_id INT,
    response_id INT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT fk_opt_in_survey
        FOREIGN KEY (survey_id)
        REFERENCES surveys(form_id)
        ON DELETE SET NULL,
    CONSTRAINT fk_opt_in_response
        FOREIGN KEY (response_id)
        REFERENCES survey_responses(response_id)
        ON DELETE SET NULL
);

-- 9. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    notification_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title TEXT NOT NULL,
    payload JSONB DEFAULT '{}'::jsonb,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    read_at TIMESTAMPTZ,

    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id) WHERE is_read = FALSE;

-- 10. SHARED ROUTES
CREATE TABLE IF NOT EXISTS shared_routes (
    id SERIAL PRIMARY KEY,
    distance_km FLOAT,
    emissions_g FLOAT,
    mode VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
