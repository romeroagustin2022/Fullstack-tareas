// frontend/src/App.jsx
import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

// Cambia esta URL si tu backend está en otro puerto
const API_URL = 'http://localhost:5000/api/tareas';

function App() {
  const [tareas, setTareas] = useState([]);
  const [nuevaTarea, setNuevaTarea] = useState('');

  // --- 1. Cargar tareas al iniciar (GET) ---
  const cargarTareas = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setTareas(data);
    } catch (error) {
      console.error('Error al cargar:', error);
    }
  };

  useEffect(() => {
    cargarTareas();
  }, []);

  // --- 2. Agregar tarea (POST) ---
  const agregarTarea = async () => {
    if (nuevaTarea.trim() === '') return;
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: nuevaTarea }),
      });
      if (res.ok) {
        setNuevaTarea(''); // Limpiar input
        cargarTareas();    // Recargar la lista
      }
    } catch (error) {
      console.error('Error al agregar:', error);
    }
  };

  // --- 3. Completar/Descompletar (PUT) ---
  const toggleCompletada = async (id, estadoActual) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completada: !estadoActual }),
      });
      cargarTareas();
    } catch (error) {
      console.error('Error al actualizar:', error);
    }
  };

  // --- 4. Eliminar tarea (DELETE) ---
  const eliminarTarea = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      cargarTareas();
    } catch (error) {
      console.error('Error al eliminar:', error);
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">📋 Gestor de Tareas (Full Stack)</h1>

      {/* Input y Botón Agregar */}
      <div className="input-group mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Escribe una nueva tarea..."
          value={nuevaTarea}
          onChange={(e) => setNuevaTarea(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && agregarTarea()}
        />
        <button className="btn btn-primary" onClick={agregarTarea}>
          Agregar
        </button>
      </div>

      {/* Lista de tareas */}
      <ul className="list-group">
        {tareas.map((tarea) => (
          <li
            key={tarea.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                checked={tarea.completada}
                onChange={() => toggleCompletada(tarea.id, tarea.completada)}
                id={`check-${tarea.id}`}
              />
              <label
                className={`form-check-label ${tarea.completada ? 'text-decoration-line-through text-muted' : ''}`}
                htmlFor={`check-${tarea.id}`}
              >
                {tarea.titulo}
              </label>
            </div>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => eliminarTarea(tarea.id)}
            >
              🗑️
            </button>
          </li>
        ))}
        {tareas.length === 0 && <p className="text-muted">No hay tareas. ¡Agrega una!</p>}
      </ul>
    </div>
  );
}

export default App;