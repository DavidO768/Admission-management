-- Clear all existing admission records to start fresh
DELETE FROM admissions;

-- Reset the sequence for admissions table
SELECT setval('admissions_id_seq', 1, false);

-- Clear all consultant records except essential ones
DELETE FROM consultants;

-- Reset the sequence for consultants table  
SELECT setval('consultants_id_seq', 1, false);

-- Clear all school records except essential ones
DELETE FROM schools;

-- Reset the sequence for schools table
SELECT setval('schools_id_seq', 1, false);
