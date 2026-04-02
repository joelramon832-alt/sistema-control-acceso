// Cargar variables de entorno (opcional)
try {
  require('dotenv').config();
} catch (e) {
  // dotenv es opcional
}
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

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

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend OK', timestamp: new Date() });
});

// Login - Validar credenciales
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

// Obtener historial de acceso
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

// Registrar entrada de usuario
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

// Registrar salida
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

// Obtener usuarios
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

// Crear usuario (solo admin)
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

// Actualizar usuario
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

// Eliminar usuario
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

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Backend corriendo en puerto ${PORT}`);
});
