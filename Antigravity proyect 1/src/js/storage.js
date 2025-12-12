/**
 * ============================================
 * STORAGE MODULE - Gestión de Almacenamiento
 * DataAgent
 * ============================================
 * 
 * Responsabilidades:
 * - Gestionar LocalStorage
 * - Cargar/Guardar datos JSON
 * - Validar integridad de datos
 * - Manejar errores de almacenamiento
 */

const StorageManager = (function () {
    'use strict';

    // === CONSTANTES ===
    const STORAGE_KEY = 'directorio_enlaces_data';
    const STORAGE_VERSION = '1.0.0';

    // Estructura de datos inicial
    const DEFAULT_DATA = {
        metadata: {
            version: STORAGE_VERSION,
            ultimaActualizacion: new Date().toISOString(),
            totalEnlaces: 0,
            totalCategorias: 6,
            configuracion: {
                enlacesPorPagina: 20,
                ordenDefault: 'fechaCreacion',
                direccionDefault: 'desc',
                mostrarDescripciones: true,
                mostrarVisitas: true,
                permitirRegistro: true
            }
        },
        categorias: [
            {
                id: 'cat-001',
                nombre: 'Tecnología',
                descripcion: 'Enlaces relacionados con tecnología, desarrollo y programación',
                color: '#3498db',
                icono: '💻',
                orden: 1,
                activa: true,
                fechaCreacion: '2025-12-01T10:00:00.000Z'
            },
            {
                id: 'cat-002',
                nombre: 'Educación',
                descripcion: 'Recursos educativos, cursos online y tutoriales',
                color: '#2ecc71',
                icono: '📚',
                orden: 2,
                activa: true,
                fechaCreacion: '2025-12-01T10:00:00.000Z'
            },
            {
                id: 'cat-003',
                nombre: 'Entretenimiento',
                descripcion: 'Juegos, streaming, música y ocio',
                color: '#e74c3c',
                icono: '🎮',
                orden: 3,
                activa: true,
                fechaCreacion: '2025-12-01T10:00:00.000Z'
            },
            {
                id: 'cat-004',
                nombre: 'Redes Sociales',
                descripcion: 'Plataformas de redes sociales y comunicación',
                color: '#9b59b6',
                icono: '📱',
                orden: 4,
                activa: true,
                fechaCreacion: '2025-12-01T10:00:00.000Z'
            },
            {
                id: 'cat-005',
                nombre: 'Noticias',
                descripcion: 'Medios de comunicación y portales de noticias',
                color: '#e67e22',
                icono: '📰',
                orden: 5,
                activa: true,
                fechaCreacion: '2025-12-01T10:00:00.000Z'
            },
            {
                id: 'cat-006',
                nombre: 'Herramientas',
                descripcion: 'Utilidades y herramientas online',
                color: '#1abc9c',
                icono: '🔧',
                orden: 6,
                activa: true,
                fechaCreacion: '2025-12-01T10:00:00.000Z'
            }
        ],
        enlaces: []
    };

    // === ESTADO INTERNO ===
    let _data = null;
    let _isInitialized = false;

    // === MÉTODOS PRIVADOS ===

    /**
     * Verifica si LocalStorage está disponible
     * @returns {boolean}
     */
    function _isLocalStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Obtiene el tamaño actual del almacenamiento
     * @returns {Object} - { used, total, percentage }
     */
    function _getStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length * 2; // UTF-16 = 2 bytes por caracter
            }
        }
        const maxSize = 5 * 1024 * 1024; // 5MB aproximado
        return {
            used: total,
            total: maxSize,
            percentage: ((total / maxSize) * 100).toFixed(2)
        };
    }

    /**
     * Valida la estructura de los datos
     * @param {Object} data - Datos a validar
     * @returns {boolean}
     */
    function _validateDataStructure(data) {
        if (!data || typeof data !== 'object') return false;
        if (!data.metadata || !data.categorias || !data.enlaces) return false;
        if (!Array.isArray(data.categorias) || !Array.isArray(data.enlaces)) return false;
        return true;
    }

    /**
     * Migra datos de versiones anteriores si es necesario
     * @param {Object} data - Datos a migrar
     * @returns {Object} - Datos migrados
     */
    function _migrateData(data) {
        const currentVersion = data.metadata?.version || '0.0.0';

        // Aquí se añadirían migraciones futuras
        // if (currentVersion < '1.1.0') { ... }

        // Actualizar versión
        if (data.metadata) {
            data.metadata.version = STORAGE_VERSION;
        }

        return data;
    }

    /**
     * Crea una copia profunda de un objeto
     * @param {Object} obj - Objeto a copiar
     * @returns {Object}
     */
    function _deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    // === MÉTODOS PÚBLICOS ===

    /**
     * Inicializa el StorageManager
     * @returns {Object} - Datos cargados
     */
    function init() {
        if (_isInitialized) {
            return _data;
        }

        if (!_isLocalStorageAvailable()) {
            console.warn('LocalStorage no disponible. Usando datos en memoria.');
            _data = _deepClone(DEFAULT_DATA);
            _isInitialized = true;
            return _data;
        }

        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (stored) {
                const parsed = JSON.parse(stored);

                if (_validateDataStructure(parsed)) {
                    _data = _migrateData(parsed);
                } else {
                    console.warn('Datos corruptos. Restaurando valores por defecto.');
                    _data = _deepClone(DEFAULT_DATA);
                }
            } else {
                // Primera vez - cargar datos por defecto
                _data = _deepClone(DEFAULT_DATA);
            }

            // Guardar datos (por si hubo migración o es primera vez)
            _save();

        } catch (error) {
            console.error('Error al cargar datos:', error);
            _data = _deepClone(DEFAULT_DATA);
        }

        _isInitialized = true;
        return _data;
    }

    /**
     * Guarda los datos en LocalStorage
     * @private
     * @returns {boolean}
     */
    function _save() {
        if (!_isLocalStorageAvailable()) {
            return false;
        }

        try {
            // Actualizar metadata
            _data.metadata.ultimaActualizacion = new Date().toISOString();
            _data.metadata.totalEnlaces = _data.enlaces.length;
            _data.metadata.totalCategorias = _data.categorias.length;

            localStorage.setItem(STORAGE_KEY, JSON.stringify(_data));
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                console.error('Almacenamiento lleno');
            } else {
                console.error('Error al guardar:', error);
            }
            return false;
        }
    }

    /**
     * Obtiene todos los datos
     * @returns {Object}
     */
    function getData() {
        if (!_isInitialized) {
            init();
        }
        return _deepClone(_data);
    }

    /**
     * Obtiene todas las categorías
     * @returns {Array}
     */
    function getCategorias() {
        if (!_isInitialized) init();
        return _deepClone(_data.categorias);
    }

    /**
     * Obtiene una categoría por ID
     * @param {string} id - ID de la categoría
     * @returns {Object|null}
     */
    function getCategoriaById(id) {
        if (!_isInitialized) init();
        const categoria = _data.categorias.find(c => c.id === id);
        return categoria ? _deepClone(categoria) : null;
    }

    /**
     * Obtiene todos los enlaces
     * @returns {Array}
     */
    function getEnlaces() {
        if (!_isInitialized) init();
        return _deepClone(_data.enlaces);
    }

    /**
     * Obtiene un enlace por ID
     * @param {string} id - ID del enlace
     * @returns {Object|null}
     */
    function getEnlaceById(id) {
        if (!_isInitialized) init();
        const enlace = _data.enlaces.find(e => e.id === id);
        return enlace ? _deepClone(enlace) : null;
    }

    /**
     * Guarda un nuevo enlace
     * @param {Object} enlace - Enlace a guardar
     * @returns {Object|null} - Enlace guardado o null si falla
     */
    function saveEnlace(enlace) {
        if (!_isInitialized) init();

        try {
            _data.enlaces.push(enlace);
            if (_save()) {
                return _deepClone(enlace);
            }
            // Rollback si falla el guardado
            _data.enlaces.pop();
            return null;
        } catch (error) {
            console.error('Error al guardar enlace:', error);
            return null;
        }
    }

    /**
     * Actualiza un enlace existente
     * @param {string} id - ID del enlace
     * @param {Object} datos - Datos a actualizar
     * @returns {Object|null} - Enlace actualizado o null si no existe
     */
    function updateEnlace(id, datos) {
        if (!_isInitialized) init();

        const index = _data.enlaces.findIndex(e => e.id === id);
        if (index === -1) return null;

        const backup = _deepClone(_data.enlaces[index]);

        try {
            _data.enlaces[index] = {
                ..._data.enlaces[index],
                ...datos,
                id: id, // Asegurar que el ID no cambie
                fechaModificacion: new Date().toISOString()
            };

            if (_save()) {
                return _deepClone(_data.enlaces[index]);
            }
            // Rollback
            _data.enlaces[index] = backup;
            return null;
        } catch (error) {
            console.error('Error al actualizar enlace:', error);
            _data.enlaces[index] = backup;
            return null;
        }
    }

    /**
     * Elimina un enlace
     * @param {string} id - ID del enlace
     * @returns {boolean}
     */
    function deleteEnlace(id) {
        if (!_isInitialized) init();

        const index = _data.enlaces.findIndex(e => e.id === id);
        if (index === -1) return false;

        const backup = _data.enlaces[index];

        try {
            _data.enlaces.splice(index, 1);
            if (_save()) {
                return true;
            }
            // Rollback
            _data.enlaces.splice(index, 0, backup);
            return false;
        } catch (error) {
            console.error('Error al eliminar enlace:', error);
            _data.enlaces.splice(index, 0, backup);
            return false;
        }
    }

    /**
     * Incrementa el contador de visitas de un enlace
     * @param {string} id - ID del enlace
     * @returns {number|null} - Nuevo número de visitas o null si falla
     */
    function incrementarVisitas(id) {
        if (!_isInitialized) init();

        const index = _data.enlaces.findIndex(e => e.id === id);
        if (index === -1) return null;

        _data.enlaces[index].visitas = (_data.enlaces[index].visitas || 0) + 1;
        _save();

        return _data.enlaces[index].visitas;
    }

    /**
     * Obtiene la configuración
     * @returns {Object}
     */
    function getConfiguracion() {
        if (!_isInitialized) init();
        return _deepClone(_data.metadata.configuracion);
    }

    /**
     * Actualiza la configuración
     * @param {Object} config - Nueva configuración
     * @returns {boolean}
     */
    function updateConfiguracion(config) {
        if (!_isInitialized) init();

        _data.metadata.configuracion = {
            ..._data.metadata.configuracion,
            ...config
        };

        return _save();
    }

    /**
     * Exporta todos los datos como JSON string
     * @returns {string}
     */
    function exportData() {
        if (!_isInitialized) init();
        return JSON.stringify(_data, null, 2);
    }

    /**
     * Importa datos desde JSON string
     * @param {string} jsonString - Datos en formato JSON
     * @returns {boolean}
     */
    function importData(jsonString) {
        try {
            const newData = JSON.parse(jsonString);

            if (!_validateDataStructure(newData)) {
                throw new Error('Estructura de datos inválida');
            }

            _data = _migrateData(newData);
            return _save();
        } catch (error) {
            console.error('Error al importar datos:', error);
            return false;
        }
    }

    /**
     * Limpia todos los datos y restaura valores por defecto
     * @returns {boolean}
     */
    function clearAll() {
        try {
            _data = _deepClone(DEFAULT_DATA);
            if (_isLocalStorageAvailable()) {
                localStorage.removeItem(STORAGE_KEY);
            }
            return _save();
        } catch (error) {
            console.error('Error al limpiar datos:', error);
            return false;
        }
    }

    /**
     * Obtiene información del almacenamiento
     * @returns {Object}
     */
    function getStorageInfo() {
        const size = _getStorageSize();
        return {
            available: _isLocalStorageAvailable(),
            ...size,
            version: STORAGE_VERSION,
            initialized: _isInitialized
        };
    }

    // === API PÚBLICA ===
    return {
        init,
        getData,
        getCategorias,
        getCategoriaById,
        getEnlaces,
        getEnlaceById,
        saveEnlace,
        updateEnlace,
        deleteEnlace,
        incrementarVisitas,
        getConfiguracion,
        updateConfiguracion,
        exportData,
        importData,
        clearAll,
        getStorageInfo
    };

})();

// Exportar para uso global
window.StorageManager = StorageManager;
