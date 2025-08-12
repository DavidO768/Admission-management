-- Create useful functions for the application

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_admissions_updated_at ON admissions;
CREATE TRIGGER update_admissions_updated_at
    BEFORE UPDATE ON admissions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to get consultant performance for a specific month/year
CREATE OR REPLACE FUNCTION get_consultant_performance(target_month INTEGER, target_year INTEGER)
RETURNS TABLE (
    consultant_name VARCHAR(255),
    students_brought BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.consultant_name,
        COUNT(*) as students_brought
    FROM admissions a
    WHERE EXTRACT(MONTH FROM a.created_at) = target_month
      AND EXTRACT(YEAR FROM a.created_at) = target_year
    GROUP BY a.consultant_name
    ORDER BY students_brought DESC;
END;
$$ LANGUAGE plpgsql;
