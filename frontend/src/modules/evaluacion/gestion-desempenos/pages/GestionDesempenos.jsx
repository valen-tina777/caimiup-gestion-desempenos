import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { ArrowRightCircleFill, JournalText } from 'react-bootstrap-icons';

import DesempeniosTable from '../components/DesempeniosTable';
import ListaAsignados from '../components/ListaAsignados';
import { 
    obtenerDesempenios, crearDesempenio, eliminarDesempenio, editarDesempenio,
    obtenerAsignados, asignarPeriodo, quitarPeriodo,
    obtenerAsignaturas 
} from '../services/desempenos.api';

const GestionDesempenos = () => {
    const idProfesorLogueado = 1;

    //const idProfesorLogueado = Number(localStorage.getItem('id_profesor'));

    // ESTADOS
    const [asignaturas, setAsignaturas] = useState([]); 
    const [banco, setBanco] = useState([]);
    const [asignados, setAsignados] = useState([]);
    
    const [idAsignatura, setIdAsignatura] = useState(''); 
    const [idGrupo, setIdGrupo] = useState(10); 
    const [idPeriodo, setIdPeriodo] = useState(1);
    const [seleccionado, setSeleccionado] = useState(null);

    // Cargar la lista de asignaturas reales al abrir la página
    useEffect(() => {
        const cargarMenuAsignaturas = async () => {
            const data = await obtenerAsignaturas(idProfesorLogueado);
            //const data = await obtenerAsignaturas();
            setAsignaturas(data);
            if (data && data.length > 0) {
                setIdAsignatura(data[0].id_asignatura);
            }
        };
        cargarMenuAsignaturas();
    }, []); 

    // Cargar las tablas cuando se selecciona una asignatura
    useEffect(() => { 
        if (idAsignatura !== '') {
            cargarTodo(); 
        }
    }, [idAsignatura, idPeriodo]); 

    const cargarTodo = async () => {
        const dataBanco = await obtenerDesempenios(idAsignatura);
        setBanco(dataBanco);
        const dataAsignados = await obtenerAsignados(idGrupo, idPeriodo);
        setAsignados(dataAsignados);
        setSeleccionado(null);
    };

    const handleCrear = async () => {
        const { value: descripcion } = await Swal.fire({
            title: 'Nuevo Desempeño',
            input: 'textarea',
            inputPlaceholder: 'Escribe el desempeño aquí...',
            showCancelButton: true,
            confirmButtonText: 'Guardar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#0d6efd' 
        });
        if (descripcion) {
            await crearDesempenio({ descripcion_desempenio: descripcion, id_asignatura: idAsignatura });
            cargarTodo();
            Swal.fire({icon: 'success', title: 'Guardado', timer: 1000, showConfirmButton: false});
        }
    };

    const handleMoverDerecha = async () => {
        if (!seleccionado) return;
        try {
            await asignarPeriodo({
                id_desempenio: seleccionado.id_desempenio,
                id_grupo: idGrupo,
                id_periodo: idPeriodo
            });
            cargarTodo(); 
        } catch (error) { console.error(error); }
    };

    const handleEliminar = async (id) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "Se eliminará del banco de desempeños.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });
        if (result.isConfirmed) {
            await eliminarDesempenio(id); 
            cargarTodo();
        }
    };

    const handleEditar = async (item) => {
        const { value: desc } = await Swal.fire({ 
            title: 'Editar Desempeño',
            input: 'textarea', 
            inputValue: item.descripcion_desempenio,
            showCancelButton: true,
            confirmButtonText: 'Guardar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#0d6efd'
        });
        if(desc) { await editarDesempenio(item.id_desempenio, { descripcion_desempenio: desc }); cargarTodo(); }
    };

    const handleQuitarAsignacion = async (id) => {
        await quitarPeriodo({ id_desempenio: id, id_grupo: idGrupo, id_periodo: idPeriodo });
        cargarTodo();
    };

    return (
        <div className="container-fluid p-4 d-flex flex-column h-100" style={{ backgroundColor: '#f4f6f9', overflow: 'hidden' }}>
            
            {/* PANEL SUPERIOR */}
            <div className="card border-0 shadow-sm rounded-3 mb-4 flex-shrink-0">
                <div className="card-body p-4">
                    <h5 className="text-primary fw-bold mb-4 d-flex align-items-center">
                        <JournalText className="me-2" size={24}/> Gestión de Desempeños
                    </h5>
                    
                    <div className="row align-items-end g-4">
                        <div className="col-md-4">
                            <label className="fw-bold mb-2 text-dark" style={{fontSize: '0.85rem'}}>Materia</label>
                            <select 
                                className="form-select form-select-md" 
                                value={idAsignatura} 
                                onChange={(e) => setIdAsignatura(Number(e.target.value))}
                                disabled={asignaturas.length === 0}
                            >
                                {asignaturas.length === 0 ? (
                                    <option>Cargando asignaturas...</option>
                                ) : (
                                    asignaturas.map((asig) => (
                                        <option key={asig.id_asignatura} value={asig.id_asignatura}>
                                            {asig.nombre_asignatura} 
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="fw-bold mb-2 text-dark" style={{fontSize: '0.85rem'}}>Periodo</label>
                            <select className="form-select form-select-md" value={idPeriodo} onChange={(e) => setIdPeriodo(Number(e.target.value))}>
                                <option value="1">Periodo 1</option>
                                <option value="2">Periodo 2</option>
                                <option value="3">Periodo 3</option>
                                <option value="4">Periodo 4</option>
                            </select>
                        </div>
                        <div className="col-md-4 text-md-end">
                            <button className="btn btn-primary px-4 py-2 fw-semibold" onClick={handleCrear} disabled={idAsignatura === ''}>
                                Nuevo Desempeño
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ÁREA DE TRABAJO (Aquí están las tablas que se habían borrado) */}
            <div className="row g-3 flex-grow-1 overflow-hidden">
                <div className="col-md-5 h-100">
                    <DesempeniosTable 
                        lista={banco} 
                        alSeleccionar={setSeleccionado} 
                        seleccionadoId={seleccionado?.id_desempenio} 
                        alEliminar={handleEliminar} 
                        alEditar={handleEditar} 
                    />
                </div>

                <div className="col-md-2 d-flex flex-column align-items-center justify-content-center h-100">
                    <small className="text-muted mb-3 text-center" style={{fontSize: '0.75rem', maxWidth: '120px'}}>
                        Selecciona un ítem y asígnalo
                    </small>
                    <button 
                        className={`btn p-0 border-0 ${seleccionado ? 'text-primary' : 'text-secondary opacity-25'}`}
                        onClick={handleMoverDerecha}
                        disabled={!seleccionado} 
                        style={{ transition: 'all 0.2s ease', transform: seleccionado ? 'scale(1.15)' : 'scale(1)' }}
                    >
                        <ArrowRightCircleFill size={50} />
                    </button>
                </div>

                <div className="col-md-5 h-100">
                    <ListaAsignados 
                        lista={asignados} 
                        alQuitar={handleQuitarAsignacion} 
                    />
                </div>
            </div>
        </div>
    );
};

export default GestionDesempenos;


//version 17/04/2026