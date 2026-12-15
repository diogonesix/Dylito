/**
 * Silabando - Hearts Component (ES Module)
 * 
 * Exibe 3 corações representando tentativas restantes
 * Acessível, animado, sem dependências
 */

const HEART_SVG_FILLED = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
const HEART_SVG_EMPTY = `<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

/**
 * Cria componente Hearts
 * @param {Object} options - { container, max: 3, color: 'red', size: 'normal'|'small' }
 * @returns {Object} API { set, get, animateLoss, reset, destroy }
 */
export function createHearts(options = {}) {
    const { 
        container, 
        max = 3, 
        color = 'red', 
        size = 'normal' 
    } = options;
    
    if (!container) {
        console.error('[Hearts] Container obrigatório');
        return null;
    }
    
    const sizeMap = { normal: '1.25rem', small: '1rem' };
    const heartSize = sizeMap[size] || sizeMap.normal;
    
    const colorMap = {
        red: { full: 'rgb(239 68 68)', empty: 'rgb(229 229 229)' },      // red-500 / gray-200
        orange: { full: 'rgb(249 115 22)', empty: 'rgb(229 229 229)' },  // orange-500
        purple: { full: 'rgb(168 85 247)', empty: 'rgb(229 229 229)' },  // purple-400
        emerald: { full: 'rgb(16 185 129)', empty: 'rgb(229 229 229)' }, // emerald-500
        sky: { full: 'rgb(56 189 248)', empty: 'rgb(229 229 229)' }      // sky-400
    };
    
    const colors = colorMap[color] || colorMap.red;
    let currentLives = max;
    
    // Container
    const wrapper = document.createElement('div');
    wrapper.className = 'hearts-container';
    wrapper.style.cssText = `
        display: flex;
        gap: 0.375rem;
        align-items: center;
    `;
    wrapper.setAttribute('role', 'img');
    wrapper.setAttribute('aria-label', `${currentLives} de ${max} tentativas restantes`);
    
    const hearts = [];
    
    for (let i = 0; i < max; i++) {
        const heart = document.createElement('span');
        heart.className = 'heart';
        heart.style.cssText = `
            display: inline-flex;
            width: ${heartSize};
            height: ${heartSize};
            transition: transform 0.2s ease, color 0.2s ease, opacity 0.2s ease;
            cursor: default;
        `;
        heart.innerHTML = HEART_SVG_FILLED;
        heart.style.color = colors.full;
        heart.dataset.index = i;
        hearts.push(heart);
        wrapper.appendChild(heart);
    }
    
    container.appendChild(wrapper);
    
    /**
     * Atualiza visual
     */
    function render() {
        hearts.forEach((heart, i) => {
            const isFull = i < currentLives;
            heart.innerHTML = isFull ? HEART_SVG_FILLED : HEART_SVG_EMPTY;
            heart.style.color = isFull ? colors.full : colors.empty;
            heart.style.opacity = isFull ? '1' : '0.4';
        });
        wrapper.setAttribute('aria-label', `${currentLives} de ${max} tentativas restantes`);
    }
    
    /**
     * Anima perda de vida
     * @param {number} index - índice do coração perdido (0-based)
     */
    function animateLoss(index) {
        const heart = hearts[index];
        if (!heart) return;
        
        heart.style.transition = 'transform 0.15s ease, opacity 0.15s ease';
        heart.style.transform = 'scale(1.5)';
        heart.style.opacity = '0';
        
        // Força reflow
        heart.getBoundingClientRect();
        
        setTimeout(() => {
            heart.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
            render(); // Re-renderiza tudo
        }, 150);
    }
    
    const api = {
        /**
         * Define vidas atuais
         * @param {number} lives 
         * @param {boolean} animate - anima diferença
         */
        set(lives, animate = false) {
            const newLives = Math.max(0, Math.min(max, lives));
            const lost = currentLives - newLives;
            currentLives = newLives;
            
            if (animate && lost > 0) {
                // Anima cada vida perdida em sequência
                for (let i = 0; i < lost; i++) {
                    setTimeout(() => animateLoss(currentLives + i), i * 200);
                }
            } else {
                render();
            }
        },
        
        /**
         * Retorna vidas atuais
         */
        get() {
            return currentLives;
        },
        
        /**
         * Decrementa 1 vida com animação
         */
        loseOne() {
            if (currentLives > 0) {
                const lostIndex = currentLives - 1;
                currentLives--;
                animateLoss(lostIndex);
            }
            return currentLives;
        },
        
        /**
         * Reset para max
         */
        reset() {
            currentLives = max;
            render();
        },
        
        /**
         * Define cor do tema
         */
        setColor(newColor) {
            const newColors = colorMap[newColor];
            if (newColors) {
                Object.assign(colors, newColors);
                render();
            }
        },
        
        /**
         * Cleanup
         */
        destroy() {
            wrapper.remove();
        },
        
        // Expose para debugging
        get element() { return wrapper; },
        get hearts() { return hearts; }
    };
    
    render();
    return api;
}

/**
 * CSS para shake animation (injeta uma vez)
 */
if (!document.getElementById('hearts-styles')) {
    const style = document.createElement('style');
    style.id = 'hearts-styles';
    style.textContent = `
        @keyframes heartShake {
            0%, 100% { transform: translateX(0) rotate(0); }
            20% { transform: translateX(-4px) rotate(-5deg); }
            40% { transform: translateX(4px) rotate(5deg); }
            60% { transform: translateX(-4px) rotate(-5deg); }
            80% { transform: translateX(4px) rotate(5deg); }
        }
        .heart.shake { animation: heartShake 0.4s ease-in-out; }
        .heart.lost { animation: heartBreak 0.5s ease forwards; }
        @keyframes heartBreak {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.3); opacity: 0.5; }
            100% { transform: scale(0); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}