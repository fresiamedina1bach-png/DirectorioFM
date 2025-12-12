# 📡 Documentación de la API / Funciones

## Índice

1. [Módulo CRUD](#módulo-crud)
2. [Módulo de Categorías](#módulo-de-categorías)
3. [Módulo de Utilidades](#módulo-de-utilidades)
4. [Eventos y Callbacks](#eventos-y-callbacks)

---

## Módulo CRUD

### `crearEnlace(datos)`

Crea un nuevo enlace en el directorio.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| datos | Object | Sí | Objeto con los datos del enlace |
| datos.url | String | Sí | URL del enlace |
| datos.titulo | String | Sí | Título descriptivo |
| datos.descripcion | String | No | Descripción del enlace |
| datos.categoriaId | String | Sí | ID de la categoría |
| datos.tags | Array | No | Etiquetas adicionales |

**Retorna:** `Object` - El enlace creado con su ID generado

**Ejemplo:**
```javascript
const nuevoEnlace = crearEnlace({
    url: 'https://github.com',
    titulo: 'GitHub',
    descripcion: 'Plataforma de desarrollo colaborativo',
    categoriaId: 'cat-001',
    tags: ['desarrollo', 'git', 'código']
});

// Resultado:
// {
//     id: 'enl-abc123',
//     url: 'https://github.com',
//     titulo: 'GitHub',
//     descripcion: 'Plataforma de desarrollo colaborativo',
//     categoriaId: 'cat-001',
//     tags: ['desarrollo', 'git', 'código'],
//     fechaCreacion: '2025-12-11T12:00:00.000Z',
//     fechaModificacion: null,
//     activo: true,
//     visitas: 0
// }
```

---

### `obtenerEnlaces(filtros)`

Obtiene enlaces del directorio con filtros opcionales.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| filtros | Object | No | Objeto con criterios de filtrado |
| filtros.categoriaId | String | No | Filtrar por categoría |
| filtros.busqueda | String | No | Búsqueda por texto |
| filtros.activo | Boolean | No | Filtrar por estado |
| filtros.ordenarPor | String | No | Campo para ordenar |
| filtros.orden | String | No | 'asc' o 'desc' |

**Retorna:** `Array` - Lista de enlaces que coinciden con los filtros

**Ejemplo:**
```javascript
// Obtener todos los enlaces
const todosEnlaces = obtenerEnlaces();

// Obtener enlaces de una categoría específica
const enlacesTech = obtenerEnlaces({ 
    categoriaId: 'cat-001' 
});

// Buscar enlaces con texto
const resultados = obtenerEnlaces({ 
    busqueda: 'github',
    ordenarPor: 'titulo',
    orden: 'asc'
});
```

---

### `obtenerEnlacePorId(id)`

Obtiene un enlace específico por su ID.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| id | String | Sí | ID único del enlace |

**Retorna:** `Object | null` - El enlace encontrado o null si no existe

**Ejemplo:**
```javascript
const enlace = obtenerEnlacePorId('enl-abc123');

if (enlace) {
    console.log(enlace.titulo); // 'GitHub'
} else {
    console.log('Enlace no encontrado');
}
```

---

### `actualizarEnlace(id, datos)`

Actualiza un enlace existente.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| id | String | Sí | ID del enlace a actualizar |
| datos | Object | Sí | Campos a actualizar |

**Retorna:** `Object | null` - El enlace actualizado o null si no existe

**Ejemplo:**
```javascript
const enlaceActualizado = actualizarEnlace('enl-abc123', {
    titulo: 'GitHub - Desarrollo',
    descripcion: 'Nueva descripción actualizada',
    tags: ['desarrollo', 'git', 'código', 'open-source']
});

// El campo fechaModificacion se actualiza automáticamente
```

---

### `eliminarEnlace(id)`

Elimina un enlace del directorio.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| id | String | Sí | ID del enlace a eliminar |

**Retorna:** `Boolean` - true si se eliminó, false si no existía

**Ejemplo:**
```javascript
const eliminado = eliminarEnlace('enl-abc123');

if (eliminado) {
    console.log('Enlace eliminado correctamente');
} else {
    console.log('No se encontró el enlace');
}
```

---

### `abrirEnlace(id)`

Abre un enlace en una nueva pestaña y registra la visita.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| id | String | Sí | ID del enlace a abrir |

**Retorna:** `void`

**Ejemplo:**
```javascript
// Abre el enlace en nueva pestaña con rel="noopener noreferrer"
abrirEnlace('enl-abc123');
```

---

## Módulo de Categorías

### `obtenerCategorias()`

Obtiene todas las categorías disponibles.

**Retorna:** `Array` - Lista de categorías

**Ejemplo:**
```javascript
const categorias = obtenerCategorias();

// Resultado:
// [
//     { id: 'cat-001', nombre: 'Tecnología', color: '#3498db', icono: '💻' },
//     { id: 'cat-002', nombre: 'Educación', color: '#2ecc71', icono: '📚' },
//     ...
// ]
```

---

### `crearCategoria(datos)`

Crea una nueva categoría.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| datos | Object | Sí | Datos de la categoría |
| datos.nombre | String | Sí | Nombre de la categoría |
| datos.color | String | No | Color en formato hex |
| datos.icono | String | No | Emoji o icono |

**Retorna:** `Object` - La categoría creada

**Ejemplo:**
```javascript
const nuevaCategoria = crearCategoria({
    nombre: 'Redes Sociales',
    color: '#e74c3c',
    icono: '📱'
});
```

---

### `actualizarCategoria(id, datos)`

Actualiza una categoría existente.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| id | String | Sí | ID de la categoría |
| datos | Object | Sí | Campos a actualizar |

**Retorna:** `Object | null` - La categoría actualizada o null

---

### `eliminarCategoria(id)`

Elimina una categoría (solo si no tiene enlaces asociados).

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| id | String | Sí | ID de la categoría |

**Retorna:** `Object` - `{ exito: boolean, mensaje: string }`

**Ejemplo:**
```javascript
const resultado = eliminarCategoria('cat-005');

if (resultado.exito) {
    console.log('Categoría eliminada');
} else {
    console.log(resultado.mensaje); // 'La categoría tiene enlaces asociados'
}
```

---

## Módulo de Utilidades

### `validarURL(url)`

Valida si una URL tiene formato correcto.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| url | String | Sí | URL a validar |

**Retorna:** `Boolean` - true si es válida

**Ejemplo:**
```javascript
validarURL('https://google.com');     // true
validarURL('http://localhost:3000');  // true
validarURL('google.com');             // false (sin protocolo)
validarURL('no es una url');          // false
```

---

### `generarId(prefijo)`

Genera un ID único.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| prefijo | String | No | Prefijo para el ID (default: 'id') |

**Retorna:** `String` - ID único generado

**Ejemplo:**
```javascript
generarId('enl');  // 'enl-a1b2c3d4'
generarId('cat');  // 'cat-e5f6g7h8'
generarId();       // 'id-i9j0k1l2'
```

---

### `formatearFecha(fecha, formato)`

Formatea una fecha ISO a formato legible.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| fecha | String | Sí | Fecha en formato ISO |
| formato | String | No | 'corto', 'largo', 'relativo' |

**Retorna:** `String` - Fecha formateada

**Ejemplo:**
```javascript
formatearFecha('2025-12-11T12:00:00.000Z', 'corto');    // '11/12/2025'
formatearFecha('2025-12-11T12:00:00.000Z', 'largo');    // '11 de diciembre de 2025'
formatearFecha('2025-12-11T12:00:00.000Z', 'relativo'); // 'hace 2 horas'
```

---

### `sanitizarHTML(texto)`

Limpia texto para prevenir XSS.

**Parámetros:**
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| texto | String | Sí | Texto a sanitizar |

**Retorna:** `String` - Texto limpio

**Ejemplo:**
```javascript
sanitizarHTML('<script>alert("xss")</script>');  // '&lt;script&gt;alert("xss")&lt;/script&gt;'
sanitizarHTML('Texto normal');                    // 'Texto normal'
```

---

## Eventos y Callbacks

### Eventos Disponibles

| Evento | Descripción | Datos |
|--------|-------------|-------|
| `enlace:creado` | Se creó un nuevo enlace | `{ enlace }` |
| `enlace:actualizado` | Se actualizó un enlace | `{ enlace, cambios }` |
| `enlace:eliminado` | Se eliminó un enlace | `{ id }` |
| `enlace:abierto` | Se abrió un enlace | `{ enlace }` |
| `categoria:creada` | Se creó una categoría | `{ categoria }` |
| `datos:cargados` | Se cargaron los datos iniciales | `{ enlaces, categorias }` |

### Suscribirse a Eventos

```javascript
// Suscribirse a un evento
const unsubscribe = suscribirse('enlace:creado', (datos) => {
    console.log('Nuevo enlace:', datos.enlace);
});

// Cancelar suscripción
unsubscribe();
```

### Ejemplo de Uso Completo

```javascript
// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', () => {
    // Cargar datos
    cargarDatos();
    
    // Suscribirse a eventos
    suscribirse('enlace:creado', actualizarListaEnlaces);
    suscribirse('enlace:eliminado', actualizarListaEnlaces);
    
    // Manejar formulario
    document.getElementById('form-enlace').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const datos = {
            url: document.getElementById('url').value,
            titulo: document.getElementById('titulo').value,
            categoriaId: document.getElementById('categoria').value
        };
        
        if (validarURL(datos.url)) {
            crearEnlace(datos);
        } else {
            mostrarError('URL no válida');
        }
    });
});
```

---

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| `ERR_URL_INVALIDA` | La URL proporcionada no es válida |
| `ERR_CAMPO_REQUERIDO` | Falta un campo obligatorio |
| `ERR_NO_ENCONTRADO` | El recurso no existe |
| `ERR_CATEGORIA_CON_ENLACES` | No se puede eliminar categoría con enlaces |
| `ERR_STORAGE_LLENO` | LocalStorage sin espacio disponible |
