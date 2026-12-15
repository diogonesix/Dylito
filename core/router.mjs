/**
 * Silabando - Router (ES Module)
 * 
 * Navegação SPA simples com History API:
 * - Rotas definidas declarativamente
 * - Guards (beforeEnter) para validação
 * - Scroll restoration
 * - Fallback para hash mode se History API indisponível
 * - Eventos de navegação para analytics/logs
 */

const routes = new Map();
let useHash = false;
let currentRoute = null;
const listeners = new Set();

/**
 * Registra rota
 * @param {string} path - ex: '/silabas', '/letra-inicial'
 * @param {Object} config - { component, beforeEnter, title }
 */
export function addRoute(path, config) {
    routes.set(path, {
        component: config.component,
        beforeEnter: config.beforeEnter || (() => true),
        title: config.title || 'Silabando',
        meta: config.meta || {}
    });
}

/**
 * Inicializa router
 * @param {Object} options - { useHash: false, root: '/' }
 */
export function initRouter(options = {}) {
    useHash = options.useHash ?? false;
    
    // Detecta se History API disponível
    if (!useHash && !window.history?.pushState) {
        useHash = true;
        console.warn('[Router] History API indisponível, usando hash mode');
    }
    
    // Listener nativo popstate/hashchange
    window.addEventListener(useHash ? 'hashchange' : 'popstate', handleNavigation);
    
    // Navega para rota inicial se necessário
    const initialPath = getCurrentPath();
    if (initialPath && routes.has(initialPath)) {
        navigateTo(initialPath, { replace: true });
    }
    
    return { navigateTo, getCurrentRoute, onNavigate };
}

/**
 * Navega para rota
 * @param {string} path 
 * @param {Object} opts - { replace: false, state: {} }
 */
export function navigateTo(path, opts = {}) {
    const route = routes.get(path);
    if (!route) {
        console.warn('[Router] Rota não encontrada:', path);
        return false;
    }
    
    // Guard
    if (!route.beforeEnter(path, currentRoute)) {
        return false;
    }
    
    const url = useHash ? `#${path}` : path;
    
    if (opts.replace) {
        useHash ? history.replaceState(null, '', url) : history.replaceState(opts.state, '', url);
    } else {
        useHash ? history.pushState(null, '', url) : history.pushState(opts.state, '', url);
    }
    
    return handleNavigation({ path, state: opts.state });
}

/**
 * Handler interno de navegação
 */
async function handleNavigation(event) {
    const path = getCurrentPath();
    const route = routes.get(path);
    
    if (!route) {
        // Rota não existe -> redirect para home
        navigateTo('/', { replace: true });
        return false;
    }
    
    const prevRoute = currentRoute;
    currentRoute = { path, route, state: event?.state };
    
    // Atualiza título
    document.title = route.title;
    
    // Notifica listeners
    const navEvent = { 
        path, 
        route: route.meta, 
        prevPath: prevRoute?.path,
        timestamp: Date.now()
    };
    listeners.forEach(cb => cb(navEvent));
    
    // Carrega componente (se definido)
    if (route.component) {
        try {
            await route.component.mount?.(path, event?.state);
        } catch (e) {
            console.error('[Router] Erro ao montar componente:', e);
        }
    }
    
    return true;
}

/**
 * Obtém path atual
 */
function getCurrentPath() {
    if (useHash) {
        const hash = window.location.hash.slice(1);
        return hash || '/';
    }
    return window.location.pathname || '/';
}

/**
 * Retorna rota atual
 */
export function getCurrentRoute() {
    return currentRoute;
}

/**
 * Subscribe a navegações
 * @returns {Function} unsubscribe
 */
export function onNavigate(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

/**
 * Helper para links <a> funcionarem como SPA
 * Uso: <a href="/silabas" data-spa-link>Silabas</a>
 */
export function enableSPALinks() {
    document.addEventListener('click', (e) => {
        const link = e.target.closest('[data-spa-link]');
        if (!link) return;
        
        e.preventDefault();
        const href = link.getAttribute('href');
        if (href) navigateTo(href);
    });
}

/**
 * Programmatic back/forward
 */
export function goBack() { history.back(); }
export function goForward() { history.forward(); }
export function go(delta) { history.go(delta); }