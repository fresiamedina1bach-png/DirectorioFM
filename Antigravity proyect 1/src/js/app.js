/**
 * ============================================
 * APP MODULE - Lógica Principal de la Aplicación
 * FrontendAgent
 * ============================================
 * 
 * Responsabilidades:
 * - Inicialización de la aplicación
 * - Manejo de eventos del DOM
 * - Renderizado de la interfaz
 * - Coordinación entre módulos
 */

const App = (function () {
    'use strict';

    // === ESTADO DE LA APLICACIÓN ===
    let _estado = {
        categoriaActiva: 'todas',
        busqueda: '',
        enlaceEditando: null,
        enlaceEliminando: null
    };

    // === REFERENCIAS DOM ===
    let _elementos = {};

    // === INICIALIZACIÓN ===

    /**
     * Inicializa la aplicación
     */
    function init() {
        console.log('🚀 Iniciando Directorio de Enlaces...');

        // Cachear elementos del DOM
        _cachearElementos();

        // Inicializar módulos
        CRUDManager.init();

        // Configurar eventos
        _configurarEventos();

        // Renderizar UI inicial
        _renderizarCategorias();
        _renderizarEnlaces();

        // Suscribirse a eventos del CRUD
        _suscribirseEventos();

        console.log('✅ Aplicación iniciada correctamente');
    }

    /**
     * Cachea referencias a elementos del DOM
     */
    function _cachearElementos() {
        _elementos = {
            // Búsqueda
            searchInput: document.getElementById('searchInput'),

            // Categorías
            categoriasList: document.getElementById('categoriasList'),

            // Enlaces
            enlacesGrid: document.getElementById('enlacesGrid'),
            enlacesEmpty: document.getElementById('enlacesEmpty'),

            // Botones
            btnAgregarEnlace: document.getElementById('btnAgregarEnlace'),

            // Modal Enlace
            modalEnlace: document.getElementById('modalEnlace'),
            formEnlace: document.getElementById('formEnlace'),
            modalTitle: document.getElementById('modal-title'),
            enlaceId: document.getElementById('enlaceId'),
            enlaceUrl: document.getElementById('enlaceUrl'),
            enlaceTitulo: document.getElementById('enlaceTitulo'),
            enlaceDescripcion: document.getElementById('enlaceDescripcion'),
            enlaceCategoria: document.getElementById('enlaceCategoria'),
            enlaceTags: document.getElementById('enlaceTags'),

            // Modal Confirmar
            modalConfirmar: document.getElementById('modalConfirmar'),
            confirmEnlaceTitulo: document.getElementById('confirmEnlaceTitulo'),
            btnConfirmarEliminar: document.getElementById('btnConfirmarEliminar'),
            eliminarEnlaceId: document.getElementById('eliminarEnlaceId')
        };
    }

    /**
     * Configura todos los event listeners
     */
    function _configurarEventos() {
        // Búsqueda con debounce
        if (_elementos.searchInput) {
            _elementos.searchInput.addEventListener('input',
                Utils.debounce(_manejarBusqueda, 300)
            );
        }

        // Botón agregar enlace
        if (_elementos.btnAgregarEnlace) {
            _elementos.btnAgregarEnlace.addEventListener('click', _abrirModalNuevoEnlace);
        }

        // Formulario de enlace
        if (_elementos.formEnlace) {
            _elementos.formEnlace.addEventListener('submit', _manejarSubmitEnlace);
        }

        // Botón confirmar eliminación
        if (_elementos.btnConfirmarEliminar) {
            _elementos.btnConfirmarEliminar.addEventListener('click', _confirmarEliminacion);
        }

        // Cerrar modales
        document.querySelectorAll('[data-close-modal]').forEach(btn => {
            btn.addEventListener('click', _cerrarModales);
        });

        // Cerrar modal con Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                _cerrarModales();
            }
        });

        // Delegación de eventos para categorías
        if (_elementos.categoriasList) {
            _elementos.categoriasList.addEventListener('click', _manejarClickCategoria);
        }

        // Delegación de eventos para enlaces
        if (_elementos.enlacesGrid) {
            _elementos.enlacesGrid.addEventListener('click', _manejarClickEnlace);
        }
    }

    /**
     * Suscribe a eventos del CRUDManager
     */
    function _suscribirseEventos() {
        CRUDManager.suscribirse('enlace:creado', () => {
            _renderizarEnlaces();
            _actualizarContadores();
        });

        CRUDManager.suscribirse('enlace:actualizado', () => {
            _renderizarEnlaces();
        });

        CRUDManager.suscribirse('enlace:eliminado', () => {
            _renderizarEnlaces();
            _actualizarContadores();
        });
    }

    // === RENDERIZADO ===

    /**
     * Renderiza las categorías
     */
    function _renderizarCategorias() {
        const categorias = CRUDManager.obtenerCategorias();
        const conteo = CRUDManager.contarEnlacesPorCategoria();

        let html = `
            <button class="categoria__btn ${_estado.categoriaActiva === 'todas' ? 'categoria__btn--active' : ''}" 
                    data-categoria="todas">
                📋 Todas (${conteo.todas || 0})
            </button>
        `;

        categorias.forEach(cat => {
            const count = conteo[cat.id] || 0;
            const isActive = _estado.categoriaActiva === cat.id;

            html += `
                <button class="categoria__btn ${isActive ? 'categoria__btn--active' : ''}" 
                        data-categoria="${cat.id}"
                        style="${isActive ? `background-color: ${cat.color}; border-color: ${cat.color};` : ''}">
                    ${cat.icono} ${cat.nombre} (${count})
                </button>
            `;
        });

        _elementos.categoriasList.innerHTML = html;

        // También actualizar el select del formulario
        _actualizarSelectCategorias(categorias);
    }

    /**
     * Actualiza el select de categorías en el formulario
     */
    function _actualizarSelectCategorias(categorias) {
        if (!_elementos.enlaceCategoria) return;

        let options = '<option value="">Selecciona una categoría</option>';

        categorias.forEach(cat => {
            options += `<option value="${cat.id}">${cat.icono} ${cat.nombre}</option>`;
        });

        _elementos.enlaceCategoria.innerHTML = options;
    }

    /**
     * Renderiza los enlaces
     */
    function _renderizarEnlaces() {
        const filtros = {
            categoriaId: _estado.categoriaActiva,
            busqueda: _estado.busqueda
        };

        const enlaces = CRUDManager.obtenerEnlaces(filtros);
        const categorias = CRUDManager.obtenerCategorias();

        // Crear mapa de categorías para acceso rápido
        const categoriasMap = {};
        categorias.forEach(c => categoriasMap[c.id] = c);

        if (enlaces.length === 0) {
            _elementos.enlacesGrid.innerHTML = '';
            _elementos.enlacesEmpty.style.display = 'block';

            if (_estado.busqueda) {
                _elementos.enlacesEmpty.innerHTML = `
                    <p>🔍 No se encontraron resultados</p>
                    <p>Intenta con otros términos de búsqueda</p>
                `;
            } else {
                _elementos.enlacesEmpty.innerHTML = `
                    <p>📭 No hay enlaces todavía</p>
                    <p>¡Agrega tu primer enlace!</p>
                `;
            }
            return;
        }

        _elementos.enlacesEmpty.style.display = 'none';

        const html = enlaces.map(enlace => {
            const categoria = categoriasMap[enlace.categoriaId] || {
                nombre: 'Sin categoría',
                color: '#95a5a6',
                icono: '📁'
            };

            return _renderizarTarjetaEnlace(enlace, categoria);
        }).join('');

        _elementos.enlacesGrid.innerHTML = html;
    }

    /**
     * Renderiza una tarjeta de enlace
     */
    function _renderizarTarjetaEnlace(enlace, categoria) {
        const tagsHtml = enlace.tags && enlace.tags.length > 0
            ? enlace.tags.map(tag => `<span class="enlace-card__tag">${Utils.sanitizarHTML(tag)}</span>`).join('')
            : '';

        return `
            <article class="enlace-card ${enlace.destacado ? 'enlace-card--destacado' : ''}" data-id="${enlace.id}">
                <header class="enlace-card__header">
                    <span class="enlace-card__categoria" style="background-color: ${categoria.color}">
                        ${categoria.icono} ${Utils.sanitizarHTML(categoria.nombre)}
                    </span>
                    <div class="enlace-card__actions">
                        <button class="enlace-card__btn" data-action="editar" title="Editar">✏️</button>
                        <button class="enlace-card__btn" data-action="eliminar" title="Eliminar">🗑️</button>
                    </div>
                </header>
                <div class="enlace-card__body">
                    <h3 class="enlace-card__title">
                        <a href="${Utils.sanitizarHTML(enlace.url)}" 
                           data-action="abrir"
                           title="Abrir en nueva pestaña">
                            ${Utils.sanitizarHTML(enlace.titulo)}
                        </a>
                    </h3>
                    ${enlace.descripcion ? `<p class="enlace-card__description">${Utils.sanitizarHTML(enlace.descripcion)}</p>` : ''}
                    <p class="enlace-card__url">${Utils.extraerDominio(enlace.url)}</p>
                    ${tagsHtml ? `<div class="enlace-card__tags">${tagsHtml}</div>` : ''}
                </div>
                <footer class="enlace-card__footer">
                    <span>👁️ ${Utils.formatearVisitas(enlace.visitas || 0)} visitas</span>
                    <span>${Utils.formatearFecha(enlace.fechaCreacion, 'relativo')}</span>
                </footer>
            </article>
        `;
    }

    /**
     * Actualiza los contadores de categorías
     */
    function _actualizarContadores() {
        _renderizarCategorias();
    }

    // === MANEJADORES DE EVENTOS ===

    /**
     * Maneja la búsqueda
     */
    function _manejarBusqueda(e) {
        _estado.busqueda = e.target.value.trim();
        _renderizarEnlaces();
    }

    /**
     * Maneja click en categoría
     */
    function _manejarClickCategoria(e) {
        const btn = e.target.closest('.categoria__btn');
        if (!btn) return;

        const categoriaId = btn.dataset.categoria;
        _estado.categoriaActiva = categoriaId;

        _renderizarCategorias();
        _renderizarEnlaces();
    }

    /**
     * Maneja click en enlace (delegación)
     */
    function _manejarClickEnlace(e) {
        const card = e.target.closest('.enlace-card');
        if (!card) return;

        const enlaceId = card.dataset.id;
        const action = e.target.closest('[data-action]')?.dataset.action;

        if (!action) return;

        e.preventDefault();

        switch (action) {
            case 'abrir':
                CRUDManager.abrirEnlace(enlaceId);
                // Actualizar visitas en la UI
                setTimeout(() => _renderizarEnlaces(), 100);
                break;

            case 'editar':
                _abrirModalEditarEnlace(enlaceId);
                break;

            case 'eliminar':
                _abrirModalEliminar(enlaceId);
                break;
        }
    }

    // === MODALES ===

    /**
     * Abre modal para nuevo enlace
     */
    function _abrirModalNuevoEnlace() {
        _estado.enlaceEditando = null;

        // Limpiar formulario
        _elementos.formEnlace.reset();
        _elementos.enlaceId.value = '';
        _elementos.modalTitle.textContent = 'Agregar Enlace';

        Utils.abrirModal('modalEnlace');
    }

    /**
     * Abre modal para editar enlace
     */
    function _abrirModalEditarEnlace(id) {
        const enlace = CRUDManager.obtenerEnlacePorId(id);
        if (!enlace) {
            Utils.mostrarToast('Enlace no encontrado', 'error');
            return;
        }

        _estado.enlaceEditando = id;

        // Rellenar formulario
        _elementos.enlaceId.value = enlace.id;
        _elementos.enlaceUrl.value = enlace.url;
        _elementos.enlaceTitulo.value = enlace.titulo;
        _elementos.enlaceDescripcion.value = enlace.descripcion || '';
        _elementos.enlaceCategoria.value = enlace.categoriaId;
        _elementos.enlaceTags.value = Utils.tagsToString(enlace.tags);

        _elementos.modalTitle.textContent = 'Editar Enlace';

        Utils.abrirModal('modalEnlace');
    }

    /**
     * Abre modal de confirmación de eliminación
     */
    function _abrirModalEliminar(id) {
        const enlace = CRUDManager.obtenerEnlacePorId(id);
        if (!enlace) {
            Utils.mostrarToast('Enlace no encontrado', 'error');
            return;
        }

        _estado.enlaceEliminando = id;
        _elementos.eliminarEnlaceId.value = id;
        _elementos.confirmEnlaceTitulo.textContent = enlace.titulo;

        Utils.abrirModal('modalConfirmar');
    }

    /**
     * Cierra todos los modales
     */
    function _cerrarModales() {
        Utils.cerrarTodosModales();
        _estado.enlaceEditando = null;
        _estado.enlaceEliminando = null;
    }

    // === ACCIONES ===

    /**
     * Maneja el submit del formulario de enlace
     */
    function _manejarSubmitEnlace(e) {
        e.preventDefault();

        const datos = {
            url: _elementos.enlaceUrl.value,
            titulo: _elementos.enlaceTitulo.value,
            descripcion: _elementos.enlaceDescripcion.value,
            categoriaId: _elementos.enlaceCategoria.value,
            tags: _elementos.enlaceTags.value
        };

        let resultado;

        if (_estado.enlaceEditando) {
            // Actualizar
            resultado = CRUDManager.actualizarEnlace(_estado.enlaceEditando, datos);

            if (resultado.exito) {
                Utils.mostrarToast('Enlace actualizado correctamente', 'success');
                _cerrarModales();
            } else {
                Utils.mostrarToast(resultado.error || 'Error al actualizar', 'error');
            }
        } else {
            // Crear nuevo
            resultado = CRUDManager.crearEnlace(datos);

            if (resultado.exito) {
                Utils.mostrarToast('Enlace agregado correctamente', 'success');
                _cerrarModales();
            } else {
                Utils.mostrarToast(resultado.error || 'Error al crear', 'error');
            }
        }
    }

    /**
     * Confirma la eliminación de un enlace
     */
    function _confirmarEliminacion() {
        if (!_estado.enlaceEliminando) return;

        const resultado = CRUDManager.eliminarEnlace(_estado.enlaceEliminando);

        if (resultado.exito) {
            Utils.mostrarToast('Enlace eliminado correctamente', 'success');
            _cerrarModales();
        } else {
            Utils.mostrarToast(resultado.error || 'Error al eliminar', 'error');
        }
    }

    // === API PÚBLICA ===
    return {
        init
    };

})();

// Iniciar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', App.init);
