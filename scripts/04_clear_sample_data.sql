-- Clear all sample data to start fresh
DELETE FROM admissions;
DELETE FROM schools WHERE name IN ('Harvard University', 'Stanford University', 'MIT', 'University of Oxford', 'Cambridge University');
DELETE FROM consultants WHERE name IN ('John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson');

-- Reset sequences
ALTER SEQUENCE admissions_id_seq RESTART WITH 1;
ALTER SEQUENCE schools_id_seq RESTART WITH 1;
ALTER SEQUENCE consultants_id_seq RESTART WITH 1;
