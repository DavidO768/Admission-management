-- Seed some initial data for testing

-- Insert some sample schools
INSERT INTO schools (name) VALUES 
    ('University of London'),
    ('Harvard University'),
    ('Stanford University'),
    ('MIT'),
    ('Oxford University'),
    ('Cambridge University'),
    ('University of Toronto'),
    ('McGill University'),
    ('University of Melbourne'),
    ('University of Sydney')
ON CONFLICT (name) DO NOTHING;

-- Insert some sample consultants
INSERT INTO consultants (name, email) VALUES 
    ('Stephen Johnson', 'stephen@gabstep.com'),
    ('Godfrey Williams', 'godfrey@gabstep.com'),
    ('Sarah Davis', 'sarah@gabstep.com'),
    ('Michael Brown', 'michael@gabstep.com')
ON CONFLICT (name) DO NOTHING;

-- Insert some sample admission records for testing
INSERT INTO admissions (
    student_name, 
    consultant_name, 
    program_of_interest, 
    school_name, 
    email_address, 
    home_address,
    admission_status,
    visa_status
) VALUES 
    ('David Oziege', 'Stephen', 'Computer Science', 'Asencia', 'oziegbedavid43@gmail.com', 'Mowo, Badagry', 'Pending', 'Documentation in progress'),
    ('John Smith', 'Godfrey', 'Bio Chemistry', 'University of London', 'oziegbedavid53@gmail.com', 'Mowo, Badagry', 'Pending', 'Documentation in progress'),
    ('Alice Johnson', 'Stephen', 'Engineering', 'MIT', 'alice.johnson@email.com', '123 Main St, Lagos', 'Approved', 'Visa application submitted'),
    ('Bob Wilson', 'Sarah Davis', 'Business Administration', 'Harvard University', 'bob.wilson@email.com', '456 Oak Ave, Abuja', 'Pending', 'Documentation in progress')
ON CONFLICT DO NOTHING;
