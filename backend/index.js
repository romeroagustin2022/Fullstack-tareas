// backend/index.js
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const PORT = 5000;

// Middlewares (para que React pueda hablar con el back)
app.use(cors());
app.use(express.json());

// 1. CONEXIÓN A MYSQL
// Si tu contraseña de MySQL no está vacía, cámbiala en "password"
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',        // <--- Si XAMPP usa contraseña, ponla aquí
    database: 'tareas_db',
    waitForConnections: true,
});

// 2. RUTAS (LOS ENDPOINTS)

// Ruta GET: Traer todas las tareas
app.get('/api/tareas', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tareas ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta POST: Crear una tarea nueva
app.post('/api/tareas', async (req, res) => {
    const { titulo } = req.body;
    if (!titulo) {
        return res.status(400).json({ error: 'El título es obligatorio' });
    }
    try {
        const [result] = await pool.query('INSERT INTO tareas (titulo) VALUES (?)', [titulo]);
        // Devolvemos la tarea recién creada (con su ID)
        res.status(201).json({ id: result.insertId, titulo, completada: false });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta PUT: Marcar tarea como completada/no completada
app.put('/api/tareas/:id', async (req, res) => {
    const { id } = req.params;
    const { completada } = req.body; // Esperamos true o false
    try {
        await pool.query('UPDATE tareas SET completada = ? WHERE id = ?', [completada, id]);
        res.json({ message: 'Tarea actualizada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta DELETE: Borrar una tarea
app.delete('/api/tareas/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM tareas WHERE id = ?', [id]);
        res.json({ message: 'Tarea eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. ENCENDER EL SERVIDOR
app.listen(PORT, () => {
    console.log(`🔥 Servidor backend corriendo en http://localhost:${PORT}`);
});