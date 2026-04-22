-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: mysql
-- Generation Time: Apr 22, 2026 at 03:25 AM
-- Server version: 9.6.0
-- PHP Version: 8.3.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ev_charger`
--

-- --------------------------------------------------------

--
-- Table structure for table `booking`
--

CREATE TABLE `booking` (
  `bookId` int NOT NULL,
  `userId` varchar(10) DEFAULT NULL,
  `pointId` int DEFAULT NULL,
  `status` enum('PENDING','CONFIRMED','CANCELLED') DEFAULT NULL,
  `startTime` datetime DEFAULT NULL,
  `endTime` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `booking`
--

INSERT INTO `booking` (`bookId`, `userId`, `pointId`, `status`, `startTime`, `endTime`) VALUES
(1, 'u690001', 1, 'CANCELLED', '2026-04-23 09:00:00', '2026-04-23 12:00:00'),
(4, 'u690001', 1, 'CONFIRMED', '2026-04-22 12:00:00', '2026-04-22 13:00:00'),
(5, 'u690001', 4, 'CONFIRMED', '2026-04-23 22:00:00', '2026-04-23 23:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `points`
--

CREATE TABLE `points` (
  `pointId` int NOT NULL,
  `stationId` int DEFAULT NULL,
  `connectorType` varchar(50) DEFAULT NULL,
  `powerRating` float DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `points`
--

INSERT INTO `points` (`pointId`, `stationId`, `connectorType`, `powerRating`, `price`, `status`) VALUES
(1, 2, 'CCS2 / DC', 20, 50.00, 'Maintenance'),
(4, 2, 'AC Type 2', 22, 50.00, 'Available'),
(6, 5, 'CHAdeMO / DC', 25, 8.50, 'Available');

-- --------------------------------------------------------

--
-- Table structure for table `session`
--

CREATE TABLE `session` (
  `sessionId` int NOT NULL,
  `bookId` int DEFAULT NULL,
  `userId` varchar(10) DEFAULT NULL,
  `vehicleId` int DEFAULT NULL,
  `startTimeActual` datetime DEFAULT NULL,
  `endTimeActual` datetime DEFAULT NULL,
  `energyConsumed` float DEFAULT NULL,
  `totalCost` decimal(10,2) DEFAULT NULL,
  `status` enum('CHARGING','COMPLETED','FAILED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `session`
--

INSERT INTO `session` (`sessionId`, `bookId`, `userId`, `vehicleId`, `startTimeActual`, `endTimeActual`, `energyConsumed`, `totalCost`, `status`) VALUES
(1, 4, 'u690001', 1, '2026-04-21 01:24:55', '2026-04-21 03:24:55', 18.27, 100.00, 'CHARGING'),
(2, 4, 'u690001', 1, '2026-04-21 01:25:19', '2026-04-21 03:25:19', 28.15, 100.00, 'CHARGING'),
(7, 4, 'u690001', 1, '2026-04-21 01:33:27', '2026-04-21 03:33:27', 19.04, 100.00, 'COMPLETED'),
(8, 4, 'u690001', 1, '2026-04-21 11:20:10', '2026-04-21 13:20:10', 11.33, 100.00, 'CHARGING');

-- --------------------------------------------------------

--
-- Table structure for table `stations`
--

CREATE TABLE `stations` (
  `stationId` int NOT NULL,
  `stationName` varchar(150) DEFAULT NULL,
  `stationAddress` text,
  `latitude` decimal(10,4) DEFAULT NULL,
  `longitude` decimal(10,4) DEFAULT NULL,
  `openTime` time DEFAULT NULL,
  `closeTime` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `stations`
--

INSERT INTO `stations` (`stationId`, `stationName`, `stationAddress`, `latitude`, `longitude`, `openTime`, `closeTime`) VALUES
(2, 'สถานีชาร์จ ReverSharger', 'VJQ3+7PQ ซอย สายหยุด แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพมหานคร 10220', 13.8882, 100.6044, '00:00:00', '00:00:00'),
(5, 'สถานีชาร์จ ReverSharger', 'VJQ3+7PQ ซอย สายหยุด แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพมหานคร 10220', 13.8982, 100.6144, '00:00:00', '00:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

CREATE TABLE `transactions` (
  `transactionId` varchar(20) NOT NULL,
  `sessionId` int DEFAULT NULL,
  `userId` varchar(10) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `paymentMethod` varchar(50) DEFAULT NULL,
  `status` enum('PENDING','SUCCESS','FAILED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `transactionDate` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `transactions`
--

INSERT INTO `transactions` (`transactionId`, `sessionId`, `userId`, `amount`, `paymentMethod`, `status`, `transactionDate`) VALUES
('TXN-0000001', 7, 'u690001', 100.00, 'QR', 'SUCCESS', '2026-04-21 01:38:16');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `userId` varchar(10) NOT NULL,
  `firstName` varchar(100) DEFAULT NULL,
  `lastName` varchar(100) DEFAULT NULL,
  `userEmail` varchar(150) DEFAULT NULL,
  `userPhoneNO` varchar(20) DEFAULT NULL,
  `userPassword` text,
  `role` varchar(20) DEFAULT 'user',
  `status` varchar(20) DEFAULT NULL,
  `registerDate` datetime DEFAULT NULL,
  `updateDate` datetime DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`userId`, `firstName`, `lastName`, `userEmail`, `userPhoneNO`, `userPassword`, `role`, `status`, `registerDate`, `updateDate`, `isActive`) VALUES
('u690000', 'admin', 'only', 'admin@admin.com', '0000000000', '$2a$10$fs55frjqjkHndO5J6wrZcesdgAbowIrrHzzh3Pub7m3WxgIv5lBi.', 'admin', 'active', '2026-04-21 04:39:45', '2026-04-21 04:39:45', 0),
('u690001', 'Amy', 'Klinsong', 'amy.klinsong@gmail.com', '0845632179', '$2a$10$4dUPSPw13VHChb8UdkSvaeRnnlPEVQOZb6c.GL8LNj4sOMY/X8tre', 'user', 'active', '2026-04-20 20:18:04', '2026-04-20 20:18:04', 0),
('u690003', 'sa', 'sa', 'sa@gmail.com', '1111111111', '$2a$10$BxssQSzgdWluHLYDoh82KeNsstNOTuXOEVjcjd0OvgSbhf2BInuua', 'user', 'active', '2026-04-21 09:39:38', '2026-04-21 09:39:38', 0);

-- --------------------------------------------------------

--
-- Table structure for table `vehicles`
--

CREATE TABLE `vehicles` (
  `vehicleId` int NOT NULL,
  `userId` varchar(10) DEFAULT NULL,
  `licensePlate` varchar(20) DEFAULT NULL,
  `province` varchar(30) NOT NULL,
  `model` varchar(100) DEFAULT NULL,
  `chargerType` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `vehicles`
--

INSERT INTO `vehicles` (`vehicleId`, `userId`, `licensePlate`, `province`, `model`, `chargerType`) VALUES
(3, 'u690001', 'กด1234', 'กรุงเทพมหานคร', 'รถ001', 'หัวชาต001'),
(4, 'u690003', 'กด 1234', 'กรุงเทพมหานคร', 'รถ005', 'หัวชาต002'),
(5, 'u690001', 'กด 12', 'กรุงเทพมหานคร', 'รถ002', 'หัวชาต002');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `booking`
--
ALTER TABLE `booking`
  ADD PRIMARY KEY (`bookId`),
  ADD KEY `userId` (`userId`),
  ADD KEY `pointId` (`pointId`);

--
-- Indexes for table `points`
--
ALTER TABLE `points`
  ADD PRIMARY KEY (`pointId`),
  ADD KEY `stationId` (`stationId`);

--
-- Indexes for table `session`
--
ALTER TABLE `session`
  ADD PRIMARY KEY (`sessionId`),
  ADD KEY `bookId` (`bookId`);

--
-- Indexes for table `stations`
--
ALTER TABLE `stations`
  ADD PRIMARY KEY (`stationId`);

--
-- Indexes for table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`transactionId`),
  ADD KEY `sessionId` (`sessionId`),
  ADD KEY `userId` (`userId`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`userId`),
  ADD UNIQUE KEY `userEmail` (`userEmail`);

--
-- Indexes for table `vehicles`
--
ALTER TABLE `vehicles`
  ADD PRIMARY KEY (`vehicleId`),
  ADD UNIQUE KEY `licensePlate` (`licensePlate`),
  ADD KEY `userId` (`userId`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `booking`
--
ALTER TABLE `booking`
  MODIFY `bookId` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `points`
--
ALTER TABLE `points`
  MODIFY `pointId` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `session`
--
ALTER TABLE `session`
  MODIFY `sessionId` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `stations`
--
ALTER TABLE `stations`
  MODIFY `stationId` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `vehicles`
--
ALTER TABLE `vehicles`
  MODIFY `vehicleId` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `booking`
--
ALTER TABLE `booking`
  ADD CONSTRAINT `booking_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`),
  ADD CONSTRAINT `booking_ibfk_2` FOREIGN KEY (`pointId`) REFERENCES `points` (`pointId`);

--
-- Constraints for table `points`
--
ALTER TABLE `points`
  ADD CONSTRAINT `points_ibfk_1` FOREIGN KEY (`stationId`) REFERENCES `stations` (`stationId`);

--
-- Constraints for table `session`
--
ALTER TABLE `session`
  ADD CONSTRAINT `session_ibfk_1` FOREIGN KEY (`bookId`) REFERENCES `booking` (`bookId`);

--
-- Constraints for table `transactions`
--
ALTER TABLE `transactions`
  ADD CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`sessionId`) REFERENCES `session` (`sessionId`),
  ADD CONSTRAINT `transactions_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`);

--
-- Constraints for table `vehicles`
--
ALTER TABLE `vehicles`
  ADD CONSTRAINT `vehicles_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
