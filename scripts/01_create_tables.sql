-- Create the main tables for the Gabstep Admission Management System

-- Schools table for autocomplete functionality
CREATE TABLE IF NOT EXISTS schools (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Consultants table
CREATE TABLE IF NOT EXISTS consultants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admissions table - main table for storing all admission applications
CREATE TABLE IF NOT EXISTS admissions (
    id SERIAL PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    consultant_name VARCHAR(255) NOT NULL,
    program_of_interest VARCHAR(255) NOT NULL,
    school_name VARCHAR(255) NOT NULL,
    email_address VARCHAR(255) NOT NULL,
    home_address TEXT NOT NULL,
    admission_status VARCHAR(50) DEFAULT 'Pending' CHECK (admission_status IN ('Pending', 'Approved', 'Denied')),
    visa_status VARCHAR(50) DEFAULT 'Documentation in progress' CHECK (visa_status IN ('Documentation in progress', 'Visa application submitted', 'Visa approved', 'Visa denied')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_admissions_created_at ON admissions(created_at);
CREATE INDEX IF NOT EXISTS idx_admissions_consultant ON admissions(consultant_name);
CREATE INDEX IF NOT EXISTS idx_admissions_school ON admissions(school_name);
CREATE INDEX IF NOT EXISTS idx_schools_name ON schools(name);
CREATE INDEX IF NOT EXISTS idx_consultants_name ON consultants(name);
