CREATE DATABASE IF NOT EXISTS login_checker;
USE login_checker;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL,
  UNIQUE KEY unique_username (username)
);
