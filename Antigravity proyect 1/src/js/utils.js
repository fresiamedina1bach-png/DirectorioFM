/**
 * ============================================
 * UTILS MODULE - Funciones de Utilidad
 * FrontendAgent
 * ============================================
 * 
 * Responsabilidades:
 * - Validación de URLs
 * - Generación de IDs únicos
 * - Formateo de fechas
 * - Sanitización de HTML
 * - Funciones auxiliares
 */

const Utils = (function () {
    'use strict';

    // === VALIDACIÓN ===

    /**
     * Valida si una URL tiene formato correcto
     * @param {string} url - URL a validar
     * @returns {boolean}
     */
    function validarURL(url) {
        if (!url || typeof url !== 'string') return false;

        // Patrón para URLs válidas
        const pattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;

        // También aceptar localhost para desarrollo
        const localhostPattern = /^https?:\/\/localhost(:\d+)?(\/.*)?$/i;

        return pattern.test(url) || localhostPattern.test(url);
    }

    /**
     * Normaliza una URL añadiendo protocolo si falta
     * @param {string} url - URL a normalizar
     * @returns {string}
     */
    function normalizarURL(url) {
        if (!url) return '';

        url = url.trim();

        // Si no tiene protocolo, añadir https://
        if (!url.match(/^https?:\/\//i)) {
            url = 'https://' + url;
        }

        return url;
    }

    /**
     * Extrae el dominio de una URL
     * @param {string} url - URL completa
     * @returns {string}
     */
    function extraerDominio(url) {
        try {
            const urlObj = new URL(normalizarURL(url));
            return urlObj.hostname;
        } catch (e) {
            return url;
        }
    }

    // === GENERACIÓN DE IDs ===

    /**
     * Genera un ID único
     * @param {string} prefijo - Prefijo para el ID (default: 'id')
     * @returns {string}
     */
    function generarId(prefijo = 'id') {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `${prefijo}-${timestamp}${random}`;
    }

    // === FORMATEO DE FECHAS ===

    /**
     * Formatea una fecha ISO a formato legible
     * @param {string} fecha - Fecha en formato ISO
     * @param {string} formato - 'corto', 'largo', 'relativo'
     * @returns {string}
     */
    function formatearFecha(fecha, formato = 'corto') {
        if (!fecha) return '';

        const date = new Date(fecha);

        if (isNaN(date.getTime())) return '';

        switch (formato) {
            case 'corto':
                return date.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });

            case 'largo':
                return date.toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                });

            case 'relativo':
                return _formatearFechaRelativa(date);

            default:
                return date.toLocaleDateString('es-ES');
        }
    }

    /**
     * Formatea una fecha de forma relativa (hace X tiempo)
     * @private
     * @param {Date} date - Fecha a formatear
     * @returns {string}
     */
    function _formatearFechaRelativa(date) {
        const ahora = new Date();
        const diff = ahora - date;
        const segundos = Math.floor(diff / 1000);
        const minutos = Math.floor(segundos / 60);
        const horas = Math.floor(minutos / 60);
        const dias = Math.floor(horas / 24);
        const semanas = Math.floor(dias / 7);
        const meses = Math.floor(dias / 30);

        if (segundos < 60) return 'hace un momento';
        if (minutos < 60) return `hace ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
        if (horas < 24) return `hace ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
        if (dias < 7) return `hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
        if (semanas < 4) return `hace ${semanas} ${semanas === 1 ? 'semana' : 'semanas'}`;
        if (meses < 12) return `hace ${meses} ${meses === 1 ? 'mes' : 'meses'}`;

        return formatearFecha(date.toISOString(), 'corto');
    }

    // === SANITIZACIÓN ===

    /**
     * Sanitiza texto para prevenir XSS
     * @param {string} texto - Texto a sanitizar
     * @returns {string}
     */
    function sanitizarHTML(texto) {
        if (!texto) return '';

        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return String(texto).replace(/[&<>"']/g, char => map[char]);
    }

    /**
     * Limpia y normaliza texto
     * @param {string} texto - Texto a limpiar
     * @returns {string}
     */
    function limpiarTexto(texto) {
        if (!texto) return '';
        return String(texto).trim().replace(/\s+/g, ' ');
    }

    // === PROCESAMIENTO DE TAGS ===

    /**
     * Procesa una cadena de tags separados por comas
     * @param {string} tagsString - Tags separados por comas
     * @returns {Array}
     */
    function procesarTags(tagsString) {
        if (!tagsString) return [];

        return tagsString
            .split(',')
            .map(tag => tag.trim().toLowerCase())
            .filter(tag => tag.length > 0 && tag.length <= 30)
            .slice(0, 10); // Máximo 10 tags
    }

    /**
     * Convierte array de tags a string
     * @param {Array} tags - Array de tags
     * @returns {string}
     */
    function tagsToString(tags) {
        if (!Array.isArray(tags)) return '';
        return tags.join(', ');
    }

    // === BÚSQUEDA Y FILTRADO ===

    /**
     * Busca coincidencias en un texto
     * @param {string} texto - Texto donde buscar
     * @param {string} termino - Término de búsqueda
     * @returns {boolean}
     */
    function buscarEnTexto(texto, termino) {
        if (!texto || !termino) return false;
        return texto.toLowerCase().includes(termino.toLowerCase());
    }

    /**
     * Resalta coincidencias en un texto
     * @param {string} texto - Texto original
     * @param {string} termino - Término a resaltar
     * @returns {string} - HTML con coincidencias resaltadas
     */
    function resaltarCoincidencias(texto, termino) {
        if (!texto || !termino) return sanitizarHTML(texto);

        const textoSanitizado = sanitizarHTML(texto);
        const terminoEscapado = termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${terminoEscapado})`, 'gi');

        return textoSanitizado.replace(regex, '<mark>$1</mark>');
    }

    // === ORDENAMIENTO ===

    /**
     * Ordena un array de objetos por un campo
     * @param {Array} array - Array a ordenar
     * @param {string} campo - Campo por el que ordenar
     * @param {string} direccion - 'asc' o 'desc'
     * @returns {Array}
     */
    function ordenarPor(array, campo, direccion = 'asc') {
        if (!Array.isArray(array)) return [];

        return [...array].sort((a, b) => {
            let valorA = a[campo];
            let valorB = b[campo];

            // Manejar valores nulos
            if (valorA == null) valorA = '';
            if (valorB == null) valorB = '';

            // Comparar strings
            if (typeof valorA === 'string') {
                valorA = valorA.toLowerCase();
                valorB = valorB.toLowerCase();
            }

            let resultado;
            if (valorA < valorB) resultado = -1;
            else if (valorA > valorB) resultado = 1;
            else resultado = 0;

            return direccion === 'desc' ? -resultado : resultado;
        });
    }

    // === DEBOUNCE Y THROTTLE ===

    /**
     * Crea una función con debounce
     * @param {Function} func - Función a ejecutar
     * @param {number} wait - Tiempo de espera en ms
     * @returns {Function}
     */
    function debounce(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Crea una función con throttle
     * @param {Function} func - Función a ejecutar
     * @param {number} limit - Límite de tiempo en ms
     * @returns {Function}
     */
    function throttle(func, limit = 300) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // === NOTIFICACIONES TOAST ===

    /**
     * Muestra una notificación toast
     * @param {string} mensaje - Mensaje a mostrar
     * @param {string} tipo - 'success', 'error', 'warning', 'info'
     * @param {number} duracion - Duración en ms
     */
    function mostrarToast(mensaje, tipo = 'info', duracion = 3000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const iconos = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        const toast = document.createElement('div');
        toast.className = `toast toast--${tipo}`;
        toast.innerHTML = `${iconos[tipo] || ''} ${sanitizarHTML(mensaje)}`;

        container.appendChild(toast);

        // Auto-eliminar después de la duración
        setTimeout(() => {
            toast.classList.add('toast--hiding');
            setTimeout(() => toast.remove(), 300);
        }, duracion);
    }

    // === MODALES ===

    /**
     * Abre un modal
     * @param {string} modalId - ID del modal
     */
    function abrirModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;

        modal.classList.add('modal--active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // Focus en el primer input
        const primerInput = modal.querySelector('input, textarea, select, button');
        if (primerInput) {
            setTimeout(() => primerInput.focus(), 100);
        }
    }

    /**
     * Cierra un modal
     * @param {string} modalId - ID del modal
     */
    function cerrarModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;

        modal.classList.remove('modal--active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    /**
     * Cierra todos los modales abiertos
     */
    function cerrarTodosModales() {
        document.querySelectorAll('.modal--active').forEach(modal => {
            modal.classList.remove('modal--active');
            modal.setAttribute('aria-hidden', 'true');
        });
        document.body.style.overflow = '';
    }

    // === CLIPBOARD ===

    /**
     * Copia texto al portapapeles
     * @param {string} texto - Texto a copiar
     * @returns {Promise<boolean>}
     */
    async function copiarAlPortapapeles(texto) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(texto);
                return true;
            }

            // Fallback para navegadores antiguos
            const textarea = document.createElement('textarea');
            textarea.value = texto;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return true;
        } catch (error) {
            console.error('Error al copiar:', error);
            return false;
        }
    }

    // === FORMATEO DE NÚMEROS ===

    /**
     * Formatea un número con separadores de miles
     * @param {number} numero - Número a formatear
     * @returns {string}
     */
    function formatearNumero(numero) {
        if (typeof numero !== 'number') return '0';
        return numero.toLocaleString('es-ES');
    }

    /**
     * Formatea visitas de forma compacta
     * @param {number} visitas - Número de visitas
     * @returns {string}
     */
    function formatearVisitas(visitas) {
        if (!visitas || visitas < 1000) return String(visitas || 0);
        if (visitas < 1000000) return (visitas / 1000).toFixed(1) + 'K';
        return (visitas / 1000000).toFixed(1) + 'M';
    }

    // === API PÚBLICA ===
    return {
        // Validación
        validarURL,
        normalizarURL,
        extraerDominio,

        // IDs
        generarId,

        // Fechas
        formatearFecha,

        // Sanitización
        sanitizarHTML,
        limpiarTexto,

        // Tags
        procesarTags,
        tagsToString,

        // Búsqueda
        buscarEnTexto,
        resaltarCoincidencias,

        // Ordenamiento
        ordenarPor,

        // Utilidades de tiempo
        debounce,
        throttle,

        // UI
        mostrarToast,
        abrirModal,
        cerrarModal,
        cerrarTodosModales,

        // Clipboard
        copiarAlPortapapeles,

        // Números
        formatearNumero,
        formatearVisitas
    };

})();

// Exportar para uso global
window.Utils = Utils;
