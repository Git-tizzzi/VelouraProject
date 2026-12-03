ALTER TABLE `usuarios`
  ADD COLUMN IF NOT EXISTS `dni` varchar(15) DEFAULT '' AFTER `rol`,
  ADD COLUMN IF NOT EXISTS `telefono` varchar(30) DEFAULT '' AFTER `dni`,
  ADD COLUMN IF NOT EXISTS `direccion` varchar(150) DEFAULT '' AFTER `telefono`;

INSERT INTO `usuarios` (`nombre`, `mail`, `password_hash`, `rol`, `dni`, `telefono`, `direccion`) VALUES
('admin', 'admin@veloura.com', '$2b$10$8s8PKyOTOfVjRY7NSmyBn.14HYq7ObJfnDRvzDHmXCCq8dOAWqewO', 'admin', '', '', ''),
('vendedor', 'vendedor@veloura.com', '$2b$10$8s8PKyOTOfVjRY7NSmyBn.14HYq7ObJfnDRvzDHmXCCq8dOAWqewO', 'vendedor', '', '', '')
ON DUPLICATE KEY UPDATE `password_hash` = VALUES(`password_hash`), `rol` = VALUES(`rol`);
