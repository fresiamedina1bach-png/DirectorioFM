# 📊 Modelos de Datos

## Descripción General

Este documento describe la estructura de datos utilizada en el Directorio de Enlaces. Todos los datos se almacenan en formato JSON.

---

## Estructura Principal del JSON

```json
{
  "metadata": {
    "version": "1.0.0",
    "ultimaActualizacion": "2025-12-11T12:00:00.000Z",
    "totalEnlaces": 15,
    "totalCategorias": 6
  },
  "categorias": [...],
  "enlaces": [...]
}
```

---

## Modelo: Categoría

### Estructura

```json
{
  "id": "cat-001",
  "nombre": "Tecnología",
  "descripcion": "Enlaces relacionados con tecnología y desarrollo",
  "color": "#3498db",
  "icono": "💻",
  "orden": 1,
  "activa": true,
  "fechaCreacion": "2025-12-01T10:00:00.000Z"
}
```

### Campos

| Campo | Tipo | Requerido | Descripción | Ejemplo |
|-------|------|-----------|-------------|---------|
| `id` | String | Sí | Identificador único (auto-generado) | `"cat-001"` |
| `nombre` | String | Sí | Nombre de la categoría (máx. 50 caracteres) | `"Tecnología"` |
| `descripcion` | String | No | Descripción breve (máx. 200 caracteres) | `"Enlaces de tech"` |
| `color` | String | No | Color en formato hexadecimal | `"#3498db"` |
| `icono` | String | No | Emoji o código de icono | `"💻"` |
| `orden` | Number | No | Posición en la lista (default: 0) | `1` |
| `activa` | Boolean | No | Si la categoría está visible (default: true) | `true` |
| `fechaCreacion` | String | Sí | Fecha ISO de creación (auto-generado) | `"2025-12-01T10:00:00.000Z"` |

### Validaciones

- `nombre`: Obligatorio, único, 1-50 caracteres
- `color`: Formato hexadecimal válido (#RRGGBB o #RGB)
- `icono`: Máximo 2 caracteres (para emojis)
- `orden`: Número entero >= 0

### Colores Predefinidos

```javascript
const COLORES_CATEGORIA = {
  azul: '#3498db',
  verde: '#2ecc71',
  rojo: '#e74c3c',
  naranja: '#e67e22',
  morado: '#9b59b6',
  amarillo: '#f1c40f',
  gris: '#95a5a6',
  turquesa: '#1abc9c'
};
```

---

## Modelo: Enlace

### Estructura

```json
{
  "id": "enl-a1b2c3d4",
  "url": "https://github.com",
  "titulo": "GitHub",
  "descripcion": "Plataforma de desarrollo colaborativo y control de versiones",
  "categoriaId": "cat-001",
  "tags": ["desarrollo", "git", "código", "open-source"],
  "imagen": "https://github.com/favicon.ico",
  "fechaCreacion": "2025-12-11T12:00:00.000Z",
  "fechaModificacion": null,
  "activo": true,
  "destacado": false,
  "visitas": 42,
  "metadata": {
    "creadoPor": "visitante",
    "ipOrigen": null
  }
}
```

### Campos

| Campo | Tipo | Requerido | Descripción | Ejemplo |
|-------|------|-----------|-------------|---------|
| `id` | String | Sí | Identificador único (auto-generado) | `"enl-a1b2c3d4"` |
| `url` | String | Sí | URL completa del enlace | `"https://github.com"` |
| `titulo` | String | Sí | Título descriptivo (máx. 100 caracteres) | `"GitHub"` |
| `descripcion` | String | No | Descripción del enlace (máx. 500 caracteres) | `"Plataforma de..."` |
| `categoriaId` | String | Sí | ID de la categoría asociada | `"cat-001"` |
| `tags` | Array | No | Lista de etiquetas (máx. 10) | `["dev", "git"]` |
| `imagen` | String | No | URL de imagen/favicon | `"https://..."` |
| `fechaCreacion` | String | Sí | Fecha ISO de creación (auto-generado) | `"2025-12-11..."` |
| `fechaModificacion` | String | No | Fecha ISO de última modificación | `"2025-12-12..."` |
| `activo` | Boolean | No | Si el enlace está visible (default: true) | `true` |
| `destacado` | Boolean | No | Si el enlace está destacado (default: false) | `false` |
| `visitas` | Number | No | Contador de clics (default: 0) | `42` |
| `metadata` | Object | No | Información adicional | `{...}` |

### Validaciones

- `url`: Obligatorio, formato URL válido (http:// o https://)
- `titulo`: Obligatorio, 1-100 caracteres
- `descripcion`: Máximo 500 caracteres
- `categoriaId`: Debe existir en la lista de categorías
- `tags`: Array de strings, máximo 10 elementos, cada tag máximo 30 caracteres

### Expresión Regular para URL

```javascript
const URL_REGEX = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
```

---

## Modelo: Metadata

### Estructura

```json
{
  "version": "1.0.0",
  "ultimaActualizacion": "2025-12-11T12:00:00.000Z",
  "totalEnlaces": 15,
  "totalCategorias": 6,
  "configuracion": {
    "enlacesPorPagina": 20,
    "ordenDefault": "fechaCreacion",
    "direccionDefault": "desc",
    "mostrarDescripciones": true,
    "mostrarVisitas": true,
    "permitirRegistro": true
  }
}
```

### Campos de Configuración

| Campo | Tipo | Default | Descripción |
|-------|------|---------|-------------|
| `enlacesPorPagina` | Number | 20 | Cantidad de enlaces por página |
| `ordenDefault` | String | "fechaCreacion" | Campo de ordenamiento por defecto |
| `direccionDefault` | String | "desc" | Dirección de ordenamiento |
| `mostrarDescripciones` | Boolean | true | Mostrar descripciones en la lista |
| `mostrarVisitas` | Boolean | true | Mostrar contador de visitas |
| `permitirRegistro` | Boolean | true | Permitir que visitantes agreguen enlaces |

---

## Relaciones entre Modelos

```
┌─────────────────┐         ┌─────────────────┐
│    Categoría    │         │     Enlace      │
├─────────────────┤         ├─────────────────┤
│ id (PK)         │◄────────│ categoriaId (FK)│
│ nombre          │    1:N  │ id (PK)         │
│ color           │         │ url             │
│ icono           │         │ titulo          │
│ ...             │         │ ...             │
└─────────────────┘         └─────────────────┘
```

**Relación**: Una categoría puede tener muchos enlaces (1:N)

---

## Índices y Búsqueda

### Campos Indexados (para búsqueda rápida)

```javascript
const CAMPOS_BUSQUEDA = [
  'titulo',      // Búsqueda principal
  'descripcion', // Búsqueda secundaria
  'url',         // Búsqueda por dominio
  'tags'         // Búsqueda por etiquetas
];
```

### Ejemplo de Búsqueda

```javascript
function buscarEnlaces(termino) {
  const terminoLower = termino.toLowerCase();
  
  return enlaces.filter(enlace => 
    enlace.titulo.toLowerCase().includes(terminoLower) ||
    enlace.descripcion?.toLowerCase().includes(terminoLower) ||
    enlace.url.toLowerCase().includes(terminoLower) ||
    enlace.tags?.some(tag => tag.toLowerCase().includes(terminoLower))
  );
}
```

---

## Ejemplo Completo de JSON

```json
{
  "metadata": {
    "version": "1.0.0",
    "ultimaActualizacion": "2025-12-11T12:00:00.000Z",
    "totalEnlaces": 3,
    "totalCategorias": 2,
    "configuracion": {
      "enlacesPorPagina": 20,
      "ordenDefault": "fechaCreacion",
      "direccionDefault": "desc",
      "mostrarDescripciones": true,
      "mostrarVisitas": true,
      "permitirRegistro": true
    }
  },
  "categorias": [
    {
      "id": "cat-001",
      "nombre": "Tecnología",
      "descripcion": "Enlaces de tecnología y desarrollo",
      "color": "#3498db",
      "icono": "💻",
      "orden": 1,
      "activa": true,
      "fechaCreacion": "2025-12-01T10:00:00.000Z"
    },
    {
      "id": "cat-002",
      "nombre": "Educación",
      "descripcion": "Recursos educativos y cursos",
      "color": "#2ecc71",
      "icono": "📚",
      "orden": 2,
      "activa": true,
      "fechaCreacion": "2025-12-01T10:00:00.000Z"
    }
  ],
  "enlaces": [
    {
      "id": "enl-001",
      "url": "https://github.com",
      "titulo": "GitHub",
      "descripcion": "Plataforma de desarrollo colaborativo",
      "categoriaId": "cat-001",
      "tags": ["desarrollo", "git"],
      "imagen": null,
      "fechaCreacion": "2025-12-11T12:00:00.000Z",
      "fechaModificacion": null,
      "activo": true,
      "destacado": true,
      "visitas": 150,
      "metadata": {}
    },
    {
      "id": "enl-002",
      "url": "https://stackoverflow.com",
      "titulo": "Stack Overflow",
      "descripcion": "Comunidad de preguntas y respuestas para programadores",
      "categoriaId": "cat-001",
      "tags": ["programación", "comunidad", "ayuda"],
      "imagen": null,
      "fechaCreacion": "2025-12-11T12:30:00.000Z",
      "fechaModificacion": null,
      "activo": true,
      "destacado": false,
      "visitas": 89,
      "metadata": {}
    },
    {
      "id": "enl-003",
      "url": "https://www.coursera.org",
      "titulo": "Coursera",
      "descripcion": "Plataforma de cursos online de universidades",
      "categoriaId": "cat-002",
      "tags": ["cursos", "universidad", "certificados"],
      "imagen": null,
      "fechaCreacion": "2025-12-11T13:00:00.000Z",
      "fechaModificacion": null,
      "activo": true,
      "destacado": false,
      "visitas": 45,
      "metadata": {}
    }
  ]
}
```

---

## Migraciones de Datos

### Versión 1.0.0 → 1.1.0 (Ejemplo futuro)

```javascript
function migrarV1_0_a_V1_1(datos) {
  return {
    ...datos,
    metadata: {
      ...datos.metadata,
      version: '1.1.0'
    },
    enlaces: datos.enlaces.map(enlace => ({
      ...enlace,
      // Nuevo campo en v1.1.0
      favorito: false
    }))
  };
}
```
