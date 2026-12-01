-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 18, 2026 at 10:45 PM
-- Server version: 10.11.16-MariaDB
-- PHP Version: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ah-werehouse`
--

-- --------------------------------------------------------

--
-- Table structure for table `exit_zones`
--

CREATE TABLE `exit_zones` (
  `id` int(11) NOT NULL,
  `zone_name` varchar(100) NOT NULL,
  `nfc_tag_uid` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `exit_zones`
--

INSERT INTO `exit_zones` (`id`, `zone_name`, `nfc_tag_uid`) VALUES
(1, 'Zone Sortie A - Usine Nord', 'TAG_ZONE_A'),
(2, 'Zone Sortie B - Usine Sud', 'TAG_ZONE_B');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `factory_name` varchar(100) NOT NULL,
  `worker_id` int(11) DEFAULT NULL,
  `status` tinyint(4) DEFAULT 0,
  `led_color` varchar(20) NOT NULL,
  `zone_sortie_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `assigned_at` datetime DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `picked` tinyint(1) DEFAULT 0,
  `picked_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `led_index` int(11) NOT NULL,
  `stock_physique` int(11) NOT NULL,
  `stock_disponible` int(11) NOT NULL,
  `min_threshold` int(11) DEFAULT 5
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `led_index`, `stock_physique`, `stock_disponible`, `min_threshold`) VALUES
(1, 'Capteur Temperature', 0, 20, 20, 5),
(2, 'Module Relais 5V', 1, 15, 15, 5),
(3, 'Moteur Servo SG90', 2, 30, 30, 5),
(4, 'Decor Plastic', 3, 20, 20, 5),
(5, 'Digital 10x38 DC', 4, 20, 20, 5),
(6, 'Green LED', 5, 20, 20, 5),
(7, 'Industry 4.0 3D Printed', 6, 20, 20, 5),
(8, 'Led', 7, 20, 20, 5),
(9, 'Plastic 1', 8, 20, 20, 5),
(10, 'Plastic 2', 9, 20, 20, 5),
(11, 'Plastic 3', 10, 20, 20, 5),
(12, 'Red Button', 11, 20, 20, 5),
(13, 'RT 18-38X', 12, 20, 20, 5),
(14, 'SFR', 13, 20, 20, 5),
(15, 'Small 3D Printed Item', 14, 20, 20, 5),
(16, 'Tick Time Button', 15, 20, 20, 5);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(100) NOT NULL,
  `role` enum('admin','chef','worker') NOT NULL,
  `nfc_card_uid` varchar(50) DEFAULT NULL,
  `is_present` tinyint(1) DEFAULT 0,
  `last_check_in` datetime DEFAULT NULL,
  `last_check_out` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `nfc_card_uid`, `is_present`, `last_check_in`, `last_check_out`) VALUES
(1, 'Admin AH', 'admin@ah.tn', '1234', 'admin', NULL, 1, NULL, NULL),
(2, 'Chef Magasin', 'chef@ah.tn', '1234', 'chef', NULL, 1, NULL, NULL),
(3, 'Worker Ahmed', 'worker1@ah.tn', '1234', 'worker', 'A1:B2:C3:D4', 0, NULL, NULL),
(4, 'Worker Sami', 'worker2@ah.tn', '1234', 'worker', 'E5:F6:07:18', 0, NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `exit_zones`
--
ALTER TABLE `exit_zones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nfc_tag_uid` (`nfc_tag_uid`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `worker_id` (`worker_id`),
  ADD KEY `zone_sortie_id` (`zone_sortie_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `nfc_card_uid` (`nfc_card_uid`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `exit_zones`
--
ALTER TABLE `exit_zones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`worker_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`zone_sortie_id`) REFERENCES `exit_zones` (`id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
