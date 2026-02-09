-- Database Setup Script

-- Create Sequences
CREATE SEQUENCE IF NOT EXISTS seq_employee_id START = 1 INCREMENT = 1;
CREATE SEQUENCE IF NOT EXISTS seq_user_id START = 1 INCREMENT = 1;
CREATE SEQUENCE IF NOT EXISTS seq_skill_id START = 1 INCREMENT = 1;
CREATE SEQUENCE IF NOT EXISTS seq_category_id START = 1 INCREMENT = 1;
CREATE SEQUENCE IF NOT EXISTS seq_team_id START = 1 INCREMENT = 1;
CREATE SEQUENCE IF NOT EXISTS seq_office_id START = 1 INCREMENT = 1;
CREATE SEQUENCE IF NOT EXISTS seq_assignment_id START = 1 INCREMENT = 1;

-- Create Tables

CREATE TABLE IF NOT EXISTS Offices (
    office_id INT DEFAULT seq_office_id.NEXTVAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    created_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE TABLE IF NOT EXISTS Teams (
    team_id INT DEFAULT seq_team_id.NEXTVAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    office_id INT REFERENCES Offices(office_id),
    created_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE TABLE IF NOT EXISTS Employees (
    employee_id INT DEFAULT seq_employee_id.NEXTVAL PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255),
    team_id INT REFERENCES Teams(team_id),
    office_id INT REFERENCES Offices(office_id),
    manager_id INT REFERENCES Employees(employee_id),
    created_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE TABLE IF NOT EXISTS Users (
    user_id INT DEFAULT seq_user_id.NEXTVAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL REFERENCES Employees(email), -- Link to Employee by email or ID
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'User', -- Removed CHECK constraint due to Snowflake limitation in this context
    created_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE TABLE IF NOT EXISTS Skill_Categories (
    category_id INT DEFAULT seq_category_id.NEXTVAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE TABLE IF NOT EXISTS Skills (
    skill_id INT DEFAULT seq_skill_id.NEXTVAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    category_id INT REFERENCES Skill_Categories(category_id),
    description TEXT,
    created_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE TABLE IF NOT EXISTS Skill_Assignments (
    assignment_id INT DEFAULT seq_assignment_id.NEXTVAL PRIMARY KEY,
    employee_id INT REFERENCES Employees(employee_id),
    skill_id INT REFERENCES Skills(skill_id),
    proficiency_level INT, -- Removed CHECK constraint due to Snowflake limitation in this context
    assigned_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP(),
    updated_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP(),
    unique(employee_id, skill_id)
);
