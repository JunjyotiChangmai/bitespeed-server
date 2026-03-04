CREATE DATABASE IF NOT EXISTS bitespeed;
USE bitespeed;

CREATE TABLE IF NOT EXISTS Contact (
    id INT PRIMARY KEY AUTO_INCREMENT,
    phoneNumber VARCHAR(20),
    email VARCHAR(100),
    linkedId INT,
    linkPrecedence ENUM('primary', 'secondary') NOT NULL DEFAULT 'primary',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deletedAt TIMESTAMP NULL,
    FOREIGN KEY (linkedId) REFERENCES Contact(id)
);

INSERT INTO Contact (id, phoneNumber, email, linkedId, linkPrecedence, createdAt) VALUES
(1, '123456', 'lorraine@hillvalley.edu', NULL, 'primary', '2023-04-01 00:00:00'),
(23, '123456', 'mcfly@hillvalley.edu', 1, 'secondary', '2023-04-20 05:30:00'),
(11, '919191', 'george@hillvalley.edu', NULL, 'primary', '2023-04-11 00:00:00'),
(27, '717171', 'biffsucks@hillvalley.edu', NULL, 'primary', '2023-04-21 05:30:00');

ALTER TABLE Contact AUTO_INCREMENT = 100;