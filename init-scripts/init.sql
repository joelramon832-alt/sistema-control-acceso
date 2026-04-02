CREATE DATABASE IF NOT EXISTS acceso_db;
USE acceso_db;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('normal', 'admin') DEFAULT 'normal',
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS historial_acceso (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    motivo_visita VARCHAR(255),
    hora_entrada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    hora_salida TIMESTAMP NULL,
    estado ENUM('dentro', 'fuera') DEFAULT 'dentro',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

INSERT INTO usuarios (nombre, password, rol) VALUES 
('admin', 'admin123', 'admin'),
('Juan Perez', 'contraseña123', 'normal'),
('María García', 'contraseña123', 'normal');

INSERT INTO historial_acceso (usuario_id, motivo_visita, estado) VALUES 
(2, 'Reunion con gerente', 'dentro'),
(3, 'Entrega de documentos', 'dentro');

CREATE USER IF NOT EXISTS 'app_user'@'%' IDENTIFIED BY 'app_password123';
GRANT ALL PRIVILEGES ON acceso_db.* TO 'app_user'@'%';
FLUSH PRIVILEGES;
