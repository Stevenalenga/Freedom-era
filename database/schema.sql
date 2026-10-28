CREATE DATABASE IF NOT EXISTS freedom_era;
USE freedom_era;

CREATE TABLE IF NOT EXISTS agents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  phone VARCHAR(40) NULL,
  state_license VARCHAR(80) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL,
  preferred_contact_window VARCHAR(120) NULL,
  assigned_agent_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_agent FOREIGN KEY (assigned_agent_id) REFERENCES agents(id)
);

CREATE TABLE IF NOT EXISTS leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NULL,
  phone VARCHAR(40) NOT NULL,
  source VARCHAR(80) NOT NULL,
  product VARCHAR(80) NOT NULL,
  state VARCHAR(2) NOT NULL,
  status ENUM('New', 'Contacted', 'Qualified', 'Closed') NOT NULL DEFAULT 'New',
  response_minutes INT NULL,
  assigned_agent_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_leads_agent FOREIGN KEY (assigned_agent_id) REFERENCES agents(id)
);

CREATE TABLE IF NOT EXISTS policies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  policy_code VARCHAR(60) NOT NULL UNIQUE,
  status ENUM('Active', 'In underwriting', 'Pending', 'Closed') NOT NULL DEFAULT 'Pending',
  renewal_date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_policies_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_leads_agent_status ON leads(assigned_agent_id, status);
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_policies_user ON policies(user_id);
