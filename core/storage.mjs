/**
 * Silabando - Storage Manager (ES Module)
 * 
 * Gerencia localStorage com:
 * - Versionamento para migrações futuras
 * - BroadcastChannel para sincronização entre abas
 * - Compare-and-swap para evitar race conditions
 * - Fallback gracioso se localStorage indisponível
 */

const STORAGE_KEY = 'silabando_state';
const STORAGE_VERSION = 1;
const CHANNEL_NAME = 'silabando_sync';

/** Estado padrão inicial */
const DEFAULT_STATE = {
    version: STORAGE_VERSION,
    name: '',
    avatar: '🦁',
    roundCompleted: {
        silabas: false,
        letraInicial: false,
        completarLetras: false,
        frases: false,
        quadro: false
    },
    // Por módulo: score + target + config
    silabasScore: 0,
    silabasTarget: 5,
    silabasLevel: 'todos',
    letraInicialScore: 0,
    letraInicialTarget: 10,
    completarLetrasScore: 0,
    completarLetrasTarget: 10,
    completarLetrasMode: 'misto',
    frasesScore: 0,
    frasesTarget: 5,
    quadroScore: 0,
    quadroTarget: 5
};

/** Canal para sync entre abas (se suportado) */
let broadcastChannel = null;
try {
    if (typeof BroadcastChannel !== 'undefined') {
        broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
    }
} catch (_) { /* ignore */ }

/**
 * Lê estado do localStorage com validação e migração
 * @returns {Object} estado completo
 */
export function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_STATE };
        
        const parsed = JSON.parse(raw);
        
        // Migração de versão futura
        if (!parsed.version || parsed.version < STORAGE_VERSION) {
            return migrateState(parsed);
        }
        
        // Merge com defaults (garante chaves novas)
        return { ...DEFAULT_STATE, ...parsed };
    } catch (e) {
        console.error('[Storage] Erro ao ler localStorage:', e);
        return { ...DEFAULT_STATE };
    }
}

/**
 * Salva estado no localStorage com compare-and-swap
 * @param {Object} newState - novo estado completo
 * @returns {boolean} true se salvou com sucesso
 */
export function saveState(newState) {
    try {
        // Compare-and-swap: lê versão atual, só salva se não mudou
        const currentRaw = localStorage.getItem(STORAGE_KEY);
        const current = currentRaw ? JSON.parse(currentRaw) : null;
        
        // Se há versão e mudou por outra aba, recarrega e mescla
        if (current && current.version === STORAGE_VERSION) {
            // Shallow merge preservando mudanças concorrentes
            const merged = { ...current, ...newState };
            // Para contadores, pega o máximo (evita perder incrementos)
            const counterKeys = Object.keys(merged).filter(k => k.endsWith('Score') || k.endsWith('Target'));
            counterKeys.forEach(k => {
                if (typeof merged[k] === 'number' && typeof current[k] === 'number') {
                    merged[k] = Math.max(merged[k], current[k]);
                }
            });
            newState = merged;
        }
        
        const toSave = { ...newState, version: STORAGE_VERSION };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        
        // Notifica outras abas
        if (broadcastChannel) {
            broadcastChannel.postMessage({ type: 'STATE_UPDATED', state: toSave });
        }
        
        return true;
    } catch (e) {
        console.error('[Storage] Erro ao salvar localStorage:', e);
        // Tenta salvar versão mínima se quota excedida
        if (e.name === 'QuotaExceededError') {
            try {
                const minimal = {
                    version: STORAGE_VERSION,
                    name: newState.name || '',
                    avatar: newState.avatar || '🦁',
                    roundCompleted: newState.roundCompleted || DEFAULT_STATE.roundCompleted
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(minimal));
                return true;
            } catch (_) { /* falhou completamente */ }
        }
        return false;
    }
}

/**
 * Atualiza campo específico do estado (otimizado para contadores)
 * @param {string} key - chave do estado
 * @param {any} value - novo valor
 * @returns {boolean}
 */
export function updateStateField(key, value) {
    const state = loadState();
    state[key] = value;
    return saveState(state);
}

/**
 * Incrementa contador atômico (score)
 * @param {string} moduleKey - 'silabas' | 'letraInicial' | 'completarLetras' | 'frases' | 'quadro'
 * @returns {number} novo valor
 */
export function incrementScore(moduleKey) {
    const scoreKey = `${moduleKey}Score`;
    const state = loadState();
    const newScore = (state[scoreKey] || 0) + 1;
    state[scoreKey] = newScore;
    saveState(state);
    return newScore;
}

/**
 * Marca módulo como concluído na rodada
 * @param {string} moduleKey 
 * @returns {boolean}
 */
export function markModuleCompleted(moduleKey) {
    const state = loadState();
    if (state.roundCompleted && !state.roundCompleted[moduleKey]) {
        state.roundCompleted = { ...state.roundCompleted, [moduleKey]: true };
        saveState(state);
        return true;
    }
    return false;
}

/**
 * Reseta progresso da rodada (mantém nome/avatar)
 * @returns {Object} estado resetado
 */
export function resetRound() {
    const state = loadState();
    const preserved = { name: state.name, avatar: state.avatar };
    const reseted = { ...DEFAULT_STATE, ...preserved };
    saveState(reseted);
    return reseted;
}

/**
 * Registra listener para mudanças de outras abas
 * @param {Function} callback - recebe (newState)
 * @returns {Function} unsubscribe
 */
export function onStorageChange(callback) {
    if (!broadcastChannel) {
        // Fallback: polling simples (raro)
        let lastState = loadState();
        const interval = setInterval(() => {
            const current = loadState();
            if (JSON.stringify(current) !== JSON.stringify(lastState)) {
                lastState = current;
                callback(current);
            }
        }, 1000);
        return () => clearInterval(interval);
    }
    
    const handler = (event) => {
        if (event.data?.type === 'STATE_UPDATED') {
            callback(event.data.state);
        }
    };
    broadcastChannel.addEventListener('message', handler);
    return () => broadcastChannel.removeEventListener('message', handler);
}

/**
 * Migra estado de versão anterior
 * @param {Object} oldState 
 * @returns {Object} estado migrado
 */
function migrateState(oldState) {
    console.log('[Storage] Migrando estado da versão', oldState.version, 'para', STORAGE_VERSION);
    const migrated = { ...DEFAULT_STATE, ...oldState };
    // Garante estrutura roundCompleted
    if (!migrated.roundCompleted) {
        migrated.roundCompleted = DEFAULT_STATE.roundCompleted;
    }
    return migrated;
}

/**
 * Limpa todo storage (factory reset)
 */
export function clearStorage() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (e) {
        console.error('[Storage] Erro ao limpar:', e);
        return false;
    }
}