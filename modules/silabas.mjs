/**
 * Silabando - Módulo 1: Montar Palavras (ES Module)
 * 
 * Organiza sílabas embaralhadas para formar a palavra da imagem
 */

import { 
    obterPalavrasPorNivel, 
    obterDistratoresPorNivel, 
    obterDicionarioPalavras 
} from '/Silabando/data/words.mjs';
import { loadState, saveState, incrementScore, markModuleCompleted, onStorageChange } from '/Silabando/core/storage.mjs';
import { playSuccessSound, playErrorSound, playClickSound } from '/Silabando/core/audio.mjs';
import { speakWord, speakSyllable, cancelSpeech } from '/Silabando/core/speech.mjs';
import { createRocket } from '/Silabando/components/Rocket.mjs';
import { createHearts } from '/Silabando/components/Hearts.mjs';
import { createWordBank } from '/Silabando/components/WordBank.mjs';
import { createSlotGrid } from '/Silabando/components/SlotGrid.mjs';

/** Estado do módulo */
let state = {
    level: null,           // 1, 2, 3, 'todos'
    targetScore: 5,
    currentScore: 0,
    currentWord: '',
    targetSyllables: [],
    bankSyllables: [],
    wordQueue: [],
    attemptsLeft: 3,
    isCooldown: false,
    isSuccess: false,
    showCorrect: false,
    shakeError: false,
    lastMoveTime: 0
};

/** Elementos DOM */
let elements = {};

/** Componentes */
let rocket = null;
let hearts = null;
let wordBank = null;
let slotGrid = null;

/** Dicionário completo para fallback */
const FULL_DICTIONARY = obterDicionarioPalavras('todos');

/**
 * Inicializa módulo
 */
export async function init(config = {}) {
    const { container } = config;
    
    if (!container) {
        console.error('[Silabas] Container obrigatório');
        return;
    }
    
    // Cacheia elementos
    cacheElements(container);
    
    // Carrega estado persistido
    loadPersistedState();
    
    // Inicializa componentes
    initComponents();
    
    // Event listeners
    bindEvents();
    
    // Se não tem nível, mostra seletor
    if (!state.level) {
        showLevelSelector();
    } else {
        loadRandomWord();
    }
    
    // Sync entre abas
    onStorageChange(handleStorageChange);
    
    return { destroy: cleanup };
}

/**
 * Cacheia referências DOM
 */
function cacheElements(container) {
    elements = {
        container,
        levelScreen: container.querySelector('#level-screen'),
        victoryScreen: container.querySelector('#victory-screen'),
        gameContainer: container.querySelector('#game-container'),
        heartsContainer: container.querySelector('#hearts-container'),
        emojiDisplay: container.querySelector('#emoji-display'),
        slotsContainer: container.querySelector('#slots-container'),
        checkBtn: container.querySelector('#check-btn'),
        bankContainer: container.querySelector('#bank-container'),
        rocketDesktop: container.querySelector('#rocket-desktop'),
        rocketMobile: container.querySelector('#rocket-mobile'),
        rocketTargetDesktop: container.querySelector('#rocket-target-desktop'),
        rocketTargetMobile: container.querySelector('#rocket-target-mobile'),
        headerPlayerName: container.querySelector('#header-player-name'),
        playerNameDisplay: container.querySelector('#player-name-display'),
        wordInput: container.querySelector('#word-input'),
        activeLevelLabel: container.querySelector('#active-level-label'),
        ideasContainer: container.querySelector('#ideas-container'),
        speakBtn: container.querySelector('#speak-btn')
    };
}

/**
 * Carrega estado do localStorage
 */
function loadPersistedState() {
    const saved = loadState();
    
    state.targetScore = saved.silabasTarget || 5;
    state.currentScore = saved.silabasScore || 0;
    state.level = saved.silabasLevel || null;
    
    // Atualiza UI
    if (elements.rocketTargetDesktop) elements.rocketTargetDesktop.textContent = state.targetScore;
    if (elements.rocketTargetMobile) elements.rocketTargetMobile.textContent = state.targetScore;
    if (elements.activeLevelLabel) {
        const labels = { 1: 'Nível 1: Canônico', 2: 'Nível 2: Complexo', 3: 'Nível 3: Irregular', todos: 'Nível: Todos' };
        elements.activeLevelLabel.textContent = labels[state.level] || 'Nível: Todos';
    }
}

/**
 * Inicializa componentes visuais
 */
function initComponents() {
    // Foguete
    rocket = createRocket({
        container: elements.rocketDesktop?.parentElement || elements.container,
        theme: 'orange',
        target: state.targetScore,
        current: state.currentScore,
        size: 'normal'
    });
    
    // Corações
    hearts = createHearts({
        container: elements.heartsContainer,
        max: 3,
        color: 'red',
        size: 'normal'
    });
    
    // Banco de sílabas
    wordBank = createWordBank({
        container: elements.bankContainer,
        theme: 'orange',
        pieces: [],
        onPieceClick: handlePieceClick,
        onPieceDragStart: handlePieceDragStart,
        onPieceInteract: handlePieceInteract,
        emptyMessage: 'Arraste ou clique nas sílabas!',
        fullMessage: 'Tudo pronto! Clique em Conferir.'
    });
    
    // Grid de slots
    slotGrid = createSlotGrid({
        container: elements.slotsContainer,
        theme: 'orange',
        count: 0, // Será definido por palavra
        pieces: [],
        onSlotClick: handleSlotClick,
        onSlotDrop: handleSlotDrop,
        onPieceDragStart: handleSlotPieceDragStart,
        orientation: 'wrap'
    });
}

/**
 * Bind eventos globais
 */
function bindEvents() {
    // Botão conferir
    elements.checkBtn?.addEventListener('click', checkWord);
    
    // Input palavra manual
    elements.wordInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleManualWord();
    });
    
    // Botão falar
    elements.speakBtn?.addEventListener('click', speakCurrentWord);
    
    // Seletor de nível
    elements.levelScreen?.querySelectorAll('[onclick^="startWithLevel"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const level = btn.onclick.toString().match(/startWithLevel\((.+)\)/);
            if (level) startWithLevel(eval(level[1]));
        });
    });
    
    // Botão trocar nível
    container.querySelector('[onclick="openLevelSelector"]')?.addEventListener('click', openLevelSelector);
    
    // Botão palavra aleatória
    container.querySelector('[onclick="loadRandomWord"]')?.addEventListener('click', loadRandomWord);
    
    // Botão tela cheia
    container.querySelector('[onclick="toggleFullscreen"]')?.addEventListener('click', toggleFullscreen);
    
    // Botão voltar menu
    container.querySelector('a[href="index.html"]')?.addEventListener('click', (e) => {
        savePersistedState();
    });
}

/**
 * Mostra seletor de nível
 */
function showLevelSelector() {
    elements.levelScreen?.classList.remove('hidden');
    elements.levelScreen?.classList.add('flex');
    elements.gameContainer?.classList.add('hidden');
}

/**
 * Inicia com nível selecionado
 */
function startWithLevel(level) {
    state.level = level;
    state.wordQueue = [];
    
    if (elements.activeLevelLabel) {
        const labels = { 1: 'Nível 1: Canônico', 2: 'Nível 2: Complexo', 3: 'Nível 3: Irregular', todos: 'Nível: Todos' };
        elements.activeLevelLabel.textContent = labels[level] || 'Nível: Todos';
    }
    
    elements.levelScreen?.classList.add('hidden');
    elements.levelScreen?.classList.remove('flex');
    elements.gameContainer?.classList.remove('hidden');
    
    savePersistedState();
    renderIdeas();
    loadRandomWord();
}

/**
 * Abre seletor de nível (mid-game)
 */
function openLevelSelector() {
    showLevelSelector();
}

/**
 * Carrega palavra aleatória
 */
function loadRandomWord() {
    if (!state.level) {
        showLevelSelector();
        return;
    }
    
    clearCooldown();
    
    const nextWord = getNextWordFromQueue();
    loadWord(nextWord);
}

/**
 * Carrega palavra específica
 */
function loadWord(word) {
    if (!word) return;
    
    clearCooldown();
    const cleanWord = word.trim().toLowerCase();
    state.currentWord = cleanWord;
    
    // Busca no dicionário
    const entry = FULL_DICTIONARY[cleanWord];
    const syllables = entry?.syllables || splitSyllablesFallback(cleanWord);
    
    state.targetSyllables = syllables;
    state.emoji = entry?.emoji || '🧩';
    
    // Cria peças do banco
    const baseTime = Date.now();
    let pieces = syllables.map((text, i) => ({
        id: `${text}-${i}-${baseTime}-${Math.random().toString(36).substring(2, 6)}`,
        text,
        playCount: 0
    }));
    
    // Adiciona distratores
    const availableDistractors = getActiveDistractors().filter(d => !syllables.includes(d));
    const numDistractors = Math.random() > 0.5 ? 2 : 1;
    for (let i = 0; i < numDistractors; i++) {
        if (availableDistractors.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableDistractors.length);
            const dist = availableDistractors.splice(randomIndex, 1)[0];
            pieces.push({
                id: `dist-${dist}-${i}-${baseTime}-${Math.random().toString(36).substring(2, 6)}`,
                text: dist,
                playCount: 0
            });
        }
    }
    
    // Embaralha
    state.bankSyllables = shuffleArray(pieces);
    
    // Reset estado
    state.isSuccess = false;
    state.showCorrect = false;
    state.isCooldown = false;
    state.shakeError = false;
    state.attemptsLeft = 3;
    
    // Atualiza componentes
    hearts?.reset();
    slotGrid?.render(); // Re-renderiza com nova contagem
    
    // Atualiza UI
    if (elements.emojiDisplay) elements.emojiDisplay.textContent = state.emoji;
    if (elements.slotsContainer) updateSlotsUI();
    wordBank?.setPieces(state.bankSyllables);
    
    announceAria(`Nova palavra com ${syllables.length} sílabas.`);
}

/**
 * Atualiza UI dos slots
 */
function updateSlotsUI() {
    if (!elements.slotsContainer) return;
    
    // Reconfigura slotGrid com nova contagem
    const count = state.targetSyllables.length;
    
    // Recria slots vazios
    const emptyPieces = new Array(count).fill(null);
    
    slotGrid = createSlotGrid({
        container: elements.slotsContainer,
        theme: 'orange',
        count,
        pieces: emptyPieces,
        onSlotClick: handleSlotClick,
        onSlotDrop: handleSlotDrop,
        onPieceDragStart: handleSlotPieceDragStart,
        orientation: 'wrap'
    });
}

/**
 * Obtém próxima palavra da queue (sem repetição)
 */
function getNextWordFromQueue() {
    if (state.wordQueue.length === 0) {
        const words = obterPalavrasPorNivel(state.level).map(item => item.word);
        state.wordQueue = shuffleArray(words);
        
        // Evita repetir palavra atual
        if (state.currentWord && state.wordQueue.length > 1) {
            const lastIdx = state.wordQueue.length - 1;
            if (state.wordQueue[lastIdx] === state.currentWord) {
                [state.wordQueue[0], state.wordQueue[lastIdx]] = [state.wordQueue[lastIdx], state.wordQueue[0]];
            }
        }
    }
    return state.wordQueue.pop();
}

/**
 * Distratores do nível ativo
 */
function getActiveDistractors() {
    return obterDistratoresPorNivel(state.level);
}

/**
 * Fallback de silabificação (regex melhorada)
 */
function splitSyllablesFallback(word) {
    const cleanWord = word.trim().toLowerCase();
    if (FULL_DICTIONARY[cleanWord]) return [...FULL_DICTIONARY[cleanWord].syllables];
    
    // Regex que captura sílabas PT-BR (inclui dígrafos, encontros, CVC)
    const regex = /([bcdfghjklmnpqrstvwxyzç]*(?:[aeiouáéíóúãõâêîôû]+(?:[mnsrz](?![aeiouáéíóúãõâêîôû]))?))/gi;
    const matches = cleanWord.match(regex);
    if (matches && matches.join('') === cleanWord) return matches;
    
    // Fallback final: chunks de 2
    const chunks = [];
    for (let i = 0; i < cleanWord.length; i += 2) chunks.push(cleanWord.substring(i, i + 2));
    return chunks;
}

/**
 * Embaralha array (Fisher-Yates)
 */
function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/* =========================================================================
   INTERAÇÕES PEÇAS
   ========================================================================= */

function handlePieceClick(piece, el) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    moveBankToSlot(piece);
}

function handlePieceDragStart(piece, el) {
    if (state.isCooldown) return;
    // Drag ghost criado pelo WordBank
}

function handlePieceInteract(piece, domElement) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    
    if (piece.playCount === undefined) piece.playCount = 0;
    
    if (piece.playCount < 3) {
        piece.playCount++;
        speakSyllable(piece.text);
        
        // Atualiza dots visuais
        wordBank?.updatePieceDots(piece.id, piece.playCount);
    }
}

function handleSlotClick(index, piece) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    if (piece) moveSlotToBank(index);
}

function handleSlotDrop(index, e) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    // Drop será tratado pelo moveBankToSlot via drag ghost
}

function handleSlotPieceDragStart(piece, slotEl, e) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    // Drag ghost criado pelo SlotGrid
}

/**
 * Move peça do banco para slot
 */
function moveBankToSlot(piece, targetIndex = null) {
    if (!piece || state.isSuccess || state.isCooldown || state.showCorrect) return;
    
    const now = Date.now();
    if (now - state.lastMoveTime < 250) return;
    state.lastMoveTime = now;
    
    // Remove do banco
    const bankIdx = state.bankSyllables.findIndex(p => p.id === piece.id);
    if (bankIdx === -1) return;
    if (slotGrid.pieces.some(s => s && s.id === piece.id)) return;
    
    state.bankSyllables.splice(bankIdx, 1);
    
    // Encontra slot alvo
    let idx = targetIndex;
    if (idx === null || slotGrid.pieces[idx] !== null) {
        idx = slotGrid.pieces.findIndex(s => s === null);
    }
    if (idx === -1) {
        state.bankSyllables.push(piece); // Devolve
        return;
    }
    
    // Coloca no slot
    slotGrid.setPiece(idx, piece);
    wordBank.removePiece(piece.id);
    
    // Toca áudio
    handlePieceInteract(piece);
    
    // Atualiza botão conferir
    updateCheckButton();
}

/**
 * Move peça do slot para banco
 */
function moveSlotToBank(index) {
    if (state.isSuccess || state.isCooldown || state.showCorrect) return;
    
    const piece = slotGrid.getPiece(index);
    if (!piece) return;
    
    slotGrid.removePiece(index);
    wordBank.addPiece(piece);
    
    // Toca áudio
    handlePieceInteract(piece);
    
    updateCheckButton();
}

/* =========================================================================
   VALIDAÇÃO
   ========================================================================= */

function checkWord() {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    if (!slotGrid.isFull()) return;
    
    state.isCooldown = true;
    updateCheckButton();
    
    const formedWord = slotGrid.pieces.map(p => p?.text || '').join('');
    const targetWord = state.currentWord;
    
    // Fala palavra formada
    speakWord(formedWord).then(() => {
        validateWord(formedWord, targetWord);
    });
}

function validateWord(formed, target) {
    if (formed.toLowerCase() === target.toLowerCase()) {
        handleWin();
    } else {
        handleError();
    }
}

function handleWin() {
    state.isCooldown = false;
    state.isSuccess = true;
    
    playSuccessSound();
    triggerConfetti();
    
    state.currentScore++;
    savePersistedState();
    rocket?.update(state.currentScore, state.targetScore);
    
    announceAria("Parabéns! Palavra correta.");
    
    if (state.currentScore >= state.targetScore) {
        markModuleCompleted('silabas');
        rocket?.launch();
        
        setTimeout(() => {
            showVictory();
        }, 1500);
    } else {
        startCooldown(5);
    }
    
    render();
}

function handleError() {
    playErrorSound();
    state.shakeError = true;
    state.attemptsLeft--;
    
    // Shake no card
    if (elements.container) elements.container.classList.add('animate-shake');
    setTimeout(() => elements.container?.classList.remove('animate-shake'), 400);
    
    announceAria("Resposta incorreta. Tente novamente.");
    
    if (state.attemptsLeft <= 0) {
        // Mostra correta
        setTimeout(() => {
            state.shakeError = false;
            state.showCorrect = true;
            showCorrectWord();
            startCooldown(5);
        }, 800);
    } else {
        // Devolve peças ao banco
        setTimeout(() => {
            state.shakeError = false;
            const pieces = slotGrid.pieces.filter(p => p !== null);
            pieces.forEach(p => wordBank.addPiece(p));
            slotGrid.render();
            state.isCooldown = false;
            updateCheckButton();
        }, 2000);
    }
    
    hearts?.set(state.attemptsLeft, true);
    render();
}

function showCorrectWord() {
    // Preenche slots com sílabas corretas
    state.targetSyllables.forEach((text, i) => {
        const piece = {
            id: `correct-${i}`,
            text,
            playCount: 3
        };
        slotGrid.setPiece(i, piece);
    });
    wordBank.clear();
    speakCurrentWord();
}

function startCooldown(seconds) {
    let left = seconds;
    wordBank.showMessage(`Próxima em ${left}s...`);
    
    const interval = setInterval(() => {
        left--;
        if (left > 0) {
            wordBank.showMessage(`Próxima em ${left}s...`);
        } else {
            clearInterval(interval);
            loadRandomWord();
        }
    }, 1000);
    
    state.cooldownInterval = interval;
}

function clearCooldown() {
    if (state.cooldownInterval) {
        clearInterval(state.cooldownInterval);
        state.cooldownInterval = null;
    }
}

/* =========================================================================
   UI HELPERS
   ========================================================================= */

function updateCheckButton() {
    const isFull = slotGrid.isFull();
    const btn = elements.checkBtn;
    if (!btn) return;
    
    if (isFull && !state.isCooldown && !state.isSuccess && !state.showCorrect) {
        btn.disabled = false;
        btn.className = "px-6 sm:px-8 py-2 sm:py-2.5 rounded-xl font-bold text-base sm:text-lg text-white shadow-md transition-all flex items-center gap-2 bg-blue-500 hover:bg-blue-600 active:scale-95 shadow-blue-200";
    } else {
        btn.disabled = true;
        btn.className = "px-6 sm:px-8 py-2 sm:py-2.5 rounded-xl font-bold text-base sm:text-lg text-white shadow-md transition-all flex items-center gap-2 bg-gray-300 cursor-not-allowed shadow-none text-gray-100";
    }
}

function renderIdeas() {
    if (!elements.ideasContainer) return;
    
    const words = obterPalavrasPorNivel(state.level).slice(0, 6);
    const html = words.map(w => `
        <button onclick="loadWord('${w.word}')" class="bg-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-sm border border-gray-200 text-xs font-semibold hover:border-orange-300 hover:text-orange-600 transition-colors flex items-center gap-1.5 active:scale-95">
            <span class="text-sm sm:text-base leading-none">${w.emoji}</span> ${w.word}
        </button>
    `).join('');
    
    elements.ideasContainer.innerHTML = `
        <span class="text-[10px] font-bold text-gray-400 flex items-center gap-1"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 0 1-8-8 8 8 0 0 1 8-8z"/><path d="M12 6v6l4 2"/></svg> IDEIAS:</span>
        ${html}
    `;
}

function showVictory() {
    elements.victoryScreen?.classList.remove('hidden');
    elements.victoryScreen?.classList.add('flex');
    
    const nameEl = elements.victoryScreen?.querySelector('#victory-name');
    const targetEl = elements.victoryScreen?.querySelector('#victory-target');
    if (nameEl) nameEl.textContent = `${getPlayerAvatar()} ${getPlayerName()}`;
    if (targetEl) targetEl.textContent = state.targetScore;
    
    speakWord(`Parabéns ${getPlayerName()}! Você ganhou um prêmio!`);
    triggerConfetti();
}

function getPlayerName() {
    const saved = loadState();
    return saved.name || 'Jogador';
}

function getPlayerAvatar() {
    const saved = loadState();
    return saved.avatar || '🦁';
}

function speakCurrentWord() {
    speakWord(state.currentWord);
}

function handleManualWord() {
    const input = elements.wordInput;
    if (input?.value) {
        loadWord(input.value);
        input.value = '';
    }
}

function announceAria(text) {
    const announcer = document.getElementById('aria-announcer');
    if (announcer) announcer.textContent = text;
}

function triggerConfetti() {
    if (window.confetti) {
        confetti({ 
            particleCount: 150, 
            spread: 70, 
            origin: { y: 0.6 }, 
            colors: ['#f97316', '#3b82f6', '#10b981', '#f59e0b'] 
        });
    }
}

function savePersistedState() {
    saveState({
        silabasScore: state.currentScore,
        silabasTarget: state.targetScore,
        silabasLevel: state.level
    });
}

function handleStorageChange(newState) {
    if (newState.silabasScore !== undefined) state.currentScore = newState.silabasScore;
    if (newState.silabasTarget !== undefined) state.targetScore = newState.silabasTarget;
    if (newState.silabasLevel !== undefined) state.level = newState.silabasLevel;
    rocket?.update(state.currentScore, state.targetScore);
}

function toggleFullscreen() {
    const doc = document.documentElement;
    const isFull = document.fullscreenElement || document.webkitFullscreenElement;
    
    if (!isFull) {
        (doc.requestFullscreen || doc.webkitRequestFullscreen)?.call(doc).catch(() => {
            alert("Pressione F11 para tela cheia");
        });
    } else {
        (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    }
}

function cleanup() {
    clearCooldown();
    cancelSpeech();
    rocket?.destroy();
    hearts?.destroy();
    wordBank?.destroy();
    slotGrid?.destroy();
}

/* =========================================================================
   AUTO-INIT (se script carregado direto no HTML)
   ========================================================================= */
if (typeof window !== 'undefined' && document.currentScript?.src?.includes('silabas.js')) {
    document.addEventListener('DOMContentLoaded', () => {
        init({ container: document.body });
    });
}