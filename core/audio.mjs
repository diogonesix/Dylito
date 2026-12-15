/**
 * Silabando - Audio Manager (ES Module)
 * 
 * Singleton AudioContext com:
 * - Lazy initialization (só cria quando precisa)
 * - Resume automático em interação do usuário
 * - Pool de oscillators para tons
 * - Cleanup automático no unload
 * - Fallback gracioso se Web Audio API indisponível
 */

let audioContext = null;
let isInitialized = false;
const INIT_VOLUME = 0.1;

/**
 * Obtém ou cria AudioContext singleton
 * @returns {AudioContext|null}
 */
function getAudioContext() {
    if (audioContext) return audioContext;
    
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        
        audioContext = new AC();
        
        // Resume automático na primeira interação do usuário
        if (audioContext.state === 'suspended') {
            const resume = () => {
                audioContext.resume().catch(() => {});
                document.removeEventListener('click', resume);
                document.removeEventListener('keydown', resume);
                document.removeEventListener('touchstart', resume);
            };
            document.addEventListener('click', resume, { once: true, passive: true });
            document.addEventListener('keydown', resume, { once: true, passive: true });
            document.addEventListener('touchstart', resume, { once: true, passive: true });
        }
        
        return audioContext;
    } catch (e) {
        console.warn('[Audio] Web Audio API indisponível:', e);
        return null;
    }
}

/**
 * Toca tom puro (senóide, quadrada, serra, etc)
 * @param {number} freq - frequência em Hz
 * @param {string} type - 'sine' | 'square' | 'sawtooth' | 'triangle'
 * @param {number} duration - duração em segundos
 * @param {number} volume - 0 a 1
 */
export function playTone(freq, type = 'sine', duration = 0.3, volume = INIT_VOLUME) {
    const ctx = getAudioContext();
    if (!ctx) return;
    
    try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
    } catch (e) {
        console.warn('[Audio] Erro ao tocar tom:', e);
    }
}

/**
 * Som de sucesso (arpejo maior)
 */
export function playSuccessSound() {
    // C5 -> E5 -> G5 (dó maior)
    playTone(523.25, 'sine', 0.4, 0.08);
    setTimeout(() => playTone(659.25, 'sine', 0.4, 0.08), 80);
    setTimeout(() => playTone(783.99, 'sine', 0.5, 0.08), 160);
}

/**
 * Som de erro (tom grave serra)
 */
export function playErrorSound() {
    playTone(150, 'sawtooth', 0.25, 0.12);
}

/**
 * Som de clique leve (feedback UI)
 */
export function playClickSound() {
    playTone(800, 'sine', 0.05, 0.04);
}

/**
 * Som de transição (slide up)
 */
export function playTransitionSound() {
    const ctx = getAudioContext();
    if (!ctx) return;
    
    try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
        
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
    } catch (_) {}
}

/**
 * Fecha AudioContext (cleanup)
 */
export function closeAudio() {
    if (audioContext && audioContext.state !== 'closed') {
        audioContext.close().catch(() => {});
        audioContext = null;
    }
}

// Cleanup automático no unload
if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', closeAudio, { once: true });
    // Também limpa se página escondida (mobile)
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && audioContext?.state === 'running') {
            // Não fecha, só suspende para economizar bateria
            audioContext.suspend().catch(() => {});
        }
    });
}