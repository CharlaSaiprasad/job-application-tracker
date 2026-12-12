CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    location TEXT DEFAULT 'Remote',
    status TEXT NOT NULL DEFAULT 'Applied' CHECK(status IN ('Applied', 'Interview', 'Offer', 'Rejected')),
    applied_date TEXT NOT NULL,
    notes TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sample seed records for testing
INSERT INTO applications (company, role, location, status, applied_date, notes) VALUES
('Infosys', 'Full Stack Developer', 'Hyderabad', 'Interview', '2026-12-01', 'Technical round scheduled for next week'),
('TCS', 'Software Engineer - Fresher', 'Bengaluru', 'Applied', '2026-12-03', 'Applied via careers portal'),
('Zoho', 'React JS Developer', 'Chennai', 'Offer', '2026-11-25', 'Cleared HR and coding rounds'),
('Wipro', 'Node.js Backend Intern', 'Hyderabad', 'Rejected', '2026-11-20', 'Need stronger SQL query optimization');
