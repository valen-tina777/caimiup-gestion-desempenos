import { useState, useEffect } from 'react';
import GrupoCard from './GrupoCard.jsx';
import { getGrupos } from '../service.api.js';

export default function GradoPanel({ grado, idAnioEscolar, docentes, onCrear, onEditar, onEliminar, onAsignaturas, recargarKey }) {
  const [grupos, setGrupos]     = useState([]);
  const [abierto, setAbierto]   = useState(true);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    setCargando(true);
    getGrupos(idAnioEscolar, grado.id_grado)
      .then(r => setGrupos(r.data))
      .catch(() => setGrupos([]))
      .finally(() => setCargando(false));
  }, [idAnioEscolar, grado.id_grado, recargarKey]);

  return (
    <div className="gg-grado-panel">
      <div className="gg-grado-header" onClick={() => setAbierto(!abierto)}>
        <span className="gg-grado-title">
          <i className={`bi bi-chevron-${abierto ? 'down' : 'right'}`}></i>
          {grado.nombre_grado}
          <span className="badge bg-secondary ms-2" style={{ fontWeight: 500, fontSize: '0.7rem' }}>
            {grupos.length} grupo{grupos.length !== 1 ? 's' : ''}
          </span>
        </span>
      </div>

      {abierto && (
        <div className="gg-grado-body">
          {cargando ? (
            <div className="gg-spinner-overlay">
              <div className="spinner-border spinner-border-sm text-primary"></div>
            </div>
          ) : (
            <div className="gg-grupo-list">
              {grupos.map(g => (
                <GrupoCard
                  key={g.id_grupo}
                  grupo={g}
                  onEditar={onEditar}
                  onEliminar={onEliminar}
                  onAsignaturas={onAsignaturas}
                />
              ))}
              <button
                className="gg-btn-add-grupo"
                onClick={() => onCrear(grado)}
                title={`Nuevo grupo en ${grado.nombre_grado}`}
              >
                <i className="bi bi-plus-lg"></i> Nuevo grupo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
