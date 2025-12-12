/**
 * ============================================
 * CRUD MODULE - Operaciones CRUD
 * CRUDAgent
 * ============================================
 * 
 * Responsabilidades:
 * - CREATE: Crear enlaces y categorías
 * - READ: Obtener y filtrar datos
 * - UPDATE: Actualizar registros
 * - DELETE: Eliminar registros
 * - SEARCH: Búsqueda y filtrado
 */

const CRUDManager = (function () {
    'use strict';

    // === DEPENDENCIAS ===
    // StorageManager y Utils deben estar cargados antes

    // === SISTEMA DE EVENTOS ===
    const _listeners = {};

    /**
     * Suscribe un callback a un evento
     * @param {string} evento - Nombre del evento
     * @param {Function} callback - Función a ejecutar
     * @returns {Function} - Función para cancelar suscripción
     */
    function suscribirse(evento, callback) {
        if (!_listeners[evento]) {
            _listeners[evento] = [];
        }
        _listeners[evento].push(callback);

        // Retornar función para cancelar suscripción
        return () => {
            _listeners[evento] = _listeners[evento].filter(cb => cb !== callback);
        };
    }

    /**
     * Emite un evento
     * @param {string} evento - Nombre del evento
     * @param {Object} datos - Datos del evento
     */
    function _emitir(evento, datos) {
        if (_listeners[evento]) {
            _listeners[evento].forEach(callback => {
                try {
                    callback(datos);
                } catch (error) {
                    console.error(`Error en listener de ${evento}:`, error);
                }
            });
        }
    }

    // === CRUD DE ENLACES ===

    /**
     * Crea un nuevo enlace
     * @param {Object} datos - Datos del enlace
     * @returns {Object} - { exito: boolean, enlace?: Object, error?: string }
     */
    function crearEnlace(datos) {
        try {
            // Validar datos requeridos
            if (!datos.url) {
                return { exito: false, error: 'La URL es requerida' };
            }
            if (!datos.titulo) {
                return { exito: false, error: 'El título es requerido' };
            }
            if (!datos.categoriaId) {
                return { exito: false, error: 'La categoría es requerida' };
            }

            // Normalizar y validar URL
            const urlNormalizada = Utils.normalizarURL(datos.url);
            if (!Utils.validarURL(urlNormalizada)) {
                return { exito: false, error: 'La URL no es válida' };
            }

            // Verificar que la categoría existe
            const categoria = StorageManager.getCategoriaById(datos.categoriaId);
            if (!categoria) {
                return { exito: false, error: 'La categoría no existe' };
            }

            // Crear objeto enlace
            const nuevoEnlace = {
                id: Utils.generarId('enl'),
                url: urlNormalizada,
                titulo: Utils.limpiarTexto(datos.titulo).substring(0, 100),
                descripcion: Utils.limpiarTexto(datos.descripcion || '').substring(0, 500),
                categoriaId: datos.categoriaId,
                tags: Utils.procesarTags(datos.tags || ''),
                imagen: datos.imagen || null,
                fechaCreacion: new Date().toISOString(),
                fechaModificacion: null,
                activo: true,
                destacado: datos.destacado || false,
                visitas: 0,
                metadata: {}
            };

            // Guardar en storage
            const enlaceGuardado = StorageManager.saveEnlace(nuevoEnlace);

            if (enlaceGuardado) {
                _emitir('enlace:creado', { enlace: enlaceGuardado });
                return { exito: true, enlace: enlaceGuardado };
            } else {
                return { exito: false, error: 'Error al guardar el enlace' };
            }

        } catch (error) {
            console.error('Error al crear enlace:', error);
            return { exito: false, error: 'Error interno al crear el enlace' };
        }
    }

    /**
     * Obtiene todos los enlaces con filtros opcionales
     * @param {Object} filtros - Filtros a aplicar
     * @returns {Array}
     */
    function obtenerEnlaces(filtros = {}) {
        let enlaces = StorageManager.getEnlaces();

        // Filtrar solo activos por defecto
        if (filtros.activo !== false) {
            enlaces = enlaces.filter(e => e.activo !== false);
        }

        // Filtrar por categoría
        if (filtros.categoriaId && filtros.categoriaId !== 'todas') {
            enlaces = enlaces.filter(e => e.categoriaId === filtros.categoriaId);
        }

        // Filtrar por búsqueda
        if (filtros.busqueda) {
            const termino = filtros.busqueda.toLowerCase();
            enlaces = enlaces.filter(e =>
                Utils.buscarEnTexto(e.titulo, termino) ||
                Utils.buscarEnTexto(e.descripcion, termino) ||
                Utils.buscarEnTexto(e.url, termino) ||
                (e.tags && e.tags.some(tag => Utils.buscarEnTexto(tag, termino)))
            );
        }

        // Filtrar por destacados
        if (filtros.destacado === true) {
            enlaces = enlaces.filter(e => e.destacado === true);
        }

        // Ordenar
        const ordenarPor = filtros.ordenarPor || 'fechaCreacion';
        const direccion = filtros.direccion || 'desc';
        enlaces = Utils.ordenarPor(enlaces, ordenarPor, direccion);

        // Paginación
        if (filtros.pagina && filtros.porPagina) {
            const inicio = (filtros.pagina - 1) * filtros.porPagina;
            enlaces = enlaces.slice(inicio, inicio + filtros.porPagina);
        }

        return enlaces;
    }

    /**
     * Obtiene un enlace por ID
     * @param {string} id - ID del enlace
     * @returns {Object|null}
     */
    function obtenerEnlacePorId(id) {
        return StorageManager.getEnlaceById(id);
    }

    /**
     * Actualiza un enlace existente
     * @param {string} id - ID del enlace
     * @param {Object} datos - Datos a actualizar
     * @returns {Object} - { exito: boolean, enlace?: Object, error?: string }
     */
    function actualizarEnlace(id, datos) {
        try {
            // Verificar que el enlace existe
            const enlaceExistente = StorageManager.getEnlaceById(id);
            if (!enlaceExistente) {
                return { exito: false, error: 'El enlace no existe' };
            }

            // Preparar datos a actualizar
            const datosActualizados = {};

            if (datos.url !== undefined) {
                const urlNormalizada = Utils.normalizarURL(datos.url);
                if (!Utils.validarURL(urlNormalizada)) {
                    return { exito: false, error: 'La URL no es válida' };
                }
                datosActualizados.url = urlNormalizada;
            }

            if (datos.titulo !== undefined) {
                if (!datos.titulo.trim()) {
                    return { exito: false, error: 'El título es requerido' };
                }
                datosActualizados.titulo = Utils.limpiarTexto(datos.titulo).substring(0, 100);
            }

            if (datos.descripcion !== undefined) {
                datosActualizados.descripcion = Utils.limpiarTexto(datos.descripcion).substring(0, 500);
            }

            if (datos.categoriaId !== undefined) {
                const categoria = StorageManager.getCategoriaById(datos.categoriaId);
                if (!categoria) {
                    return { exito: false, error: 'La categoría no existe' };
                }
                datosActualizados.categoriaId = datos.categoriaId;
            }

            if (datos.tags !== undefined) {
                datosActualizados.tags = typeof datos.tags === 'string'
                    ? Utils.procesarTags(datos.tags)
                    : datos.tags;
            }

            if (datos.destacado !== undefined) {
                datosActualizados.destacado = Boolean(datos.destacado);
            }

            if (datos.activo !== undefined) {
                datosActualizados.activo = Boolean(datos.activo);
            }

            // Actualizar en storage
            const enlaceActualizado = StorageManager.updateEnlace(id, datosActualizados);

            if (enlaceActualizado) {
                _emitir('enlace:actualizado', { enlace: enlaceActualizado, cambios: datosActualizados });
                return { exito: true, enlace: enlaceActualizado };
            } else {
                return { exito: false, error: 'Error al actualizar el enlace' };
            }

        } catch (error) {
            console.error('Error al actualizar enlace:', error);
            return { exito: false, error: 'Error interno al actualizar el enlace' };
        }
    }

    /**
     * Elimina un enlace
     * @param {string} id - ID del enlace
     * @returns {Object} - { exito: boolean, error?: string }
     */
    function eliminarEnlace(id) {
        try {
            const enlace = StorageManager.getEnlaceById(id);
            if (!enlace) {
                return { exito: false, error: 'El enlace no existe' };
            }

            const eliminado = StorageManager.deleteEnlace(id);

            if (eliminado) {
                _emitir('enlace:eliminado', { id, enlace });
                return { exito: true };
            } else {
                return { exito: false, error: 'Error al eliminar el enlace' };
            }

        } catch (error) {
            console.error('Error al eliminar enlace:', error);
            return { exito: false, error: 'Error interno al eliminar el enlace' };
        }
    }

    /**
     * Abre un enlace en nueva pestaña y registra la visita
     * @param {string} id - ID del enlace
     * @returns {boolean}
     */
    function abrirEnlace(id) {
        const enlace = StorageManager.getEnlaceById(id);
        if (!enlace) return false;

        // Incrementar visitas
        StorageManager.incrementarVisitas(id);

        // Abrir en nueva pestaña con seguridad
        window.open(enlace.url, '_blank', 'noopener,noreferrer');

        _emitir('enlace:abierto', { enlace });
        return true;
    }

    // === CRUD DE CATEGORÍAS ===

    /**
     * Obtiene todas las categorías
     * @param {boolean} soloActivas - Si solo devolver categorías activas
     * @returns {Array}
     */
    function obtenerCategorias(soloActivas = true) {
        let categorias = StorageManager.getCategorias();

        if (soloActivas) {
            categorias = categorias.filter(c => c.activa !== false);
        }

        return Utils.ordenarPor(categorias, 'orden', 'asc');
    }

    /**
     * Obtiene una categoría por ID
     * @param {string} id - ID de la categoría
     * @returns {Object|null}
     */
    function obtenerCategoriaPorId(id) {
        return StorageManager.getCategoriaById(id);
    }

    /**
     * Obtiene el conteo de enlaces por categoría
     * @returns {Object} - { categoriaId: count }
     */
    function contarEnlacesPorCategoria() {
        const enlaces = StorageManager.getEnlaces().filter(e => e.activo !== false);
        const conteo = { todas: enlaces.length };

        enlaces.forEach(enlace => {
            if (enlace.categoriaId) {
                conteo[enlace.categoriaId] = (conteo[enlace.categoriaId] || 0) + 1;
            }
        });

        return conteo;
    }

    // === BÚSQUEDA AVANZADA ===

    /**
     * Busca enlaces con múltiples criterios
     * @param {string} termino - Término de búsqueda
     * @param {Object} opciones - Opciones adicionales
     * @returns {Array}
     */
    function buscarEnlaces(termino, opciones = {}) {
        if (!termino || termino.trim().length < 2) {
            return [];
        }

        return obtenerEnlaces({
            busqueda: termino,
            categoriaId: opciones.categoriaId,
            ordenarPor: opciones.ordenarPor || 'visitas',
            direccion: opciones.direccion || 'desc'
        });
    }

    // === ESTADÍSTICAS ===

    /**
     * Obtiene estadísticas generales
     * @returns {Object}
     */
    function obtenerEstadisticas() {
        const enlaces = StorageManager.getEnlaces();
        const categorias = StorageManager.getCategorias();

        const enlacesActivos = enlaces.filter(e => e.activo !== false);
        const totalVisitas = enlacesActivos.reduce((sum, e) => sum + (e.visitas || 0), 0);

        return {
            totalEnlaces: enlacesActivos.length,
            totalCategorias: categorias.filter(c => c.activa !== false).length,
            totalVisitas,
            enlacesDestacados: enlacesActivos.filter(e => e.destacado).length,
            promedioVisitas: enlacesActivos.length > 0
                ? Math.round(totalVisitas / enlacesActivos.length)
                : 0,
            enlaceMasVisitado: enlacesActivos.reduce((max, e) =>
                (e.visitas || 0) > (max?.visitas || 0) ? e : max, null)
        };
    }

    // === IMPORTAR/EXPORTAR ===

    /**
     * Exporta todos los datos
     * @returns {string} - JSON string
     */
    function exportarDatos() {
        return StorageManager.exportData();
    }

    /**
     * Importa datos desde JSON
     * @param {string} jsonString - Datos en formato JSON
     * @returns {Object} - { exito: boolean, error?: string }
     */
    function importarDatos(jsonString) {
        try {
            const resultado = StorageManager.importData(jsonString);
            if (resultado) {
                _emitir('datos:importados', {});
                return { exito: true };
            }
            return { exito: false, error: 'Error al importar datos' };
        } catch (error) {
            return { exito: false, error: error.message };
        }
    }

    // === INICIALIZACIÓN ===

    /**
     * Inicializa el módulo CRUD
     */
    function init() {
        StorageManager.init();
        _emitir('datos:cargados', {
            enlaces: obtenerEnlaces(),
            categorias: obtenerCategorias()
        });
    }

    // === API PÚBLICA ===
    return {
        // Inicialización
        init,

        // Eventos
        suscribirse,

        // CRUD Enlaces
        crearEnlace,
        obtenerEnlaces,
        obtenerEnlacePorId,
        actualizarEnlace,
        eliminarEnlace,
        abrirEnlace,

        // Categorías
        obtenerCategorias,
        obtenerCategoriaPorId,
        contarEnlacesPorCategoria,

        // Búsqueda
        buscarEnlaces,

        // Estadísticas
        obtenerEstadisticas,

        // Import/Export
        exportarDatos,
        importarDatos
    };

})();

// Exportar para uso global
window.CRUDManager = CRUDManager;
