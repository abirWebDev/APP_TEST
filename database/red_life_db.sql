-- RED LIFE - Blood Bank Management System for Bangladesh
CREATE DATABASE IF NOT EXISTS red_life_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE red_life_db;

SET FOREIGN_KEY_CHECKS=0;

-- Divisions: Bangladesh administrative divisions
CREATE TABLE IF NOT EXISTS divisions (
  division_name VARCHAR(50) PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Districts within Bangladesh divisions
CREATE TABLE IF NOT EXISTS districts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  district_name VARCHAR(50) NOT NULL,
  division_name VARCHAR(50) NOT NULL,
  UNIQUE KEY unique_district_division (district_name, division_name),
  FOREIGN KEY (division_name) REFERENCES divisions(division_name) ON DELETE RESTRICT,
  INDEX idx_division (division_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Blood stock inventory for all 8 blood groups
CREATE TABLE IF NOT EXISTS blood_stock (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') UNIQUE NOT NULL,
  units_available INT DEFAULT 0,
  source VARCHAR(50) DEFAULT 'donation',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,   
  INDEX idx_blood_group (blood_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Core user management (admin, donors, requesters)
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  division VARCHAR(50) NOT NULL,
  district VARCHAR(50) NOT NULL,
  thana VARCHAR(50),
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,  
  is_donor_available BOOLEAN DEFAULT FALSE COMMENT 'Toggle: user wants to donate',
  nid_number VARCHAR(20) UNIQUE COMMENT 'National ID number',
  weight INT COMMENT 'Weight in kg',
  age INT COMMENT 'Age in years',
  medical_conditions VARCHAR(255) COMMENT 'Medical conditions',
  last_donation_date DATE COMMENT 'Last donation date',
  total_donations INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (division) REFERENCES divisions(division_name) ON DELETE RESTRICT,
  INDEX idx_role (role),
  INDEX idx_blood_group (blood_group),
  INDEX idx_division (division),
  INDEX idx_email (email),
  INDEX idx_donor_available (is_donor_available),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Registered hospitals and blood banks
CREATE TABLE IF NOT EXISTS hospitals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  address VARCHAR(255) NOT NULL,
  division VARCHAR(50) NOT NULL,
  district VARCHAR(50) NOT NULL,
  thana VARCHAR(50),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (division) REFERENCES divisions(division_name) ON DELETE RESTRICT,
  INDEX idx_division (division),
  INDEX idx_verified (is_verified),
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Patient blood requests with urgency and status tracking
CREATE TABLE IF NOT EXISTS blood_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient_name VARCHAR(100) NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  units_needed INT NOT NULL DEFAULT 1 COMMENT 'Number of blood units needed',
  urgency ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
  hospital_id INT,
  requester_id INT NOT NULL,
  reason VARCHAR(255) COMMENT 'Reason for blood requirement',
  request_status ENUM('pending', 'fulfilled', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fulfilled_at TIMESTAMP NULL,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE SET NULL,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_status (request_status),
  INDEX idx_urgency (urgency),
  INDEX idx_blood_group (blood_group),
  INDEX idx_hospital (hospital_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Blood donations tracking
CREATE TABLE IF NOT EXISTS blood_donations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  donor_id INT NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  units_donated INT DEFAULT 1 COMMENT 'Number of units donated',
  donation_date DATE NOT NULL,
  health_check_passed BOOLEAN DEFAULT TRUE,
  notes VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_donor (donor_id),
  INDEX idx_blood_group (blood_group),
  INDEX idx_date (donation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed data for divisions
INSERT IGNORE INTO divisions (division_name) VALUES
('Dhaka'),
('Chittagong'),
('Khulna'),
('Barisal'),
('Sylhet'),
('Rajshahi'),
('Rangpur'),
('Mymensingh');

-- Seed data for blood stock
INSERT IGNORE INTO blood_stock (blood_group, units_available) VALUES
('A+', 15),
('A-', 8),
('B+', 12),
('B-', 6),
('AB+', 5),
('AB-', 3),
('O+', 20),
('O-', 10);

-- Seed admin user (for demo/testing)
-- NOTE: password "admin123" is stored as bcrypt hash.
-- If bcrypt hash needs to change, re-generate it and update this line.
INSERT INTO users (
  name, email, password_hash, phone, role,
  division, district, thana, blood_group,
  is_donor_available, nid_number, weight, age, medical_conditions,
  last_donation_date, total_donations, is_active
) VALUES (
  'Admin', 'admin@gmail.com',
  '$2a$10$urqLFguvLBE7hS8NHd/O7Oyk/ygUiatSxb9cl8lb/h4Ctqzri79fi',
  '01700000000', 'admin',
  'Dhaka', 'Dhaka', NULL, 'O+',
  FALSE, '10000000000000', 70, 30, NULL,
  NULL, 0, TRUE
)
ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), role=VALUES(role), is_active=VALUES(is_active);

-- =========================================
-- District seed data (Bangladesh)
-- =========================================
INSERT IGNORE INTO districts (district_name, division_name) VALUES
('Dhaka','Dhaka'),('Faridpur','Dhaka'),('Gazipur','Dhaka'),('Gopalganj','Dhaka'),
('Kishoreganj','Dhaka'),('Madaripur','Dhaka'),('Manikganj','Dhaka'),('Munshiganj','Dhaka'),
('Narayanganj','Dhaka'),('Narsingdi','Dhaka'),('Rajbari','Dhaka'),('Shariatpur','Dhaka'),
('Tangail','Dhaka'),
('Bandarban','Chittagong'),('Brahmanbaria','Chittagong'),('Chandpur','Chittagong'),
('Chittagong','Chittagong'),("Cox's Bazar",'Chittagong'),('Comilla','Chittagong'),
('Feni','Chittagong'),('Khagrachari','Chittagong'),('Lakshmipur','Chittagong'),
('Noakhali','Chittagong'),('Rangamati','Chittagong'),
('Bogura','Rajshahi'),('Chapainawabganj','Rajshahi'),('Joypurhat','Rajshahi'),
('Naogaon','Rajshahi'),('Natore','Rajshahi'),('Pabna','Rajshahi'),
('Rajshahi','Rajshahi'),('Sirajganj','Rajshahi'),
('Bagerhat','Khulna'),('Chuadanga','Khulna'),('Jashore','Khulna'),('Jhenaidah','Khulna'),
('Khulna','Khulna'),('Kushtia','Khulna'),('Magura','Khulna'),('Meherpur','Khulna'),
('Narail','Khulna'),('Satkhira','Khulna'),
('Barguna','Barisal'),('Barisal','Barisal'),('Bhola','Barisal'),('Jhalokati','Barisal'),
('Patuakhali','Barisal'),('Pirojpur','Barisal'),
('Habiganj','Sylhet'),('Moulvibazar','Sylhet'),('Sunamganj','Sylhet'),('Sylhet','Sylhet'),
('Dinajpur','Rangpur'),('Gaibandha','Rangpur'),('Kurigram','Rangpur'),
('Lalmonirhat','Rangpur'),('Nilphamari','Rangpur'),('Panchagarh','Rangpur'),
('Rangpur','Rangpur'),('Thakurgaon','Rangpur'),
('Jamalpur','Mymensingh'),('Mymensingh','Mymensingh'),('Netrokona','Mymensingh'),('Sherpur','Mymensingh');

-- =========================================
-- blood_requests columns required by controllers
-- =========================================
ALTER TABLE blood_requests
  MODIFY COLUMN urgency ENUM('low','medium','high','critical','normal','urgent') DEFAULT 'medium',
  ADD COLUMN IF NOT EXISTS hospital_name VARCHAR(100) AFTER hospital_id,
  ADD COLUMN IF NOT EXISTS hospital_division VARCHAR(50),
  ADD COLUMN IF NOT EXISTS hospital_district VARCHAR(50),
  ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(20),
  ADD COLUMN IF NOT EXISTS note TEXT,
  ADD COLUMN IF NOT EXISTS needed_by_date DATE,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- =========================================
-- donor_offers table
-- =========================================
CREATE TABLE IF NOT EXISTS donor_offers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  request_id INT NOT NULL,
  donor_id INT NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  status ENUM('pending','accepted','rejected','withdrawn') DEFAULT 'pending',
  accepted_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_offer (request_id, donor_id),
  INDEX idx_request (request_id),
  INDEX idx_donor (donor_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- donations table (used by donor controllers)
-- =========================================
CREATE TABLE IF NOT EXISTS donations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_donated INT DEFAULT 1,
  donation_date DATE NOT NULL,
  blood_bank_name VARCHAR(100),
  location_division VARCHAR(50),
  location_district VARCHAR(50),
  request_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_request (request_id),
  INDEX idx_date (donation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- Sample hospitals
-- =========================================
INSERT IGNORE INTO hospitals (name, address, division, district, phone, email, is_verified) VALUES
('Dhaka Medical College Hospital','Secretariat Rd, Dhaka','Dhaka','Dhaka','02-55165000','info@dmch.gov.bd',TRUE),
('Square Hospital Ltd.','18/F, Bir Uttam Qazi Nuruzzaman Sarak, Dhaka','Dhaka','Dhaka','02-8159457','info@squarehospital.com',TRUE),
('United Hospital Ltd.','Plot 15, Road 71, Gulshan, Dhaka','Dhaka','Dhaka','02-8836444','info@unitedhospital.com',TRUE),
('Chittagong Medical College Hospital','K.B. Fazlul Kader Road, Chittagong','Chittagong','Chittagong','031-619400','info@cmch.gov.bd',TRUE),
('Rajshahi Medical College Hospital','Medical College Road, Rajshahi','Rajshahi','Rajshahi','0721-776600','info@rmch.gov.bd',TRUE),
('Khulna Medical College Hospital','KDA Avenue, Khulna','Khulna','Khulna','041-760350','info@kmc.gov.bd',TRUE),
('Sylhet M.A.G. Osmani Medical College Hospital','Medical College Road, Sylhet','Sylhet','Sylhet','0821-713667','info@magomch.gov.bd',TRUE),
('Mymensingh Medical College Hospital','Charpara, Mymensingh','Mymensingh','Mymensingh','091-66066','info@mmch.gov.bd',TRUE),
('Rangpur Medical College Hospital','Rangpur','Rangpur','Rangpur','0521-62225','info@rmc.gov.bd',TRUE);

SET FOREIGN_KEY_CHECKS=1;
