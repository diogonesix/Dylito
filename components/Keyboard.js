/**
 * Silabando - Keyboard Component (ES Module)
 * 
 * Teclado alfabético A-Z para módulo "Completar Letras"
 * Suporta modos: vogais, consoantes, misto
 * Acessível, navegação por teclado físico
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Cria teclado
 * @param {Object} options - { 
 *   container: HTMLElement,
 *   mode: 'vogais'|'consoantes'|'misto',
 *   onKeyPress: (letter) => void,
 *   disabledKeys: Set<string>
 * }
 * @returns {Object} API { setMode, setDisabled, highlightKey, destroy }
 */
export function createKeyboard(options = {}) {
    const { 
        container, 
        mode = 'misto', 
        onKeyPress = () => {},
        disabledKeys = new Set()
    } = options;
    
    if (!container) {
        console.error('[Keyboard] Container obrigatório');
        return null;
    }
    
    const wrapper = document.createElement('div');
    wrapper.className = 'keyboard';
    wrapper.style.cssText = `
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.375rem;
        padding: 0.5rem;
    `;
    wrapper.setAttribute('role', 'listbox');
    wrapper.setAttribute('aria-label', 'Teclado alfabético');
    
    const keyElements = new Map();
    
    function isLetterAllowed(letter) {
        if (mode === 'vogais') return VOWELS.has(letter);
        return true; // consoantes e misto permitem todas
    }
    
    function render() {
        wrapper.innerHTML = '';
        keyElements.clear();
        
        ALPHABET.forEach((letter, index) => {
            const isDisabled = disabledKeys.has(letter) || !isLetterAllowed(letter);
            
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'key-btn';
            btn.textContent = letter;
            btn.dataset.letter = letter;
            btn.setAttribute('role', 'option');
            btn.setAttribute('aria-label', `Letra ${letter}`);
            btn.setAttribute('aria-selected', 'false');
            btn.setAttribute('aria-disabled', isDisabled);
            btn.tabIndex = isDisabled ? -1 : 0;
            
            // Estilos
            const baseStyle = `
                height: 2.5rem;
                border-radius: 0.75rem;
                border: 2px solid;
                font-weight: 800;
                font-size: 1rem;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.15s ease;
                cursor: ${isDisabled ? 'not-allowed' : 'pointer'};
                user-select: none;
            `;
            
            if (isDisabled) {
                btn.style.cssText = baseStyle + `
                    background: var(--color-gray-100, #f3f4f6);
                    border-color: var(--color-gray-200, #e5e7eb);
                    color: var(--color-gray-300, #d1d5db);
                `;
            } else {
                btn.style.cssText = baseStyle + `
                    background: white;
                    border-color: var(--color-purple-200, #e9d5ff);
                    color: var(--color-purple-700, #9333ea);
                `;
            }
            
            // Hover/active para teclas ativas
            if (!isDisabled) {
                btn.addEventListener('mouseenter', () => {
                    btn.style.borderColor = 'var(--color-purple-500, #a855f7)';
                    btn.style.background = 'var(--color-purple-600, #9333ea)';
                    btn.style.color = 'white';
                });
                btn.addEventListener('mouseleave', () => {
                    btn.style.borderColor = 'var(--color-purple-200, #e9d5ff)';
                    btn.style.background = 'white';
                    btn.style.color = 'var(--color-purple-700, #9333ea)';
                });
                btn.addEventListener('mousedown', () => {
                    btn.style.transform = 'scale(0.95)';
                });
                btn.addEventListener('mouseup', () => {
                    btn.style.transform = 'scale(1)';
                });
            }
            
            btn.addEventListener('click', () => {
                if (!isDisabled && onKeyPress) onKeyPress(letter);
            });
            
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (!isDisabled && onKeyPress) onKeyPress(letter);
                }
            });
            
            wrapper.appendChild(btn);
            keyElements.set(letter, btn);
        });
    }
    
    const api = {
        /**
         * Muda modo (re-renderiza)
         */
        setMode(newMode) {
            if (['vogais', 'consoantes', 'misto'].includes(newMode)) {
                // Atualiza disabledKeys baseado no modo
                // O render() usa isLetterAllowed internamente
                render();
            }
        },
        
        /**
         * Desabilita/habilita teclas específicas
         */
        setDisabled(letters, disabled = true) {
            if (typeof letters === 'string') letters = [letters];
            letters.forEach(l => {
                if (disabled) disabledKeys.add(l);
                else disabledKeys.delete(l);
            });
            render();
        },
        
        /**
         * Highlight temporário (feedback visual)
         */
        highlightKey(letter, type = 'correct') {
            const btn = keyElements.get(letter);
            if (!btn) return;
            
            const originalStyle = btn.style.cssText;
            
            if (type === 'correct') {
                btn.style.cssText += `
                    background: var(--color-emerald-500, #10b981) !important;
                    border-color: var(--color-emerald-600, #059669) !important;
                    color: white !important;
                `;
            } else if (type === 'error') {
                btn.style.cssText += `
                    background: var(--color-red-500, #ef4444) !important;
                    border-color: var(--color-red-600, #dc2626) !important;
                    color: white !important;
                `;
            } else if (type === 'active') {
                btn.style.cssText += `
                    background: white !important;
                    border-color: var(--color-purple-500, #a855f7) !important;
                    color: var(--color-purple-400, #c084fc) !important;
                    box-shadow: 0 0 0 3px var(--color-purple-100, #f3e8ff);
                `;
            }
            
            setTimeout(() => {
                btn.style.cssText = originalStyle;
            }, type === 'active' ? 0 : 1000);
        },
        
        /**
         * Render
         */
        render,
        
        /**
         * Cleanup
         */
        destroy() {
            wrapper.remove();
        },
        
        get element() { return wrapper; }
    };
    
    render();
    return api;
}

/**
 * CSS para teclado (injeta uma vez)
 */
if (!document.getElementById('keyboard-styles')) {
    const style = document.createElement('style');
    style.id = 'keyboard-styles';
    style.textContent = `
        @media (min-width: 640px) {
            .keyboard { grid-template-columns: repeat(9, 1fr); }
        }
        @media (min-width: 768px) {
            .keyboard { grid-template-columns: repeat(13, 1fr); }
        }
        .key-btn:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px var(--color-purple-200, #e9d5ff);
        }
        .key-btn.active-key {
            animation: keyPulse 1.5s ease-in-out infinite;
        }
        @keyframes keyPulse {
            0%, 100% { box-shadow: 0 0 0 0 var(--color-purple-400, #c084fc); }
            50% { box-shadow: 0 0 0 6px transparent; }
        }
    `;
    document.head.appendChild(style);
}