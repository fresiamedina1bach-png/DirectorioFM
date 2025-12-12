# 🏗️ Arquitectura del Sistema

## Visión General

El Directorio de Enlaces sigue una arquitectura **cliente-lado** (client-side), donde toda la lógica de la aplicación se ejecuta en el navegador del usuario. Los datos se almacenan localmente utilizando JSON y LocalStorage.

## Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                      NAVEGADOR WEB                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│  │   HTML      │    │    CSS      │    │ JavaScript  │     │
│  │  (Vista)    │◄──►│  (Estilos)  │    │  (Lógica)   │     │
│  └─────────────┘    └─────────────┘    └──────┬──────┘     │
│                                               │             │
│                                               ▼             │
│                                    ┌─────────────────┐      │
│                                    │   CRUD Module   │      │
│                                    │  (crud.js)      │      │
│                                    └────────┬────────┘      │
│                                             │               │
│                                             ▼               │
│                                    ┌─────────────────┐      │
│                                    │  LocalStorage   │      │
│                                    │  (JSON Data)    │      │
│                                    └─────────────────┘      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Componentes del Sistema

### 1. Capa de Presentación (Frontend)

#### index.html
- Estructura principal de la página
- Formulario para agregar nuevos enlaces
- Lista de categorías
- Grid/Lista de enlaces
- Modales para edición y confirmación

#### styles.css
- Diseño responsivo (mobile-first)
- Sistema de grid para mostrar enlaces
- Estilos para categorías (colores distintivos)
- Animaciones y transiciones

### 2. Capa de Lógica (JavaScript)

#### app.js - Controlador Principal
```javascript
// Responsabilidades:
// - Inicialización de la aplicación
// - Manejo de eventos del DOM
// - Coordinación entre módulos
// - Renderizado de la interfaz
```

#### crud.js - Módulo CRUD
```javascript
// Responsabilidades:
// - CREATE: Agregar nuevos enlaces
// - READ: Obtener enlaces (todos, por categoría, por ID)
// - UPDATE: Modificar enlaces existentes
// - DELETE: Eliminar enlaces
```

#### utils.js - Utilidades
```javascript
// Responsabilidades:
// - Validación de URLs
// - Generación de IDs únicos
// - Formateo de fechas
// - Funciones auxiliares
```

### 3. Capa de Datos

#### enlaces.json - Estructura de Datos
```json
{
  "categorias": [...],
  "enlaces": [...]
}
```

#### LocalStorage
- Persistencia de datos en el navegador
- Sincronización con el archivo JSON inicial
- Backup automático de cambios

## Flujo de Datos

### Agregar un Nuevo Enlace

```
Usuario                    App                      CRUD                   Storage
   │                        │                        │                        │
   │  1. Completa form      │                        │                        │
   │───────────────────────►│                        │                        │
   │                        │  2. Valida datos       │                        │
   │                        │───────────────────────►│                        │
   │                        │                        │  3. Guarda enlace      │
   │                        │                        │───────────────────────►│
   │                        │                        │                        │
   │                        │                        │  4. Confirma           │
   │                        │                        │◄───────────────────────│
   │                        │  5. Actualiza UI       │                        │
   │                        │◄───────────────────────│                        │
   │  6. Ve nuevo enlace    │                        │                        │
   │◄───────────────────────│                        │                        │
```

### Abrir un Enlace

```
Usuario                    App                      Navegador
   │                        │                        │
   │  1. Click en enlace    │                        │
   │───────────────────────►│                        │
   │                        │  2. window.open()      │
   │                        │───────────────────────►│
   │                        │                        │  3. Nueva pestaña
   │                        │                        │───────────────►
```

## Patrones de Diseño Utilizados

### 1. Módulo (Module Pattern)
Encapsulación de funcionalidades en módulos independientes.

```javascript
const CRUDModule = (function() {
    // Variables privadas
    let enlaces = [];
    
    // Métodos públicos
    return {
        crear: function(enlace) { ... },
        leer: function(id) { ... },
        actualizar: function(id, datos) { ... },
        eliminar: function(id) { ... }
    };
})();
```

### 2. Observer Pattern
Para actualizar la UI cuando cambian los datos.

```javascript
// Notificar cambios a los observadores
function notificarCambio(tipo, datos) {
    observadores.forEach(obs => obs.actualizar(tipo, datos));
}
```

### 3. Factory Pattern
Para crear objetos de enlace consistentes.

```javascript
function crearEnlace(url, titulo, categoria) {
    return {
        id: generarId(),
        url: url,
        titulo: titulo,
        categoria: categoria,
        fechaCreacion: new Date().toISOString(),
        activo: true
    };
}
```

## Consideraciones de Seguridad

1. **Validación de URLs**: Verificar que las URLs sean válidas y seguras
2. **Sanitización de Entrada**: Limpiar datos de usuario para prevenir XSS
3. **target="_blank" + rel="noopener"**: Prevenir vulnerabilidades de tabnabbing

```html
<a href="url" target="_blank" rel="noopener noreferrer">Enlace</a>
```

## Escalabilidad

### Limitaciones Actuales
- Almacenamiento limitado por LocalStorage (~5-10MB)
- Sin sincronización entre dispositivos
- Sin autenticación de usuarios

### Mejoras Futuras Posibles
- Migración a IndexedDB para mayor capacidad
- Backend con Node.js/Express para sincronización
- Sistema de usuarios y autenticación
- API REST para integración con otros servicios
