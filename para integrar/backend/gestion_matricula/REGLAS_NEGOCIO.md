# Módulo de Gestión de Matrícula - Documentación de Reglas Académicas

## Resumen de Reglas de Negocio Implementadas

---

### Regla #1: Año Escolar Activo Único

**Descripción:** Solo puede existir UN año escolar con `es_anio_actual = True`. No se pueden realizar matrículas sin un año activo.

**Implementación:**
- **Repository:** `get_anio_activo(db)` → Busca el único registro con `es_anio_actual == 1`
- **Service:** `servicio_verificar_anio_activo(db)` → Lanza HTTP 400 si no hay año activo

**Validación:**
```python
anio = db.query(AnioEscolar).filter(AnioEscolar.es_anio_actual == 1).first()
if not anio:
    raise HTTPException(400, "No hay un año escolar activo...")
```

**Edge Cases:**
- Si existen múltiples años activos → la query retorna el primero (debería haber constraint único en BD)
- Si el año activo no tiene grupos → se retorna error 404 en grupos disponibles

---

### Regla #2: Capacidad Máxima de Grupos

**Descripción:** Cada grupo tiene una capacidad máxima (por defecto 40 si no está definida). No se puede matricular si el grupo está lleno.

**Fórmula:**
```
Cupos Disponibles = capacidad_maxima - matrículas_activas
```

**Implementación:**
- **Repository:** `grupo_tiene_cupos(db, id_grupo)` → Retorna tupla `(tiene_cupos, cupos_disponibles, capacidad_maxima)`
- **Repository:** `get_grupos_disponibles_anio(db, id_anio)` → Solo retorna grupos con `tiene_cupos = True`
- **Service:** Validación dentro de `servicio_validar_matricula()`

**Default:** Si `capacidad_maxima` es NULL → se usa 40 como valor por defecto.

**Edge Cases:**
- Grupo no existe → `capacidad_maxima = 40` (fallback)
- Grupo con capacidad NULL → usa `getattr(grupo, 'capacidad_maxima', 40)`
- Grupo lleno (cupos = 0) → Error 400 con mensaje detallando ocupación

---

### Regla #3: Matrícula Única por Año

**Descripción:** Un estudiante NO puede tener más de UNA matrícula activa en el mismo año escolar.

**Implementación:**
- **Repository:** `estudiante_ya_matriculado_anio(db, id_estudiante, id_anio)` → Retorna boolean
- **Service:** Validación como PRIMERA verificación en `servicio_validar_matricula()`

**Validación:**
```python
matricula = db.query(Matricula).filter(
    Matricula.id_estudiante == id_estudiante,
    Matricula.id_anio_escolar == id_anio_escolar,
    Matricula.estado == "Activa"
).first()
return matricula is not None
```

**Edge Cases:**
- Matrícula cancelada → NO cuenta como duplicado (filtro por `estado == "Activa"`)
- Matrícula finalizada → NO cuenta como duplicado
- Mismo estudiante en años diferentes → PERMITIDO

---

### Regla #4: Grupo debe Pertenecer al Año Activo

**Descripción:** El grupo seleccionado debe pertenecer al año escolar activo. No se puede matricular en un grupo de un año anterior o futuro.

**Implementación:**
- **Repository:** `validar_grupo_pertenece_a_anio(db, id_grupo, id_anio)` → Retorna Grupo o None
- **Service:** Validación explícita con mensaje de error detallado

**Validación:**
```python
grupo = db.query(Grupo).filter(
    Grupo.id_grupo == id_grupo,
    Grupo.id_anio_escolar == id_anio_escolar
).first()
if not grupo:
    raise HTTPException(400, "El grupo no pertenece al año escolar activo...")
```

**Edge Cases:**
- Grupo de año anterior → Error 400 con IDs específicos
- Grupo sin año asignado (`id_anio_escolar = NULL`) → Error 400
- Grupo inexistente → Error 400

---

### Regla #5: Estudiante debe Existir

**Descripción:** El estudiante debe estar registrado en la tabla `estudiante` con una persona asociada con datos completos.

**Implementación:**
- **Repository:** `buscar_estudiante_por_documento(db, numero_documento)` → JOIN Persona-Estudiante
- **Repository:** `buscar_estudiante_por_id(db, id_persona)` → JOIN Persona-Estudiante
- **Service:** `servicio_buscar_estudiante()` y `servicio_buscar_estudiante_por_id()`

**Validación:**
```python
estudiante = (
    db.query(Persona)
    .join(Estudiante, Persona.id_persona == Estudiante.id_persona)
    .filter(Persona.id_persona == id_persona)
    .first()
)
```

**Edge Cases:**
- Persona existe pero NO es estudiante → Retorna None (JOIN filtra)
- Estudiante sin persona → Imposible por FK constraint
- Datos incompletos → Retorna lo que exista (validación adicional en controlador)

---

### Regla #6: Acudiente Opcional pero Válido

**Descripción:** El acudiente es opcional (`id_acudiente` es nullable). Si se proporciona, debe existir en la tabla `persona`.

**Implementación:**
- **Repository:** `buscar_acudiente_por_documento(db, numero_documento)` → Búsqueda en Persona
- **Repository:** `buscar_acudiente_por_id(db, id_persona)` → Búsqueda directa por ID
- **Service:** Validación condicional solo si `id_acudiente is not None`

**Validación:**
```python
if matricula_data.id_acudiente is not None:
    acudiente = repository.buscar_acudiente_por_id(db, matricula_data.id_acudiente)
    if not acudiente:
        raise HTTPException(404, "El acudiente seleccionado no existe...")
```

**Edge Cases:**
- `id_acudiente = NULL` → PERMITIDO (acudiente opcional)
- Acudiente no existe → Error 404
- Acudiente existe pero inactivo → PERMITIDO (no hay filtro por estado)

---

### Regla #7: Fechas Coherentes

**Descripción:** La fecha de matrícula debe estar dentro del rango del año escolar (`fecha_inicio` ≤ fecha ≤ `fecha_fin`).

**Implementación:**
- **Repository:** `validar_fecha_dentro_rango_anio(db, id_anio, fecha)` → Retorna AnioEscolar o None
- **Service:** Validación en `servicio_validar_matricula()` con fecha actual como default

**Validación:**
```python
anio_rango = db.query(AnioEscolar).filter(
    AnioEscolar.id_anio_escolar == id_anio_escolar,
    AnioEscolar.fecha_inicio <= fecha,
    AnioEscolar.fecha_fin >= fecha
).first()
if not anio_rango:
    raise HTTPException(400, "La fecha está fuera del rango del año escolar...")
```

**Edge Cases:**
- Fecha antes del inicio → Error 400 con rango explícito
- Fecha después del fin → Error 400 con rango explícito
- Fecha = fecha_inicio → PERMITIDO (inclusive)
- Fecha = fecha_fin → PERMITIDO (inclusive)
- Año sin fechas definidas → Error 400 (rango inválido)

---

## Flujo Completo de Matrícula

```
servicio_registrar_matricula(db, matricula_data)
│
├─ Paso 1: Verificar año activo (Regla #1)
│   └─ servicio_verificar_anio_activo()
│       └─ get_anio_activo() → AnioEscolar o HTTP 400
│
├─ Paso 2: Validar estudiante (Regla #5)
│   └─ servicio_buscar_estudiante_por_id()
│       └─ buscar_estudiante_por_id() → Persona/Estudiante o HTTP 404
│
├─ Paso 3: Validaciones de matrícula (Reglas #2, #3, #4, #7)
│   └─ servicio_validar_matricula()
│       ├─ estudiante_ya_matriculado_anio() → HTTP 409 si duplicado
│       ├─ validar_grupo_pertenece_a_anio() → HTTP 400 si grupo inválido
│       ├─ grupo_tiene_cupos() → HTTP 400 si grupo lleno
│       └─ validar_fecha_dentro_rango_anio() → HTTP 400 si fecha inválida
│
├─ Paso 4: Validar acudiente (Regla #6)
│   └─ buscar_acudiente_por_id() → HTTP 404 si no existe (solo si id_acudiente != None)
│
└─ Paso 5: Crear matrícula
    └─ create_matricula() → Matricula con fecha = hoy, estado = "Activa"
```

---

## Funciones del Repository

| Función | Parámetros | Retorno | Regla |
|---------|-----------|---------|-------|
| `get_anio_activo` | db | Optional[AnioEscolar] | #1 |
| `buscar_estudiante_por_documento` | db, numero_documento | Optional[Persona] | #5 |
| `buscar_estudiante_por_id` | db, id_persona | Optional[Persona] | #5 |
| `get_grupos_disponibles_anio` | db, id_anio | List[dict] | #2 |
| `buscar_acudiente_por_documento` | db, numero_documento | Optional[Persona] | #6 |
| `buscar_acudiente_por_id` | db, id_persona | Optional[Persona] | #6 |
| `validar_grupo_pertenece_a_anio` | db, id_grupo, id_anio | Optional[Grupo] | #4 |
| `validar_fecha_dentro_rango_anio` | db, id_anio, fecha | Optional[AnioEscolar] | #7 |
| `grupo_tiene_cupos` | db, id_grupo, capacidad | tuple[bool, int, int] | #2 |
| `estudiante_ya_matriculado_anio` | db, id_est, id_anio | bool | #3 |
| `create_matricula` | db, id_est, id_grupo, id_anio, id_acud | Matricula | - |
| `create_persona_acudiente` | db, datos | Persona | #6 |
| `get_matricula_by_id` | db, id_matricula | Optional[Matricula] | - |
| `get_matriculas_anio` | db, id_anio, skip, limit | List[Matricula] | - |

---

## Funciones del Service

| Función | Parámetros | Retorno | Regla |
|---------|-----------|---------|-------|
| `servicio_verificar_anio_activo` | db | AnioActivoResponse | #1 |
| `servicio_buscar_estudiante` | db, numero_documento | EstudianteInfo | #5 |
| `servicio_buscar_estudiante_por_id` | db, id_persona | EstudianteInfo | #5 |
| `servicio_obtener_grupos_disponibles` | db, id_anio | List[GrupoDisponibleResponse] | #2 |
| `servicio_buscar_acudiente` | db, numero_documento | Optional[AcudienteResponse] | #6 |
| `servicio_buscar_acudiente_por_id` | db, id_persona | Optional[AcudienteResponse] | #6 |
| `servicio_crear_acudiente` | db, acudiente_data | AcudienteResponse | #6 |
| `servicio_validar_matricula` | db, id_est, id_grupo, id_anio, fecha | dict | #2, #3, #4, #7 |
| `servicio_registrar_matricula` | db, matricula_data | MatriculaResponse | Todas |
| `servicio_obtener_resumen_matricula` | db, id_est, id_grupo, id_acud | ResumenMatricula | #4, #5, #6 |

---

## Códigos de Error HTTP

| Código | Condición | Mensaje |
|--------|-----------|---------|
| 400 | Sin año activo | "No hay un año escolar activo..." |
| 400 | Grupo no pertenece al año | "El grupo con ID X no pertenece al año escolar activo..." |
| 400 | Grupo lleno | "El grupo 'X' está lleno (Y/Z cupos)..." |
| 400 | Fecha fuera de rango | "La fecha de matrícula (X) está fuera del rango..." |
| 404 | Estudiante no encontrado | "No se encontró un estudiante registrado con el documento/ID X" |
| 404 | Acudiente no encontrado | "El acudiente con ID X no existe..." |
| 404 | Sin grupos disponibles | "No hay grupos disponibles con cupos..." |
| 409 | Matrícula duplicada | "El estudiante ya se encuentra matriculado..." |
| 409 | Acudiente duplicado | "Ya existe una persona con el documento X..." |

---

## Notas de Implementación

1. **Funciones planas:** Se mantiene el estilo de funciones independientes (sin clases) para consistencia con el código base.

2. **Idioma:** Todo en español (comentarios, nombres de funciones, variables, mensajes de error).

3. **Eficiencia:** 
   - `grupo_tiene_cupos()` hace query directa en vez de iterar todos los grupos
   - `validar_grupo_pertenece_a_anio()` usa JOIN con eager loading para evitar N+1

4. **Fecha de matrícula:** Se usa `date.today()` como default. Se puede pasar fecha específica para procesamientos batch o retroactivos.

5. **Transacciones:** Los commits se manejan en las funciones `create_*` del repository. Para operaciones atómicas complejas, el controlador debe manejar transacciones explícitas.

---

*Documento generado el 8 de abril de 2026 - CEFUP System*
