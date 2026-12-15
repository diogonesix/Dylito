/**
 * Silabando - State Machine Base (ES Module)
 * 
 * Máquina de estados simples para módulos:
 * - Estados: 'idle' | 'playing' | 'cooldown' | 'success' | 'error' | 'victory'
 * - Transições validadas
 * - Observadores (subscribers) para UI reativa
 * - Serialização para localStorage
 */

export const GAME_STATES = {
    IDLE: 'idle',
    PLAYING: 'playing',
    COOLDOWN: 'cooldown',
    SUCCESS: 'success',
    ERROR: 'error',
    VICTORY: 'victory'
};

/** Transições permitidas */
const VALID_TRANSITIONS = {
    [GAME_STATES.IDLE]: [GAME_STATES.PLAYING],
    [GAME_STATES.PLAYING]: [GAME_STATES.COOLDOWN, GAME_STATES.SUCCESS, GAME_STATES.ERROR, GAME_STATES.IDLE],
    [GAME_STATES.COOLDOWN]: [GAME_STATES.PLAYING, GAME_STATES.IDLE, GAME_STATES.VICTORY],
    [GAME_STATES.SUCCESS]: [GAME_STATES.COOLDOWN, GAME_STATES.PLAYING, GAME_STATES.VICTORY],
    [GAME_STATES.ERROR]: [GAME_STATES.PLAYING, GAME_STATES.IDLE],
    [GAME_STATES.VICTORY]: [GAME_STATES.IDLE]
};

/**
 * Cria máquina de estado para um módulo
 * @param {Object} config - { initialState, onChange, persistKey }
 * @returns {Object} API da state machine
 */
export function createStateMachine(config = {}) {
    const { 
        initialState = GAME_STATES.IDLE, 
        onChange = () => {},
        persistKey = null 
    } = config;
    
    let currentState = initialState;
    let previousState = null;
    const subscribers = new Set();
    
    // Carrega do localStorage se persistKey
    if (persistKey) {
        try {
            const saved = localStorage.getItem(persistKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.state && VALID_TRANSITIONS[parsed.state]) {
                    currentState = parsed.state;
                }
            }
        } catch (_) {}
    }
    
    /**
     * Tenta transição de estado
     * @param {string} newState 
     * @returns {boolean} true se transição válida
     */
    function transition(newState) {
        if (!VALID_TRANSITIONS[currentState]?.includes(newState)) {
            console.warn(`[StateMachine] Transição inválida: ${currentState} -> ${newState}`);
            return false;
        }
        
        previousState = currentState;
        currentState = newState;
        
        // Notifica subscribers
        subscribers.forEach(cb => cb(currentState, previousState));
        onChange(currentState, previousState);
        
        // Persiste
        if (persistKey) {
            try {
                localStorage.setItem(persistKey, JSON.stringify({ 
                    state: currentState, 
                    timestamp: Date.now() 
                }));
            } catch (_) {}
        }
        
        return true;
    }
    
    /**
     * Verifica se pode transicionar
     */
    function canTransition(newState) {
        return VALID_TRANSITIONS[currentState]?.includes(newState) ?? false;
    }
    
    /**
     * Subscribe a mudanças
     * @returns {Function} unsubscribe
     */
    function subscribe(callback) {
        subscribers.add(callback);
        return () => subscribers.delete(callback);
    }
    
    /**
     * Reset para estado inicial
     */
    function reset() {
        transition(initialState);
    }
    
    return {
        get state() { return currentState; },
        get previousState() { return previousState; },
        transition,
        canTransition,
        subscribe,
        reset,
        GAME_STATES
    };
}

/**
 * Estado de jogo genérico (score, tentativas, etc)
 * @param {Object} defaults 
 * @returns {Object} reactive state
 */
export function createGameState(defaults = {}) {
    const state = { ...defaults };
    const subscribers = new Set();
    
    function set(key, value) {
        const old = state[key];
        if (old !== value) {
            state[key] = value;
            subscribers.forEach(cb => cb(key, value, old));
        }
    }
    
    function get(key) {
        return state[key];
    }
    
    function subscribe(callback) {
        subscribers.add(callback);
        return () => subscribers.delete(callback);
    }
    
    function toJSON() {
        return { ...state };
    }
    
    return { state, set, get, subscribe, toJSON };
}

/**
 * Combina state machine + game state
 * @param {Object} config 
 * @returns {Object}
 */
export function createModuleState(config = {}) {
    const machine = createStateMachine(config);
    const gameState = createGameState(config.defaults);
    
    return {
        ...machine,
        ...gameState,
        // Helper para transições comuns
        startPlaying() { return machine.transition(GAME_STATES.PLAYING); },
        enterCooldown() { return machine.transition(GAME_STATES.COOLDOWN); },
        handleSuccess() { return machine.transition(GAME_STATES.SUCCESS); },
        handleError() { return machine.transition(GAME_STATES.ERROR); },
        checkVictory() { return machine.transition(GAME_STATES.VICTORY); },
        backToIdle() { return machine.transition(GAME_STATES.IDLE); }
    };
}