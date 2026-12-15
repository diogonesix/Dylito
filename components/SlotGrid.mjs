/**
 * Silabando - SlotGrid Component (ES Module)
 * 
 * Grid genérico de slots (para sílabas, letras, palavras)
 * Suporta: click, drag-and-drop, keyboard navigation
 * Estados: vazio, preenchido, correto, erro, travado
 */

const AUDIO_LIMIT = 3;

/**
 * Cria slot individual
 * @param {Object} options - { index, piece, theme, state, onClick, onDragStart, onDrop }
 * @returns {HTMLElement}
 */
function createSlot(options = {}) {
    const { 
        index = 0, 
        piece = null, 
        theme = 'orange', 
        state = 'empty', // 'empty' | 'filled' | 'correct' | 'error' | 'locked'
        onClick,
        onDragStart,
        onDrop,
        showAudioDots = true
    } = options;
    
    const themeColors = {
        orange: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' },
        indigo: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' },
        purple: { filled: 'purple', correct: 'emerald', error: 'red', empty: 'gray' },
        emerald: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' },
        sky: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' }
    };
    
    const colors = themeColors[theme] || themeColors.orange;
    const playCount = piece?.playCount || 0;
    const remaining = Math.max(0, AUDIO_LIMIT - playCount);
    
    const el = document.createElement('div');
    el.className = 'slot';
    el.dataset.index = index;
    el.dataset.state = state;
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', getAriaLabel(state, piece, index));
    el.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 3.5rem;
        height: 3rem;
        border-radius: 0.75rem;
        border: 3px solid;
        transition: all 0.2s ease;
        position: relative;
        cursor: pointer;
        user-select: none;
        touch-action: manipulation;
    `;
    
    applyStateStyle(el, state, colors);
    
    // Conteúdo
    if (piece) {
        const textSpan = document.createElement('span');
        textSpan.className = 'slot-piece';
        textSpan.textContent = piece.text.toUpperCase();
        textSpan.draggable = state !== 'locked' && state !== 'correct';
        textSpan.style.cssText = `
            font-size: 1.5rem;
            font-weight: 800;
            text-transform: uppercase;
            pointer-events: none;
        `;
        
        if (textSpan.draggable) {
            textSpan.addEventListener('dragstart', (e) => {
                if (onDragStart) onDragStart(piece, el, e);
            });
        }
        
        el.appendChild(textSpan);
        
        // Audio dots
        if (showAudioDots) {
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
                    background: ${i < remaining ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.1)'};
                    transition: background 0.2s ease;
                `;
                dotsContainer.appendChild(dot);
            }
            el.appendChild(dotsContainer);
        }
    } else {
        // Slot vazio - mostra número
        el.style.cssText += `
            border-style: dashed;
            font-size: 0.75rem;
            font-weight: 700;
            color: var(--color-gray-300, #d1d5db);
        `;
        el.textContent = index + 1;
    }
    
    // Interações
    el.addEventListener('click', (e) => {
        if (onClick) onClick(index, piece, e);
    });
    
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (onClick) onClick(index, piece, e);
        }
    });
    
    // Drop zone
    el.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (state === 'empty') {
            el.style.borderColor = `var(--color-${colors.filled}-400, #818cf8)`;
            el.style.background = `var(--color-${colors.filled}-50, #eef2ff)`;
        }
    });
    
    el.addEventListener('dragleave', () => {
        applyStateStyle(el, state, colors);
    });
    
    el.addEventListener('drop', (e) => {
        e.preventDefault();
        applyStateStyle(el, state, colors);
        if (onDrop && state === 'empty') {
            onDrop(index, e);
        }
    });
    
    return el;
}

function getAriaLabel(state, piece, index) {
    switch (state) {
        case 'filled': return `Slot ${index + 1}: ${piece?.text || 'preenchido'}`;
        case 'correct': return `Slot ${index + 1}: ${piece?.text || 'correto'}, travado`;
        case 'error': return `Slot ${index + 1}: erro`;
        case 'locked': return `Slot ${index + 1}: travado`;
        default: return `Slot ${index + 1}: vazio`;
    }
}

function applyStateStyle(el, state, colors) {
    const cssVars = {
        filled: { bg: colors.filled, border: colors.filled, text: 'white' },
        correct: { bg: colors.correct, border: colors.correct, text: 'white' },
        error: { bg: colors.error, border: colors.error, text: 'white' },
        locked: { bg: colors.filled, border: colors.filled, text: 'white' },
        empty: { bg: 'gray-50', border: 'gray-300', text: 'gray-300' }
    };
    
    const s = cssVars[state] || cssVars.empty;
    
    el.style.background = state === 'empty' ? 'var(--color-gray-50, #f9fafb)' : `var(--color-${s.bg}-500, #6366f1)`;
    el.style.borderColor = state === 'empty' ? 'var(--color-gray-300, #d1d5db)' : `var(--color-${s.border}-500, #6366f1)`;
    el.style.color = state === 'empty' ? 'var(--color-gray-300, #d1d5db)' : 'white';
    
    if (state === 'empty') {
        el.style.borderStyle = 'dashed';
    } else {
        el.style.borderStyle = 'solid';
        el.style.boxShadow = `0 4px 6px -1px var(--color-${s.bg}-200, #c7d2fe)`;
    }
    
    if (state === 'locked' || state === 'correct') {
        el.style.cursor = 'default';
        el.removeAttribute('tabindex');
    }
}

/**
 * Cria SlotGrid completo
 * @param {Object} options - { 
 *   container: HTMLElement,
 *   theme: string,
 *   count: number,
 *   pieces: Array (index -> piece ou null),
 *   onSlotClick: (index, piece) => void,
 *   onSlotDrop: (index, dropEvent) => void,
 *   onPieceDragStart: (piece, slotEl, event) => void,
 *   orientation: 'horizontal'|'vertical'|'wrap'
 * }
 * @returns {Object} API { setPiece, removePiece, setState, render, destroy }
 */
export function createSlotGrid(options = {}) {
    const { 
        container, 
        theme = 'orange', 
        count = 0, 
        pieces = [],
        onSlotClick,
        onSlotDrop,
        onPieceDragStart,
        orientation = 'wrap'
    } = options;
    
    if (!container) {
        console.error('[SlotGrid] Container obrigatório');
        return null;
    }
    
    const wrapper = document.createElement('div');
    wrapper.className = 'slot-grid';
    wrapper.style.cssText = `
        display: flex;
        gap: 0.5rem;
        flex-wrap: ${orientation === 'wrap' ? 'wrap' : 'nowrap'};
        justify-content: center;
        align-items: center;
        min-height: 3.5rem;
    `;
    wrapper.setAttribute('role', 'list');
    wrapper.setAttribute('aria-label', 'Área de montagem');
    
    const slots = [];
    let currentPieces = [...pieces];
    
    // Inicializa pieces array
    while (currentPieces.length < count) currentPieces.push(null);
    currentPieces.length = count;
    
    function render() {
        wrapper.innerHTML = '';
        slots.length = 0;
        
        currentPieces.forEach((piece, index) => {
            const state = getSlotState(piece, index);
            const slot = createSlot({
                index,
                piece,
                theme,
                state,
                onClick: onSlotClick,
                onDrop: onSlotDrop,
                onDragStart: onPieceDragStart
            });
            slots.push(slot);
            wrapper.appendChild(slot);
        });
    }
    
    function getSlotState(piece, index) {
        if (!piece) return 'empty';
        // Estado extra seria passado via piece.metadata ou similar
        return piece._state || 'filled';
    }
    
    const api = {
        /**
         * Define peça em slot
         */
        setPiece(index, piece) {
            if (index >= 0 && index < count) {
                currentPieces[index] = piece;
                render();
            }
        },
        
        /**
         * Remove peça do slot
         */
        removePiece(index) {
            if (index >= 0 && index < count) {
                currentPieces[index] = null;
                render();
            }
        },
        
        /**
         * Define estado visual do slot
         */
        setState(index, state) {
            if (index >= 0 && index < count && slots[index]) {
                const colors = {
                    orange: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' },
                    indigo: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' },
                    purple: { filled: 'purple', correct: 'emerald', error: 'red', empty: 'gray' },
                    emerald: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' },
                    sky: { filled: 'indigo', correct: 'emerald', error: 'red', empty: 'gray' }
                }[theme];
                applyStateStyle(slots[index], state, colors);
                slots[index].dataset.state = state;
                if (state === 'locked' || state === 'correct') {
                    slots[index].removeAttribute('tabindex');
                    slots[index].style.cursor = 'default';
                }
            }
        },
        
        /**
         * Obtém peça do slot
         */
        getPiece(index) {
            return currentPieces[index] || null;
        },
        
        /**
         * Verifica se grid está cheio
         */
        isFull() {
            return currentPieces.every(p => p !== null);
        },
        
        /**
         * Obtém todas as peças
         */
        getAllPieces() {
            return [...currentPieces];
        },
        
        /**
         * Render
         */
        render() {
            render();
        },
        
        /**
         * Cleanup
         */
        destroy() {
            wrapper.remove();
        },
        
        get element() { return wrapper; },
        get slots() { return slots; },
        get pieces() { return currentPieces; }
    };
    
    render();
    return api;
}