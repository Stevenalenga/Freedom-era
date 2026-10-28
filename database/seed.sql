USE freedom_era;

INSERT INTO agents (slug, full_name, email, phone, state_license)
VALUES
  ('lilian-agembo', 'Lilian Agembo', 'lilian@example.com', '(555) 100-1001', 'TX-LIFE-11928'),
  ('marcus-hill', 'Marcus Hill', 'marcus@example.com', '(555) 100-1002', 'GA-LIFE-44721'),
  ('karen-cruz', 'Karen Dela Cruz', 'karen@example.com', '(555) 100-1003', 'FL-LIFE-38910')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO users (id, full_name, email, phone, preferred_contact_window, assigned_agent_id)
VALUES
  (1, 'Member Name', 'member@example.com', '(555) 010-2727', 'Weekdays, 10am-2pm', 1)
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  phone = VALUES(phone),
  preferred_contact_window = VALUES(preferred_contact_window),
  assigned_agent_id = VALUES(assigned_agent_id);

INSERT INTO leads (full_name, email, phone, source, product, state, status, response_minutes, assigned_agent_id)
VALUES
  ('Brenda Lopez', 'brenda@example.com', '(555) 300-1101', 'Website Form', 'Final Expense', 'TX', 'New', 8, 1),
  ('Chris Morgan', 'chris@example.com', '(555) 300-1102', 'Referral', 'Term Life', 'GA', 'Contacted', 13, 2),
  ('Amina Diallo', 'amina@example.com', '(555) 300-1103', 'Signup', 'Annuity', 'FL', 'Qualified', 19, 3),
  ('Samuel Reed', 'samuel@example.com', '(555) 300-1104', 'Landing Page', 'IUL', 'TX', 'Closed', 10, 1),
  ('Taylor Page', 'taylor@example.com', '(555) 300-1105', 'Call Campaign', 'Final Expense', 'FL', 'Contacted', 17, 3),
  ('Sofia Thompson', 'sofia@example.com', '(555) 300-1106', 'Website Form', 'Final Expense', 'TX', 'Contacted', 11, 1),
  ('Marcus Hill Client', 'mhclient@example.com', '(555) 300-1107', 'Referral', 'Term Life', 'GA', 'New', 25, 2)
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO policies (user_id, title, policy_code, status, renewal_date)
VALUES
  (1, 'Final Expense Plan', 'FE-93812', 'Active', '2027-01-14'),
  (1, 'Term Life Policy', 'TL-55430', 'In underwriting', NULL)
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  renewal_date = VALUES(renewal_date);
