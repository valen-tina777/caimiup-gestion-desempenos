import React from 'react';
import { PencilSquare, Trash } from 'react-bootstrap-icons';

const DesempeniosTable = ({ lista, alSeleccionar, seleccionadoId, alEditar, alEliminar }) => {
    return (
        <div className="card shadow-sm border-0 h-100 rounded-3 d-flex flex-column overflow-hidden"> 
            
            <div className="p-3 border-bottom flex-shrink-0 bg-white">
                <h6 className="fw-bold text-dark mb-0">Banco de Indicadores</h6>
            </div>
            
            <div className="table-responsive flex-grow-1 bg-white" style={{overflowY: 'auto'}}>
                <table className="table table-hover mb-0 align-middle" style={{cursor: 'pointer'}}>
                    <thead className="sticky-top bg-white" style={{boxShadow: '0 2px 2px -1px rgba(0,0,0,0.1)'}}>
                        <tr>
                            <th className="border-0 text-muted small px-3 py-3">Descripción</th>
                            <th className="border-0 text-muted small text-center py-3" style={{width: '90px'}}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lista.length === 0 ? (
                            <tr><td colSpan="2" className="text-center p-5 text-muted small">No hay datos disponibles en el banco</td></tr>
                        ) : (
                            lista.map((item) => (
                                <tr 
                                    key={item.id_desempenio} 
                                    onClick={() => alSeleccionar(item)} 
                                    className={seleccionadoId === item.id_desempenio ? "table-primary" : ""}
                                >
                                    <td className="px-3 py-3" style={{fontSize: '0.9rem'}}>{item.descripcion_desempenio}</td>
                                    <td className="text-center py-3">
                                        <button 
                                            className="btn btn-sm text-primary p-1 me-2" 
                                            onClick={(e) => { e.stopPropagation(); alEditar(item); }}
                                            title="Editar">
                                            <PencilSquare size={16} />
                                        </button>
                                        <button 
                                            className="btn btn-sm text-danger p-1" 
                                            onClick={(e) => { e.stopPropagation(); alEliminar(item.id_desempenio); }}
                                            title="Eliminar">
                                            <Trash size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DesempeniosTable;