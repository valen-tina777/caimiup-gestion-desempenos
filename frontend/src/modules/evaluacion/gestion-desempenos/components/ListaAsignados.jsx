import React from 'react';
import { X, ExclamationTriangle } from 'react-bootstrap-icons';

const ListaAsignados = ({ lista, alQuitar }) => {
    return (
        <div className="card shadow-sm border-0 h-100 rounded-3 d-flex flex-column overflow-hidden">
            
            <div className="p-3 border-bottom bg-white rounded-top-3 flex-shrink-0">
                <h6 className="fw-bold text-dark mb-0">Evaluación del Periodo</h6>
            </div>

            <ul className="list-group list-group-flush flex-grow-1 bg-white" style={{overflowY: 'auto'}}>
                {lista.length === 0 ? (
                    <li className="list-group-item text-muted text-center h-100 d-flex flex-column align-items-center justify-content-center border-0">
                        <span className="mb-2" style={{fontSize: '0.9rem'}}>Aún no has asignado desempeños</span>
                    </li>
                ) : (
                    lista.map((item) => {
                        const esInactivo = item.estado === 'Inactivo';

                        return (
                            <li 
                                key={item.id_desempenio} 
                                className={`list-group-item d-flex justify-content-between align-items-center px-3 py-3 ${esInactivo ? 'bg-danger bg-opacity-10' : ''}`}
                                style={{borderBottom: '1px solid #f0f0f0'}}
                            >
                                <div className="d-flex align-items-center pe-3">
                                    {esInactivo && (
                                        <ExclamationTriangle className="text-danger me-2" title="Este desempeño fue eliminado del banco" size={16}/>
                                    )}
                                    <span className={esInactivo ? "text-decoration-line-through text-muted" : "text-dark"} style={{fontSize: '0.9rem'}}>
                                        {item.descripcion_desempenio}
                                    </span>
                                </div>
                                
                                <button 
                                    className="btn btn-sm btn-light text-danger rounded-circle p-1 d-flex align-items-center justify-content-center flex-shrink-0"
                                    onClick={() => alQuitar(item.id_desempenio)}
                                    title="Quitar"
                                    style={{width: '28px', height: '28px'}}>
                                    <X size={20} strokeWidth={1} />
                                </button>
                            </li>
                        );
                    })
                )}
            </ul>
        </div>
    );
};

export default ListaAsignados;