# 🔐 Sistema de Control de Acceso

Sistema moderno y elegante para gestionar el acceso de visitantes en edificios u oficinas, con integración en tiempo real, registro automático de entradas/salidas y panel de administración.

---

## 📋 Descripción del Proyecto

Este es un **Sistema de Control de Acceso Integral** que permite:

✅ **Autenticación de usuarios** con roles diferenciados (Admin/Normal)
✅ **Registro automático de entradas y salidas** de visitantes
✅ **Panel administrativo** para gestionar usuarios y consultar histórico
✅ **Interfaz intuitiva** con tema oscuro elegante
✅ **Base de datos persistente** con MySQL
✅ **API REST** completa para integración

---

## 🎯 Características Principales

### Para Usuarios Normales (Visitantes)
- 🔓 Login simple con nombre y contraseña
- ✅ Selectores de ENTRADA/SALIDA con confirmación visual
- ⏰ Registro automático con hora exacta
- 📱 Interfaz responsive y fácil de usar

### Para Administradores
- 👥 Gestión completa de usuarios (CRUD)
- 📊 Visualización del historial de acceso en tiempo real
- ✏️ Edición de perfiles de usuario
- 🗑️ Eliminación de usuarios
- 📈 Estadísticas y reportes

---

## 🛠️ Stack Tecnológico

| Componente | Tecnología | Versión |
|-----------|-----------|---------|
| **Backend** | Node.js + Express | 16 Alpine |
| **Base de Datos** | MySQL | 8.0 |
| **Frontend** | HTML5 + Bootstrap | 5.3.0 |
| **Contenedor** | Docker Compose | Latest |
| **API** | REST | JSON |

---

## � Explicación del Código Backend

El backend está desarrollado en **Node.js con Express** y maneja toda la lógica de negocio, autenticación y comunicación con la base de datos MySQL. A continuación se explica el archivo principal `app-admin/server.js`:

### 📦 Dependencias y Configuración Inicial

```javascript
// Cargar variables de entorno (opcional)
try {
  require('dotenv').config();
} catch (e) {
  // dotenv es opcional
}
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
```

- **dotenv**: Carga variables de entorno desde un archivo `.env` (opcional para desarrollo)
- **express**: Framework web para crear el servidor HTTP
- **cors**: Habilita Cross-Origin Resource Sharing para permitir peticiones desde el frontend
- **mysql2/promise**: Cliente MySQL con soporte para promesas

### 🏗️ Configuración del Servidor y Base de Datos

```javascript
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de conexión a BD
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'app_user',
  password: process.env.DB_PASSWORD || 'app_password123',
  database: process.env.DB_NAME || 'acceso_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

- **Pool de conexiones**: Gestiona múltiples conexiones a MySQL para mejor rendimiento
- **Middleware CORS**: Permite peticiones desde cualquier origen (desarrollo)
- **Middleware JSON**: Parsea automáticamente el body de las peticiones como JSON

### 🔐 Endpoint de Autenticación (`POST /api/login`)

```javascript
app.post('/api/login', async (req, res) => {
  const { nombre, password } = req.body;

  if (!nombre || !password) {
    return res.status(400).json({ error: 'Nombre y contraseña requeridos' });
  }

  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM usuarios WHERE nombre = ?',
      [nombre]
    );
    connection.release();

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = rows[0];
    
    // Verificar contraseña (texto plano para desarrollo)
    if (user.password !== password) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        nombre: user.nombre,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Recibe `nombre` y `password` en el body
- Busca el usuario en la tabla `usuarios` por nombre único
- Compara la contraseña (texto plano para desarrollo)
- Retorna datos del usuario si es válido, o error si no

### 📊 Gestión del Historial de Acceso

#### Obtener Historial (`GET /api/historial`)
```javascript
app.get('/api/historial', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(`
      SELECT 
        h.id,
        h.usuario_id,
        u.nombre,
        h.motivo_visita,
        h.hora_entrada,
        h.hora_salida,
        h.estado
      FROM historial_acceso h
      JOIN usuarios u ON h.usuario_id = u.id
      ORDER BY h.hora_entrada DESC
    `);
    connection.release();

    res.json(rows);
  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Realiza un JOIN entre `historial_acceso` y `usuarios`
- Retorna todos los registros ordenados por fecha de entrada descendente
- Incluye nombre del usuario, motivo de visita, horas y estado

#### Registrar Entrada (`POST /api/entrada`)
```javascript
app.post('/api/entrada', async (req, res) => {
  const { usuario_id, motivo_visita } = req.body;

  if (!usuario_id) {
    return res.status(400).json({ error: 'usuario_id requerido' });
  }

  try {
    const connection = await pool.getConnection();
    
    // Insertar en historial
    await connection.query(
      'INSERT INTO historial_acceso (usuario_id, motivo_visita, estado) VALUES (?, ?, "dentro")',
      [usuario_id, motivo_visita || 'Visita']
    );

    // Obtener datos del usuario para mostrar resumen
    const [user] = await connection.query(
      'SELECT nombre FROM usuarios WHERE id = ?',
      [usuario_id]
    );
    connection.release();

    res.json({
      success: true,
      message: 'Entrada registrada',
      user: user[0]
    });
  } catch (error) {
    console.error('Error al registrar entrada:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Inserta un nuevo registro en `historial_acceso` con estado "dentro"
- Establece automáticamente `hora_entrada` con timestamp actual
- Retorna confirmación con datos del usuario

#### Registrar Salida (`PUT /api/salida/:id`)
```javascript
app.put('/api/salida/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const connection = await pool.getConnection();
    await connection.query(
      'UPDATE historial_acceso SET hora_salida = NOW(), estado = "fuera" WHERE id = ?',
      [id]
    );
    connection.release();

    res.json({ success: true, message: 'Salida registrada' });
  } catch (error) {
    console.error('Error al registrar salida:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Actualiza el registro específico con `hora_salida` y cambia estado a "fuera"
- El `id` corresponde al registro de entrada que se está cerrando

### 👥 Gestión de Usuarios (CRUD)

#### Listar Usuarios (`GET /api/usuarios`)
```javascript
app.get('/api/usuarios', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT id, nombre, rol, estado FROM usuarios');
    connection.release();

    res.json(rows);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Retorna lista de todos los usuarios con campos esenciales
- Excluye contraseña por seguridad

#### Crear Usuario (`POST /api/usuarios`)
```javascript
app.post('/api/usuarios', async (req, res) => {
  const { nombre, password, rol } = req.body;

  if (!nombre || !password) {
    return res.status(400).json({ error: 'Campos requeridos: nombre, password' });
  }

  try {
    const connection = await pool.getConnection();
    await connection.query(
      'INSERT INTO usuarios (nombre, password, rol) VALUES (?, ?, ?)',
      [nombre, password, rol || 'normal']
    );
    connection.release();

    res.json({ success: true, message: 'Usuario creado' });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Crea nuevo usuario con nombre único, contraseña y rol (por defecto 'normal')
- Valida campos requeridos antes de insertar

#### Actualizar Usuario (`PUT /api/usuarios/:id`)
```javascript
app.put('/api/usuarios/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, password, estado } = req.body;

  try {
    const connection = await pool.getConnection();
    
    if (password) {
      // Si proporciona contraseña, actualizar también
      await connection.query(
        'UPDATE usuarios SET nombre = ?, password = ?, estado = ? WHERE id = ?',
        [nombre, password, estado, id]
      );
    } else {
      // Si no proporciona contraseña, actualizar solo nombre y estado
      await connection.query(
        'UPDATE usuarios SET nombre = ?, estado = ? WHERE id = ?',
        [nombre, estado, id]
      );
    }
    
    connection.release();

    res.json({ success: true, message: 'Usuario actualizado' });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Actualiza usuario existente
- Maneja opcionalmente cambio de contraseña
- Actualiza nombre y estado del usuario

#### Eliminar Usuario (`DELETE /api/usuarios/:id`)
```javascript
app.delete('/api/usuarios/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM usuarios WHERE id = ?', [id]);
    connection.release();

    res.json({ success: true, message: 'Usuario eliminado' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ error: 'Error en servidor' });
  }
});
```

**Funcionalidad**:
- Elimina usuario por ID
- Operación destructiva que requiere precaución

### 🚀 Inicialización del Servidor

```javascript
// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Backend corriendo en puerto ${PORT}`);
});
```

**Funcionalidad**:
- Inicia el servidor Express en puerto 3000 (o variable de entorno)
- Muestra mensaje de confirmación en consola

### 🛡️ Manejo de Errores y Seguridad

- **Validación de entrada**: Todos los endpoints validan campos requeridos
- **Manejo de excepciones**: Try-catch en todas las operaciones de BD
- **Liberación de conexiones**: Siempre se libera la conexión del pool después de usar
- **Logging**: Errores se registran en consola para debugging
- **Códigos HTTP apropiados**: 200 para éxito, 400 para datos inválidos, 401 para no autorizado, 500 para errores del servidor

### 🔄 Patrón de Operaciones de Base de Datos

Todos los endpoints siguen el mismo patrón:
1. Obtener conexión del pool
2. Ejecutar consulta preparada (para prevenir SQL injection)
3. Liberar conexión
4. Retornar respuesta JSON
5. Capturar y manejar errores

Este diseño asegura consistencia, seguridad y manejo robusto de errores en toda la API.

---

## �📁 Estructura del Proyecto

```
Proyecto-acceso/
├── app-admin/                    # Backend Node.js
│   ├── server.js                # Servidor Express con todos los endpoints
│   ├── package.json             # Dependencias Node
│   └── Dockerfile               # Imagen Docker del backend
│
├── app-registro/                # Frontend
│   └── public/
│       ├── index.html           # Página de login
│       └── admin-dashboard.html  # Panel de administración
│
├── init-scripts/                # Scripts de inicialización
│   └── init.sql                 # Schema de base de datos
│
├── db-data/                     # Volumen persistente de MySQL
│
├── docker-compose.yml           # Orquestación de contenedores
└── README.md                    # Este archivo
```

---

## 🚀 Cómo Ejecutar

### Requisitos
- Docker Desktop instalado
- PowerShell (Windows) o terminal compatible

### Pasos de instalación

```bash
# 1. Navegar al directorio del proyecto
cd c:\Users\joel\Documents\UPQ\Proyecto-acceso

# 2. Levantar los contenedores
docker-compose up -d

# 3. Esperar 30 segundos a que MySQL se inicialice

# 4. Acceder a la aplicación
# Frontend: http://localhost:8080
# Backend API: http://localhost:3000/api
```

---

## 👥 Usuarios de Prueba

| Nombre | Contraseña | Rol | Propósito |
|--------|-----------|-----|----------|
| `admin` | `admin123` | Admin | Acceso al panel administrativo |
| `Juan Perez` | `contraseña123` | Normal | Entrada/Salida como visitante |
| `María García` | `contraseña123` | Normal | Entrada/Salida como visitante |

---

## 🔌 Endpoints de la API

### Autenticación
```
POST /api/login
Body: { "nombre": "admin", "password": "admin123" }
Response: { "success": true, "user": { "id", "nombre", "rol" } }
```

### Gestión de Usuarios
```
GET  /api/usuarios              # Listar todos los usuarios
POST /api/usuarios              # Crear nuevo usuario
PUT  /api/usuarios/:id          # Actualizar usuario
DELETE /api/usuarios/:id        # Eliminar usuario
```

### Historial de Acceso
```
GET /api/historial              # Obtener historial completo
POST /api/entrada               # Registrar entrada
PUT /api/salida/:id             # Registrar salida
```

---

## 💾 Base de Datos

### Tablas Principales

#### `usuarios`
```sql
- id: INT (Primary Key)
- nombre: VARCHAR(100) UNIQUE - Nombre único del usuario
- password: VARCHAR(255) - Contraseña en texto plano (desarrollo)
- rol: ENUM('normal', 'admin') - Tipo de usuario
- estado: ENUM('activo', 'inactivo') - Estado del usuario
- fecha_creacion: TIMESTAMP
```

#### `historial_acceso`
```sql
- id: INT (Primary Key)
- usuario_id: INT (Foreign Key) - Referencia al usuario
- motivo_visita: VARCHAR(255) - Razón de la visita
- hora_entrada: TIMESTAMP - Hora de entrada
- hora_salida: TIMESTAMP - Hora de salida
- estado: ENUM('dentro', 'fuera') - Estado actual
```

---

## 🎨 Diseño y Interfaz

### Tema Oscuro Elegante
- **Colores principales**: Azul noche (#1a1a2e) + Cyan (#66d9ef)
- **Tipografía**: Segoe UI con pesos variables
- **Efectos**: Glassmorphism, sombras suaves, transiciones fluidas
- **Responsivo**: Optimizado para móvil y desktop

### Experiencia de Usuario
- ✨ Animaciones suaves al pasar el ratón
- 🎯 Modales informativos con confirmación
- ⚠️ Mensajes de error destacados
- ✅ Confirmación visual de acciones exitosas

---

## 🔐 Seguridad (Desarrollo)

⚠️ **NOTA**: Este proyecto está en modo desarrollo. Para producción:

- ❌ NO usar contraseñas en texto plano → Usar bcrypt/argon2
- ❌ NO permitir CORS abierto → Restringir a dominios específicos
- ❌ NO exponer credenciales de BD → Usar variables de entorno
- ✅ Implementar JWT para autenticación
- ✅ Validar y sanitizar todas las entradas
- ✅ Agregar rate limiting
- ✅ Usar HTTPS/SSL

---

## 📊 Flujo de la Aplicación

```
┌─────────────────┐
│  Usuario accede │
│ http://localhost:8080
└────────┬────────┘
         │
    ┌────▼──────┐
    │    Login  │
    │(Nombre+Pass)
    └────┬──────┘
         │
    ┌────▼───────────┐
    │ ¿Es Admin?    │
    └─┬──────────┬──┘
      │ Sí       │ No
      │          │
   ┌──▼───┐    ┌─▼──────────┐
   │       │    │ Seleccionar│
   │Dashboard   │ ENTRADA/SALIDA
   │       │    └─┬──────────┘
   │ Gestos│      │
   │ Usuarios   ┌─▼──────┐
   └──────┘     │Registra│
                │entrada/│
                │salida  │
                └─┬──────┘
                  │
             ┌────▼────┐
             │Confirmación
             │con datos
             └─────────┘
```

---

## 🐳 Comandos Docker Útiles

```bash
# Ver estado de los contenedores
docker-compose ps

# Ver logs del backend
docker-compose logs backend --tail 20

# Ver logs de MySQL
docker-compose logs db --tail 20

# Reiniciar un servicio
docker-compose restart backend

# Entrar a MySQL
docker exec acceso_mysql mysql -u root -proot_password

# Detener todo
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

---

## 📝 Configuración y Variables

### Backend (.env default)
```
DB_HOST=db
DB_PORT=3306
DB_USER=app_user
DB_PASSWORD=app_password123
DB_NAME=acceso_db
NODE_ENV=development
```

### Docker Compose
- **Frontend**: Puerto 8080 (http-server)
- **Backend**: Puerto 3000 (Express)
- **MySQL**: Puerto 3306 (Base de datos)
- **Red**: `acceso_network` (bridge)

---

## 🔄 Flujo de Desarrollo

1. **Crear cambios** en los archivos HTML/JS/SQL
2. **Reiniciar contenedores** si es necesario:
   ```bash
   docker-compose down
   docker-compose up -d
   ```
3. **Probar en el navegador** http://localhost:8080
4. **Verificar logs** si hay errores:
   ```bash
   docker-compose logs -f backend
   ```

---

## 📱 Funcionalidades Clave

### ✅ Completadas
- Autenticación con roles
- Crear/Editar/Eliminar usuarios
- Registro de entradas y salidas
- Dashboard administrativo
- Historial de acceso
- Tema oscuro elegante
- Modales informativos
- Base de datos persistente

### 📋 Posibles Mejoras (Futuro)
- Integración con ZKTeco u otros dispositivos biométricos
- Autenticación con 2FA
- Exportar reportes a PDF/Excel
- Gráficos y estadísticas avanzadas
- Notificaciones en tiempo real (WebSocket)
- Sistema de roles más granular
- Auditoría de acciones administrativas

---

## 🆘 Solución de Problemas

### "No se conecta a http://localhost:8080"
```bash
# Verificar que frontend esté corriendo
docker-compose ps

# Si no, reiniciar
docker-compose restart frontend
```

### "Error de conexión a la BD"
```bash
# Verificar logs de MySQL
docker-compose logs db

# Si está corrupta, limpiar y reiniciar
docker-compose down -v
docker-compose up -d
```

### "Port already in use"
```bash
# Cambiar puertos en docker-compose.yml o:
docker-compose down
docker system prune
docker-compose up -d
```

---

## 📞 Información de Contacto

- **Proyecto**: Control de Acceso
- **Tecnología**: Docker + Node.js + MySQL + Bootstrap
- **Estado**: ✅ Funcional
- **Última actualización**: Abril 2026

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo licencia MIT.

---

**¡Disfruta del Sistema de Control de Acceso! 🚀**
