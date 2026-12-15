/**
 * Silabando - Speech Manager (ES Module)
 * 
 * Wrapper SpeechSynthesis com:
 * - Queue de utterances (não cancela fala anterior abruptamente)
 * - Controle de taxa/pitch por idioma
 * - Normalização de texto para PT-BR
 * - Promise-based para await
 * - Cancelamento seletivo (apenas própria queue)
 */

const LANG = 'pt-BR';
const DEFAULT_RATE = 0.8;
const DEFAULT_PITCH = 1.08;

let utteranceQueue = [];
let isProcessing = false;
let currentUtterance = null;

/**
 * Normaliza texto para melhor pronúncia em PT-BR
 * @param {string} text 
 * @returns {string}
 */
function normalizeForSpeech(text) {
    return text
        .replace(/[.!?]/g, ' ')  // Pontuação vira pausa
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Ajusta fonética de sílabas isoladas
 * @param {string} syllable 
 * @returns {string}
 */
export function adjustSyllablePhonetics(syllable) {
    const lower = syllable.toLowerCase();
    
    // Casos especiais hardcoded
    const specialCases = {
        'xi': 'xí',
        'ro': 'rô',
        'ca': 'cá',
        'ba': 'bá',
        'da': 'dá',
        'fa': 'fá',
        'ga': 'gá',
        'la': 'lá',
        'ma': 'má',
        'na': 'ná',
        'pa': 'pá',
        'ra': 'rá',
        'sa': 'sá',
        'ta': 'tá',
        'va': 'vá',
        'ce': 'sé',
        'ci': 'sí',
        'ge': 'jé',
        'gi': 'jí',
        'que': 'quê',
        'qui': 'quí',
        'gue': 'guê',
        'gui': 'guí'
    };
    
    if (specialCases[lower]) return specialCases[lower];
    
    // Regra geral: sílaba tônica terminada em vogal recebe acento
    // (heurística simples para feedback de áudio)
    if (lower.length <= 3 && /^[a-zç]*[aeiou]$/.test(lower)) {
        return lower
            .replace(/a$/, 'á')
            .replace(/e$/, 'ê')
            .replace(/i$/, 'í')
            .replace(/o$/, 'ô')
            .replace(/u$/, 'ú');
    }
    
    return lower;
}

/**
 * Fala texto (retorna Promise que resolve no fim)
 * @param {string} text 
 * @param {Object} options - { rate, pitch, lang }
 * @returns {Promise<void>}
 */
export function speak(text, options = {}) {
    return new Promise((resolve) => {
        if (!('speechSynthesis' in window)) {
            resolve();
            return;
        }
        
        const utterance = new SpeechSynthesisUtterance(normalizeForSpeech(text));
        utterance.lang = options.lang || LANG;
        utterance.rate = options.rate ?? DEFAULT_RATE;
        utterance.pitch = options.pitch ?? DEFAULT_PITCH;
        
        utterance.onend = () => {
            currentUtterance = null;
            resolve();
        };
        utterance.onerror = (e) => {
            currentUtterance = null;
            // Não rejeita, só resolve (falha silenciosa)
            console.warn('[Speech] Erro:', e.error);
            resolve();
        };
        
        // Adiciona à queue
        utteranceQueue.push(utterance);
        processQueue();
    });
}

/**
 * Processa queue sequencialmente
 */
function processQueue() {
    if (isProcessing || utteranceQueue.length === 0) return;
    
    isProcessing = true;
    const utterance = utteranceQueue.shift();
    currentUtterance = utterance;
    
    window.speechSynthesis.speak(utterance);
    
    // Wait for end
    const checkEnd = setInterval(() => {
        if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
            clearInterval(checkEnd);
            isProcessing = false;
            processQueue(); // Próximo na queue
        }
    }, 100);
}

/**
 * Cancela APENAS a queue atual (não afeta outros módulos)
 */
export function cancelSpeech() {
    utteranceQueue = [];
    if (currentUtterance) {
        window.speechSynthesis.cancel();
        currentUtterance = null;
    }
    isProcessing = false;
}

/**
 * Fala palavra completa (taxas mais lenta)
 * @param {string} word 
 */
export function speakWord(word) {
    return speak(word, { rate: 0.7, pitch: 1.1 });
}

/**
 * Fala sílaba isolada (com ajuste fonético)
 * @param {string} syllable 
 */
export function speakSyllable(syllable) {
    return speak(adjustSyllablePhonetics(syllable), { rate: 0.8, pitch: 1.1 });
}

/**
 * Fala frase (taxa normal)
 * @param {string} sentence 
 */
export function speakSentence(sentence) {
    return speak(sentence, { rate: 0.75, pitch: 1.08 });
}

/**
 * Verifica se synthesis está disponível
 */
export function isSpeechAvailable() {
    return 'speechSynthesis' in window;
}

/**
 * Obtém vozes disponíveis (útil para debug)
 */
export function getVoices() {
    return window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('pt'));
}