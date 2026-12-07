import { useState, useEffect } from 'react';
import './App.css';

const INITIAL_TASKS = [
  {
    id: 1,
    nombre: 'Entregar proyecto móvil',
    descripcion: 'Subir repositorio a GitHub, generar PDF con wireframes y desplegar demo web móvil.',
    tipo: 'trabajo',
    completada: false,
  },
  {
    id: 2,
    nombre: 'Comprar despensa semanal',
    descripcion: 'Frutas, verduras, café y artículos de limpieza.',
    tipo: 'casa',
    completada: false,
  },
];

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('todo_mobile_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [activeTab, setActiveTab] = useState('inicio'); // 'inicio' | 'lista' | 'agregar'
  const [selectedTask, setSelectedTask] = useState(null);
  const [filterTipo, setFilterTipo] = useState('todos');

  // Formulario
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState('trabajo');

  useEffect(() => {
    localStorage.setItem('todo_mobile_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const pendientes = tasks.filter((t) => !t.completada);
  const completadas = tasks.filter((t) => t.completada);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !descripcion.trim()) return;

    const nueva = {
      id: Date.now(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      tipo,
      completada: false,
    };

    setTasks([nueva, ...tasks]);
    setNombre('');
    setDescripcion('');
    setTipo('trabajo');
    setActiveTab('lista');
  };

  const toggleComplete = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completada: !t.completada } : t)));
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask({ ...selectedTask, completada: !selectedTask.completada });
    }
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask(null);
    }
  };

  const filteredPendientes = pendientes.filter((t) =>
    filterTipo === 'todos' ? true : t.tipo === filterTipo
  );

  return (
    <div className="mobile-shell">
      <header className="app-header">
        <h1>Mis Tareas</h1>
        <span className="badge-web">Web Móvil</span>
      </header>

      <main className="app-content">
        {/* VISTA DE DETALLE */}
        {selectedTask ? (
          <section className="card detail-view">
            <button className="btn-back" onClick={() => setSelectedTask(null)}>
              ← Volver a la lista
            </button>
            <div className="detail-meta">
              <span className={`tag tag-${selectedTask.tipo}`}>{selectedTask.tipo}</span>
              <span className={`status ${selectedTask.completada ? 'done' : 'pending'}`}>
                {selectedTask.completada ? 'Completada' : 'Pendiente'}
              </span>
            </div>
            <h2>{selectedTask.nombre}</h2>
            <p className="detail-desc">{selectedTask.descripcion}</p>

            <div className="detail-actions">
              <button
                className="btn-primary"
                onClick={() => toggleComplete(selectedTask.id)}
              >
                {selectedTask.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
              </button>
              <button
                className="btn-danger"
                onClick={() => deleteTask(selectedTask.id)}
              >
                Eliminar tarea
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* 1. PANTALLA DE INICIO */}
            {activeTab === 'inicio' && (
              <section className="home-view">
                <div className="summary-grid">
                  <div className="stat-card pending-card">
                    <span className="stat-num">{pendientes.length}</span>
                    <span className="stat-label">Pendientes</span>
                  </div>
                  <div className="stat-card done-card">
                    <span className="stat-num">{completadas.length}</span>
                    <span className="stat-label">Completadas</span>
                  </div>
                </div>

                <div className="card">
                  <h3>Resumen por categoría (Pendientes)</h3>
                  <ul className="category-list">
                    <li>
                      <span>Trabajo</span>
                      <strong>{pendientes.filter((t) => t.tipo === 'trabajo').length}</strong>
                    </li>
                    <li>
                      <span>Casa</span>
                      <strong>{pendientes.filter((t) => t.tipo === 'casa').length}</strong>
                    </li>
                    <li>
                      <span>Negocios</span>
                      <strong>{pendientes.filter((t) => t.tipo === 'negocios').length}</strong>
                    </li>
                  </ul>
                </div>

                <button className="btn-primary full-width" onClick={() => setActiveTab('agregar')}>
                  + Agregar nueva tarea
                </button>
              </section>
            )}

            {/* 2. AGREGAR TAREAS */}
            {activeTab === 'agregar' && (
              <section className="card">
                <h2>Nueva Tarea</h2>
                <form onSubmit={handleAddTask} className="task-form">
                  <label>
                    Nombre de la tarea
                    <input
                      type="text"
                      placeholder="Ej. Revisar presupuesto mensual"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Descripción
                    <textarea
                      rows="3"
                      placeholder="Detalles o pasos de la tarea..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Tipo de tarea
                    <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                      <option value="trabajo">Trabajo</option>
                      <option value="casa">Casa</option>
                      <option value="negocios">Negocios</option>
                    </select>
                  </label>

                  <button type="submit" className="btn-primary full-width">
                    Guardar Tarea
                  </button>
                </form>
              </section>
            )}

            {/* 3. LISTA DE TAREAS */}
            {activeTab === 'lista' && (
              <section className="list-view">
                <div className="filter-bar">
                  {['todos', 'trabajo', 'casa', 'negocios'].map((cat) => (
                    <button
                      key={cat}
                      className={`pill ${filterTipo === cat ? 'active' : ''}`}
                      onClick={() => setFilterTipo(cat)}
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>

                {filteredPendientes.length === 0 ? (
                  <p className="empty-msg">No hay tareas pendientes en esta categoría.</p>
                ) : (
                  <div className="task-list">
                    {filteredPendientes.map((task) => (
                      <article key={task.id} className="task-item">
                        <input
                          type="checkbox"
                          checked={task.completada}
                          onChange={() => toggleComplete(task.id)}
                          aria-label={`Completar ${task.nombre}`}
                        />
                        <div
                          className="task-info"
                          onClick={() => setSelectedTask(task)}
                        >
                          <span className={`tag tag-${task.tipo}`}>{task.tipo}</span>
                          <h4>{task.nombre}</h4>
                        </div>
                        <button
                          className="btn-icon-del"
                          onClick={() => deleteTask(task.id)}
                          title="Eliminar"
                        >
                          ✕
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      <nav className="bottom-nav">
        <button
          className={activeTab === 'inicio' && !selectedTask ? 'active' : ''}
          onClick={() => { setSelectedTask(null); setActiveTab('inicio'); }}
        >
          Inicio
        </button>
        <button
          className={activeTab === 'lista' && !selectedTask ? 'active' : ''}
          onClick={() => { setSelectedTask(null); setActiveTab('lista'); }}
        >
          Tareas ({pendientes.length})
        </button>
        <button
          className={activeTab === 'agregar' && !selectedTask ? 'active' : ''}
          onClick={() => { setSelectedTask(null); setActiveTab('agregar'); }}
        >
          + Agregar
        </button>
      </nav>
    </div>
  );
}