-- Create Projects Table IF NOT EXISTS
CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT NOT NULL,
    tech_stack TEXT[] NOT NULL,
    role VARCHAR(100) NOT NULL,
    dynamic_features JSONB NOT NULL,
    project_type VARCHAR(10) NOT NULL CHECK (project_type IN ('B2C', 'B2B')),
    live_url VARCHAR(255),
    github_url VARCHAR(255),
    order_index INTEGER DEFAULT 0
);

-- Create Experience Table IF NOT EXISTS
CREATE TABLE IF NOT EXISTS experience (
    id SERIAL PRIMARY KEY,
    company VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    start_date VARCHAR(50) NOT NULL,
    end_date VARCHAR(50) NOT NULL,
    achievements TEXT[] NOT NULL
);

-- Create Messages/Contact Table IF NOT EXISTS
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
