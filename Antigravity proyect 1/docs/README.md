# 📚 Directorio de Enlaces - Documentación

## Descripción General

Este proyecto es un **Directorio de Enlaces/URLs** que permite a los usuarios organizar, categorizar y compartir enlaces web de manera eficiente. La aplicación utiliza un archivo JSON como base de datos para gestionar todas las operaciones CRUD (Crear, Leer, Actualizar, Eliminar).

## 🎯 Características Principales

1. **Directorio de Enlaces**: Almacena y organiza URLs con sus respectivas categorías
2. **Registro de URLs por Visitantes**: Los usuarios pueden agregar nuevos enlaces seleccionando categorías
3. **Apertura en Nueva Pestaña**: Todos los enlaces se abren en una nueva pestaña del navegador
4. **Base de Datos JSON**: Sistema de almacenamiento basado en archivos JSON (sin necesidad de base de datos externa)
5. **CRUD Completo**: Operaciones de Crear, Leer, Actualizar y Eliminar enlaces

## 📁 Estructura del Proyecto

```
directorio-enlaces/
├── docs/
│   ├── README.md                 # Este archivo
│   ├── ARQUITECTURA.md           # Arquitectura del sistema
│   ├── API.md                    # Documentación de la API/Funciones
│   ├── MODELOS.md                # Estructura de datos
│   └── GUIA-USUARIO.md           # Guía de uso
├── data/
│   └── enlaces.json              # Base de datos JSON
├── src/
│   ├── index.html                # Página principal
│   ├── css/
│   │   └── styles.css            # Estilos
│   └── js/
│       ├── app.js                # Lógica principal
│       ├── crud.js               # Operaciones CRUD
│       └── utils.js              # Utilidades
└── mock/
    └── enlaces-mock.json         # Datos de prueba iniciales
```

## 🚀 Inicio Rápido

1. Clona o descarga el proyecto
2. Abre `src/index.html` en tu navegador
3. ¡Comienza a agregar y organizar tus enlaces!

## 📖 Documentación Adicional

- [Arquitectura del Sistema](./ARQUITECTURA.md)
- [Documentación de la API](./API.md)
- [Modelos de Datos](./MODELOS.md)
- [Guía de Usuario](./GUIA-USUARIO.md)

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura de la página
- **CSS3**: Estilos y diseño responsivo
- **JavaScript (ES6+)**: Lógica de la aplicación
- **JSON**: Almacenamiento de datos
- **LocalStorage**: Persistencia en el navegador

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.
