// frontend/src/modules/administracion/gestion_funcionalidades/components/Paginador.jsx
export default function Paginador({ pagina, total, porPagina, onCambiar }) {
    const totalPaginas = Math.ceil(total / porPagina)
    if (totalPaginas <= 1) return null

    return (
        <div className="d-flex justify-content-between align-items-center mt-2">
            <small className="text-muted">
                {total} registro{total !== 1 ? 's' : ''}
            </small>
            <nav>
                <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${pagina === 1 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => onCambiar(pagina - 1)}>‹</button>
                    </li>
                    {[...Array(totalPaginas)].map((_, i) => (
                        <li key={i} className={`page-item ${pagina === i + 1 ? 'active' : ''}`}>
                            <button className="page-link" onClick={() => onCambiar(i + 1)}>{i + 1}</button>
                        </li>
                    ))}
                    <li className={`page-item ${pagina === totalPaginas ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => onCambiar(pagina + 1)}>›</button>
                    </li>
                </ul>
            </nav>
        </div>
    )
}