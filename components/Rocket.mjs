/**
 * Silabando - Rocket Component (ES Module)
 * 
 * Foguete de progresso animado (desktop vertical + mobile horizontal)
 * SVG inline, sem dependências externas
 */

const ROCKET_SVG = `
<svg width="80" height="120" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" class="rocket-svg" aria-hidden="true">
    <defs>
        <linearGradient id="flameGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#fb923c"/>
            <stop offset="50%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#fff"/>
        </linearGradient>
    </defs>
    <!-- Corpo -->
    <path d="M 25 70 C 25 20 50 0 50 0 C 50 0 75 20 75 70 C 75 100 65 110 50 110 C 35 110 25 100 25 70 Z" 
          fill="#fffbeb" stroke="#d6d3d1" stroke-width="2"/>
    <!-- Janela -->
    <circle cx="50" cy="50" r="12" fill="#bae6fd" stroke="#94a3b8" stroke-width="3"/>
    <circle cx="50" cy="50" r="8" fill="#e0f2fe"/>
    <!-- Asas -->
    <path d="M 30 70 C 15 80 15 100 20 115 C 30 100 30 80 30 70" fill="#38bdf8"/>
    <path d="M 70 70 C 85 80 85 100 80 115 C 70 100 70 80 70 70" fill="#38bdf8"/>
    <!-- Nariz -->
    <path d="M 45 85 L 55 85 L 55 120 L 50 130 L 45 120 Z" fill="#0284c7"/>
    <!-- Chama (animada via CSS) -->
    <path d="M 40 110 Q 50 150 60 110 Q 55 120 50 140 Q 45 120 40 110" fill="url(#flameGradient)" class="flame-main"/>
    <path d="M 45 110 Q 50 135 55 110 Q 52 115 50 130 Q 48 115 45 110" fill="#fef08a" class="flame-inner" opacity="0.8"/>
</svg>
`;

const ROCKET_SVG_SMALL = `
<svg width="70" height="105" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" class="rocket-svg" aria-hidden="true">
    <defs>
        <linearGradient id="flameGradientSm" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#fb923c"/>
            <stop offset="50%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#fff"/>
        </linearGradient>
    </defs>
    <path d="M 25 70 C 25 20 50 0 50 0 C 50 0 75 20 75 70 C 75 100 65 110 50 110 C 35 110 25 100 25 70 Z" 
          fill="#fffbeb" stroke="#d6d3d1" stroke-width="2"/>
    <circle cx="50" cy="50" r="12" fill="#bae6fd" stroke="#94a3b8" stroke-width="3"/>
    <circle cx="50" cy="50" r="8" fill="#e0f2fe"/>
    <path d="M 30 70 C 15 80 15 100 20 115 C 30 100 30 80 30 70" fill="#38bdf8"/>
    <path d="M 70 70 C 85 80 85 100 80 115 C 70 100 70 80 70 70" fill="#38bdf8"/>
    <path d="M 45 85 L 55 85 L 55 120 L 50 130 L 45 120 Z" fill="#0284c7"/>
    <path d="M 40 110 Q 50 150 60 110 Q 55 120 50 140 Q 45 120 40 110" fill="url(#flameGradientSm)" class="flame-main"/>
    <path d="M 45 110 Q 50 135 55 110 Q 52 115 50 130 Q 48 115 45 110" fill="#fef08a" class="flame-inner" opacity="0.8"/>
</svg>
`;

/**
 * Cria componente Rocket
 * @param {Object} options - { 
 *   container: HTMLElement, 
 *   theme: 'orange'|'indigo'|'purple'|'emerald'|'sky',
 *   target: number,
 *   current: number,
 *   size: 'normal'|'small'
 * }
 * @returns {Object} API { update, launch, reset, destroy }
 */
export function createRocket(options = {}) {
    const { 
        container, 
        theme = 'orange', 
        target = 5, 
        current = 0,
        size = 'normal'
    } = options;
    
    if (!container) {
        console.error('[Rocket] Container obrigatório');
        return null;
    }
    
    // Cores por tema
    const themeColors = {
        orange: { track: 'orange', flame: '#fb923c', accent: '#fef08a' },
        indigo: { track: 'indigo', flame: '#818cf8', accent: '#fef08a' },
        purple: { track: 'purple', flame: '#a855f7', accent: '#fef08a' },
        emerald: { track: 'emerald', flame: '#34d399', accent: '#fef08a' },
        sky: { track: 'sky', flame: '#38bdf8', accent: '#fef08a' }
    };
    
    const colors = themeColors[theme] || themeColors.orange;
    
    // Estado
    let currentScore = current;
    let targetScore = target;
    let isLaunched = false;
    
    // Elementos
    const wrapper = document.createElement('div');
    wrapper.className = 'rocket-wrapper';
    wrapper.style.cssText = `
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
    `;
    
    // Track (trilha)
    const track = document.createElement('div');
    track.className = 'rocket-track';
    track.style.cssText = `
        position: absolute;
        top: 40px;
        bottom: 40px;
        width: 8px;
        background: var(--color-${colors.track}-100, #ffedd5);
        border: 2px dashed var(--color-${colors.track}-200, #fed7aa);
        border-radius: 9999px;
        z-index: 1;
    `;
    
    // Rocket element
    const rocketEl = document.createElement('div');
    rocketEl.className = 'rocket';
    rocketEl.style.cssText = `
        position: relative;
        z-index: 10;
        transition: transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        will-change: transform;
        filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
    `;
    rocketEl.innerHTML = size === 'small' ? ROCKET_SVG_SMALL : ROCKET_SVG;
    
    // Label meta
    const label = document.createElement('div');
    label.className = 'rocket-label';
    label.style.cssText = `
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--color-gray-500, #6b7280);
        background: white;
        padding: 0.25rem 0.5rem;
        border-radius: 9999px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        border: 1px solid var(--color-gray-100, #f3f4f6);
        white-space: nowrap;
        z-index: 20;
    `;
    label.innerHTML = `Meta: <span class="target-value" style="color: var(--color-${colors.track}-500, #f97316);">${targetScore}</span>`;
    
    // Mobile track (horizontal)
    const mobileWrapper = document.createElement('div');
    mobileWrapper.className = 'rocket-mobile-wrapper';
    mobileWrapper.style.cssText = `
        display: none;
        position: relative;
        width: 100%;
        height: 3.5rem;
        overflow: hidden;
    `;
    
    const mobileTrack = document.createElement('div');
    mobileTrack.style.cssText = `
        position: absolute;
        left: 4rem;
        right: 1rem;
        top: 50%;
        transform: translateY(-50%);
        height: 6px;
        background: var(--color-${colors.track}-100, #ffedd5);
        border: 2px dashed var(--color-${colors.track}-200, #fed7aa);
        border-radius: 9999px;
    `;
    
    const mobileRocket = document.createElement('div');
    mobileRocket.className = 'rocket-mobile';
    mobileRocket.style.cssText = `
        position: absolute;
        left: 4rem;
        top: 50%;
        transform: translateX(0) translateY(-50%) rotate(90deg);
        transition: transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        will-change: transform;
        filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
    `;
    mobileRocket.innerHTML = size === 'small' ? ROCKET_SVG_SMALL : ROCKET_SVG;
    mobileRocket.querySelector('svg').style.transform = 'scale(0.5)';
    
    mobileWrapper.append(mobileTrack, mobileRocket);
    
    // Player name display (mobile)
    const nameDisplay = document.createElement('div');
    nameDisplay.className = 'rocket-name-display';
    nameDisplay.style.cssText = `
        position: absolute;
        left: 0.5rem;
        top: 50%;
        transform: translateY(-50%);
        font-size: 0.625rem;
        font-weight: 700;
        color: var(--color-gray-400, #9ca3af);
        text-transform: uppercase;
        line-height: 1.3;
        z-index: 10;
    `;
    mobileWrapper.appendChild(nameDisplay);
    
    wrapper.append(track, rocketEl, label, mobileWrapper);
    container.appendChild(wrapper);
    
    // Responsive: mostra mobile wrapper em telas < 768px
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    function handleResize(e) {
        const isMobile = e.matches;
        track.style.display = isMobile ? 'none' : 'block';
        rocketEl.style.display = isMobile ? 'none' : 'block';
        label.style.display = isMobile ? 'none' : 'block';
        mobileWrapper.style.display = isMobile ? 'flex' : 'none';
    }
    mediaQuery.addEventListener('change', handleResize);
    handleResize(mediaQuery);
    
    /**
     * Atualiza posição baseada no score
     */
    function updatePosition() {
        const pct = Math.min((currentScore / targetScore) * 100, 100);
        
        // Desktop (vertical - sobe)
        const maxTranslateY = -360; // px
        const translateY = (pct / 100) * maxTranslateY;
        rocketEl.style.transform = `translateY(${translateY}px)`;
        
        // Mobile (horizontal - direita)
        const maxTranslateX = window.innerWidth * 0.6;
        const translateX = (pct / 100) * maxTranslateX;
        mobileRocket.style.transform = `translateX(${translateX}px) translateY(-50%) rotate(90deg)`;
    }
    
    /**
     * API pública
     */
    const api = {
        /**
         * Atualiza score
         * @param {number} score 
         * @param {number} [newTarget]
         */
        update(score, newTarget) {
            currentScore = Math.max(0, score);
            if (newTarget !== undefined) targetScore = newTarget;
            
            // Atualiza label
            const targetEl = label.querySelector('.target-value');
            if (targetEl) targetEl.textContent = targetScore;
            
            updatePosition();
        },
        
        /**
         * Anima lançamento (vitória)
         */
        launch() {
            if (isLaunched) return;
            isLaunched = true;
            
            rocketEl.style.transition = 'transform 2s ease-in forwards';
            rocketEl.style.transform = 'translateY(-1000px)';
            
            mobileRocket.style.transition = 'transform 2s ease-in forwards';
            mobileRocket.style.transform = `translateX(${window.innerWidth * 2}px) translateY(-50%) rotate(90deg)`;
            
            // Confetti trigger via event
            wrapper.dispatchEvent(new CustomEvent('rocket:launch', { 
                detail: { theme, target: targetScore },
                bubbles: true 
            }));
        },
        
        /**
         * Reset visual
         */
        reset() {
            isLaunched = false;
            currentScore = 0;
            
            rocketEl.style.transition = 'transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            mobileRocket.style.transition = 'transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            
            updatePosition();
        },
        
        /**
         * Define nome do jogador (mobile)
         */
        setPlayerName(name, avatar = '🦁') {
            nameDisplay.innerHTML = `${avatar} ${name}<br>Progresso (<span style="color: var(--color-${colors.track}-500)">${targetScore}</span>)`;
        },
        
        /**
         * Cleanup
         */
        destroy() {
            mediaQuery.removeEventListener('change', handleResize);
            wrapper.remove();
        }
    };
    
    // Inicializa
    updatePosition();
    
    return api;
}

/**
 * CSS para animações da chama (injeta uma vez)
 */
if (!document.getElementById('rocket-styles')) {
    const style = document.createElement('style');
    style.id = 'rocket-styles';
    style.textContent = `
        .flame-main { animation: flameFlicker 0.4s ease-in-out infinite alternate; transform-origin: center 110px; }
        .flame-inner { animation: flameFlicker 0.3s ease-in-out infinite alternate-reverse; transform-origin: center 115px; }
        @keyframes flameFlicker {
            0% { transform: scaleY(1) scaleX(1); opacity: 0.9; }
            50% { transform: scaleY(1.1) scaleX(0.95); opacity: 1; }
            100% { transform: scaleY(0.95) scaleX(1.05); opacity: 0.85; }
        }
        .rocket-launch .flame-main,
        .rocket-launch .flame-inner {
            animation: flameBoost 0.1s linear infinite !important;
        }
        @keyframes flameBoost {
            0% { transform: scaleY(1.5) scaleX(0.8); opacity: 1; }
            100% { transform: scaleY(2) scaleX(0.6); opacity: 0.7; }
        }
    `;
    document.head.appendChild(style);
}