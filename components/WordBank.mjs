/**
 * Silabando - WordBank Component (ES Module)
 * 
 * Banco genérico de peças (sílabas, letras, palavras)
 * Suporta: click, drag-and-drop (Pointer Events), keyboard
 * Acessível, com limite de áudio por peça
 */

const AUDIO_LIMIT = 3;

/**
 * Cria peça do banco
 * @param {Object} piece - { id, text, playCount }
 * @param {Object} options - { theme, onClick, onDragStart, onInteract }
 * @returns {HTMLElement}
 */
function createBankPiece(piece, options) {
    const { theme = 'orange', onClick, onDragStart, onInteract } = options;
    
    const themeColors = {
        orange: { bg: 'white', border: 'orange-200', text: 'orange-600', hover: 'orange-400', dot: 'orange-400', dotEmpty: 'gray-200' },
        indigo: { bg: 'white', border: 'indigo-200', text: 'indigo-600', hover: 'indigo-400', dot: 'indigo-400', dotEmpty: 'gray-200' },
        purple: { bg: 'white', border: 'purple-200', text: 'purple-600', hover: 'purple-400', dot: 'purple-400', dotEmpty: 'gray-200' },
        emerald: { bg: 'white', border: 'emerald-200', text: 'emerald-600', hover: 'emerald-400', dot: 'emerald-500', dotEmpty: 'gray-200' },
        sky: { bg: 'white', border: 'sky-200', text: 'sky-700', hover: 'sky-400', dot: 'sky-500', dotEmpty: 'gray-200' }
    };
    
    const colors = themeColors[theme] || themeColors.orange;
    const playCount = piece.playCount || 0;
    const remaining = Math.max(0, AUDIO_LIMIT - playCount);
    
    const el = document.createElement('div');
    el.className = 'bank-piece';
    el.dataset.id = piece.id;
    el.draggable = true;
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Peça disponível: ${piece.text}`);
    el.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0 1rem;
        height: 2.5rem;
        border-radius: 0.75rem;
        border: 2px solid var(--color-${colors.border}, #fed7aa);
        background: var(--color-${colors.bg}, white);
        color: var(--color-${colors.text}, #ea580c);
        font-weight: 700;
        font-size: 1.125rem;
        text-transform: uppercase;
        cursor: grab;
        transition: all 0.15s ease;
        user-select: none;
        touch-action: manipulation;
        position: relative;
    `;
    
    // Texto
    const textSpan = document.createElement('span');
    textSpan.textContent = piece.text;
    textSpan.style.pointerEvents = 'none';
    
    // Dots de áudio
    const dotsContainer = document.createElement('div');
    dotsContainer.style.cssText = `
        position: absolute;
        bottom: 0.25rem;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 0.125rem;
        pointer-events: none;
    `;
    
    for (let i = 0; i < AUDIO_LIMIT; i++) {
        const dot = document.createElement('div');
        dot.style.cssText = `
            width: 0.375rem;
            height: 0.375rem;
            border-radius: 50%;
            background: ${i < remaining 
                ? `var(--color-${colors.dot}, #fb923c)` 
                : `var(--color-${colors.dotEmpty}, #e5e7eb)`};
            transition: background 0.2s ease;
        `;
        dotsContainer.appendChild(dot);
    }
    
    el.append(textSpan, dotsContainer);
    
    // Interações
    const handleInteract = (e) => {
        if (onInteract) onInteract(piece, el);
        if (onClick) onClick(piece, el);
    };
    
    el.addEventListener('click', handleInteract);
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleInteract(e);
        }
    });
    
    // Drag (Pointer Events - funciona mobile)
    let dragStartPos = null;
    let isDragging = false;
    let dragGhost = null;
    
    el.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return; // Só botão esquerdo/touch
        dragStartPos = { x: e.clientX, y: e.clientY };
        isDragging = false;
        el.setPointerCapture(e.pointerId);
    }, { passive: true });
    
    el.addEventListener('pointermove', (e) => {
        if (!dragStartPos) return;
        const dx = e.clientX - dragStartPos.x;
        const dy = e.clientY - dragStartPos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (!isDragging && dist > 8) {
            isDragging = true;
            startDrag(e);
        }
        
        if (isDragging && dragGhost) {
            dragGhost.style.left = `${e.clientX - dragGhost.offsetWidth / 2}px`;
            dragGhost.style.top = `${e.clientY - dragGhost.offsetHeight / 2}px`;
        }
    }, { passive: true });
    
    el.addEventListener('pointerup', (e) => {
        if (dragStartPos) {
            el.releasePointerCapture(e.pointerId);
        }
        if (isDragging) {
            endDrag(e);
        }
        dragStartPos = null;
    });
    
    el.addEventListener('pointercancel', () => {
        dragStartPos = null;
        if (isDragging) endDrag(null);
    });
    
    function startDrag(e) {
        if (onDragStart) onDragStart(piece, el);
        
        // Cria ghost element
        dragGhost = el.cloneNode(true);
        dragGhost.style.cssText += `
            position: fixed;
            z-index: 9999;
            pointer-events: none;
            opacity: 0.9;
            transform: rotate(5deg);
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        `;
        dragGhost.removeAttribute('tabindex');
        document.body.appendChild(dragGhost);
        
        // Posiciona inicial
        dragGhost.style.left = `${e.clientX - dragGhost.offsetWidth / 2}px`;
        dragGhost.style.top = `${e.clientY - dragGhost.offsetHeight / 2}px`;
        
        el.style.opacity = '0.4';
        el.style.cursor = 'grabbing';
    }
    
    function endDrag(e) {
        if (dragGhost) {
            dragGhost.remove();
            dragGhost = null;
        }
        el.style.opacity = '1';
        el.style.cursor = 'grab';
        
        // Drop será tratado pelo drop zone
    }
    
    // Atualiza dots
    function updateDots(newPlayCount) {
        const newRemaining = Math.max(0, AUDIO_LIMIT - newPlayCount);
        const dots = dotsContainer.querySelectorAll('div');
        dots.forEach((dot, i) => {
            dot.style.background = i < newRemaining
                ? `var(--color-${colors.dot}, #fb923c)`
                : `var(--color-${colors.dotEmpty}, #e5e7eb)`;
        });
    }
    
    return { 
        element: el, 
        updateDots, 
        setDisabled: (disabled) => { 
            el.draggable = !disabled; 
            el.style.opacity = disabled ? '0.5' : '1';
            el.style.cursor = disabled ? 'not-allowed' : 'grab';
        }
    };
}

/**
 * Cria componente WordBank completo
 * @param {Object} options - { 
 *   container: HTMLElement,
 *   theme: 'orange'|'indigo'|'purple'|'emerald'|'sky',
 *   pieces: Array,
 *   onPieceClick: (piece, el) => void,
 *   onPieceDragStart: (piece, el) => void,
 *   onPieceInteract: (piece, el) => void,
 *   emptyMessage: string,
 *   fullMessage: string
 * }
 * @returns {Object} API { setPieces, clear, showMessage, destroy }
 */
export function createWordBank(options = {}) {
    const { 
        container, 
        theme = 'orange', 
        pieces = [],
        onPieceClick,
        onPieceDragStart,
        onPieceInteract,
        emptyMessage = 'Arraste ou clique nas peças!',
        fullMessage = 'Tudo pronto! Clique em Conferir.'
    } = options;
    
    if (!container) {
        console.error('[WordBank] Container obrigatório');
        return null;
    }
    
    const wrapper = document.createElement('div');
    wrapper.className = 'word-bank';
    wrapper.style.cssText = `
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.5rem;
        padding: 1rem;
        min-height: 4rem;
    `;
    wrapper.setAttribute('role', 'list');
    wrapper.setAttribute('aria-label', 'Banco de peças disponíveis');
    
    const pieceElements = new Map();
    
    function render() {
        wrapper.innerHTML = '';
        pieceElements.clear();
        
        if (pieces.length === 0) {
            const msg = document.createElement('div');
            msg.style.cssText = `
                width: 100%;
                padding: 1rem;
                text-align: center;
                color: var(--color-gray-400, #9ca3af);
                font-weight: 500;
                font-size: 0.875rem;
            `;
            msg.textContent = pieces.length === 0 ? emptyMessage : fullMessage;
            wrapper.appendChild(msg);
            return;
        }
        
        pieces.forEach(piece => {
            const { element, updateDots, setDisabled } = createBankPiece(piece, {
                theme,
                onClick: onPieceClick,
                onDragStart: onPieceDragStart,
                onInteract: onPieceInteract
            });
            
            wrapper.appendChild(element);
            pieceElements.set(piece.id, { element, updateDots, setDisabled });
        });
    }
    
    const api = {
        /**
         * Atualiza peças
         * @param {Array} newPieces 
         */
        setPieces(newPieces) {
            pieces.length = 0;
            pieces.push(...newPieces);
            render();
        },
        
        /**
         * Adiciona peça
         */
        addPiece(piece) {
            pieces.push(piece);
            const { element, updateDots, setDisabled } = createBankPiece(piece, {
                theme,
                onClick: onPieceClick,
                onDragStart: onPieceDragStart,
                onInteract: onPieceInteract
            });
            wrapper.appendChild(element);
            pieceElements.set(piece.id, { element, updateDots, setDisabled });
        },
        
        /**
         * Remove peça
         */
        removePiece(pieceId) {
            const idx = pieces.findIndex(p => p.id === pieceId);
            if (idx >= 0) {
                pieces.splice(idx, 1);
                const entry = pieceElements.get(pieceId);
                if (entry) {
                    entry.element.remove();
                    pieceElements.delete(pieceId);
                }
            }
        },
        
        /**
         * Atualiza dots de uma peça
         */
        updatePieceDots(pieceId, playCount) {
            const entry = pieceElements.get(pieceId);
            if (entry) entry.updateDots(playCount);
        },
        
        /**
         * Desabilita/habilita peça
         */
        setPieceDisabled(pieceId, disabled) {
            const entry = pieceElements.get(pieceId);
            if (entry) entry.setDisabled(disabled);
        },
        
        /**
         * Mostra mensagem (vazio/cheio)
         */
        showMessage(msg) {
            wrapper.innerHTML = '';
            const el = document.createElement('div');
            el.style.cssText = `
                width: 100%;
                padding: 1rem;
                text-align: center;
                color: var(--color-gray-500, #6b7280);
                font-weight: 600;
                font-size: 0.875rem;
            `;
            el.textContent = msg;
            wrapper.appendChild(el);
        },
        
        /**
         * Limpa tudo
         */
        clear() {
            pieces.length = 0;
            render();
        },
        
        /**
         * Cleanup
         */
        destroy() {
            wrapper.remove();
        },
        
        get element() { return wrapper; },
        get pieces() { return pieces; }
    };
    
    render();
    return api;
}