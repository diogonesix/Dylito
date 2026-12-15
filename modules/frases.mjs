/**
 * Silabando - Módulo 4: Formar Frases (ES Module)
 * 
 * Ordena palavras para formar frase que descreve a cena
 */

import { loadState, saveState, incrementScore, markModuleCompleted, onStorageChange } from '/Silabando/core/storage.mjs';
import { playSuccessSound, playErrorSound } from '/Silabando/core/audio.mjs';
import { speakWord, cancelSpeech } from '/Silabando/core/speech.mjs';
import { createRocket } from '/Silabando/components/Rocket.mjs';
import { createHearts } from '/Silabando/components/Hearts.mjs';
import { createWordBank } from '/Silabando/components/WordBank.mjs';
import { createSlotGrid } from '/Silabando/components/SlotGrid.mjs';

const DEFAULT_TARGET = 5;

const SENTENCES_DB = [
    { scene: '🐱🥛', words: ['O', 'gato', 'bebe', 'leite.'], distractors: ['come', 'bola'] },
    { scene: '🐶🦴', words: ['O', 'cachorro', 'rói', 'o', 'osso.'], distractors: ['gato', 'voa'] },
    { scene: '🐵🍌', words: ['O', 'macaco', 'come', 'banana.'], distractors: ['peixe', 'nada'] },
    { scene: '🐟🌊', words: ['O', 'peixe', 'nada', 'no', 'mar.'], distractors: ['corre', 'céu'] },
    { scene: '👦⚽', words: ['O', 'menino', 'chuta', 'a', 'bola.'], distractors: ['menina', 'livro'] },
    { scene: '👧📖', words: ['A', 'menina', 'lê', 'o', 'livro.'], distractors: ['come', 'sapo'] },
    { scene: '☀️🌸', words: ['O', 'sol', 'brilha', 'no', 'céu.'], distractors: ['lua', 'chove'] },
    { scene: '🐸💧', words: ['O', 'sapo', 'pula', 'na', 'lagoa.'], distractors: ['pato', 'voa'] },
    { scene: '🐝🌻', words: ['A', 'abelha', 'voa', 'na', 'flor.'], distractors: ['formiga', 'nada'] },
    { scene: '🚀🌙', words: ['O', 'foguete', 'vai', 'para', 'a', 'lua.'], distractors: ['carro', 'mar'] },
    { scene: '🦆🏞️', words: ['O', 'pato', 'nada', 'no', 'lago.'], distractors: ['urso', 'dorme'] },
    { scene: '🐻🍯', words: ['O', 'urso', 'gosta', 'de', 'mel.'], distractors: ['lobo', 'sal'] },
    { scene: '🚗🛣️', words: ['O', 'carro', 'anda', 'na', 'estrada.'], distractors: ['barco', 'nuvem'] },
    { scene: '👶🍼', words: ['O', 'bebê', 'toma', 'mamadeira.'], distractors: ['vovô', 'café'] },
    { scene: '🎂🎈', words: ['O', 'bolo', 'está', 'na', 'festa.'], distractors: ['sopa', 'escola'] },
    { scene: '🐢🌿', words: ['A', 'tartaruga', 'anda', 'devagar.'], distractors: ['corre', 'rápido'] },
    { scene: '🐦🌳', words: ['O', 'pássaro', 'canta', 'na', 'árvore.'], distractors: ['peixe', 'pedra'] },
    { scene: '🌧️☔', words: ['A', 'chuva', 'molha', 'a', 'terra.'], distractors: ['seca', 'fogo'] }
];

let state = {
    targetScore: DEFAULT_TARGET,
    currentScore: 0,
    currentItem: null,
    sentenceQueue: [],
    targetWords: [],
    bankWords: [],
    slots: [],
    attemptsLeft: 3,
    isCooldown: false,
    showCorrect: false,
    isSuccess: false,
    shakeError: false,
    lastMoveTime: 0
};

let elements = {};
let rocket = null;
let hearts = null;
let wordBank = null;
let slotGrid = null;

export async function init(config = {}) {
    const { container } = config;
    if (!container) return;
    
    cacheElements(container);
    loadPersistedState();
    initComponents();
    bindEvents();
    onStorageChange(handleStorageChange);
    
    loadRandomSentence();
    
    return { destroy: cleanup };
}

function cacheElements(container) {
    elements = {
        container,
        victoryScreen: container.querySelector('#victory-screen'),
        gameCard: container.querySelector('#game-card'),
        heartsContainer: container.querySelector('#hearts-container'),
        sceneDisplay: container.querySelector('#scene-display'),
        slotsContainer: container.querySelector('#slots-container'),
        checkBtn: container.querySelector('#check-btn'),
        bankContainer: container.querySelector('#bank-container'),
        rocketDesktop: container.querySelector('#rocket-desktop'),
        rocketMobile: container.querySelector('#rocket-mobile'),
        rocketTargetDesktop: container.querySelector('#rocket-target-desktop'),
        rocketTargetMobile: container.querySelector('#rocket-target-mobile'),
        headerPlayerName: container.querySelector('#header-player-name'),
        playerNameDisplay: container.querySelector('#player-name-display'),
        scoreCounter: container.querySelector('#score-counter-mobile'),
        targetCounter: container.querySelector('#target-counter-mobile'),
        speakBtn: container.querySelector('#speak-btn')
    };
}

function loadPersistedState() {
    const saved = loadState();
    state.targetScore = saved.frasesTarget || DEFAULT_TARGET;
    state.currentScore = saved.frasesScore || 0;
    
    if (elements.rocketTargetDesktop) elements.rocketTargetDesktop.textContent = state.targetScore;
    if (elements.rocketTargetMobile) elements.rocketTargetMobile.textContent = state.targetScore;
    if (elements.targetCounter) elements.targetCounter.textContent = state.targetScore;
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
}

function initComponents() {
    rocket = createRocket({
        container: elements.rocketDesktop?.parentElement || elements.container,
        theme: 'emerald',
        target: state.targetScore,
        current: state.currentScore
    });
    
    hearts = createHearts({
        container: elements.heartsContainer,
        max: 3,
        color: 'red'
    });
    
    wordBank = createWordBank({
        container: elements.bankContainer,
        theme: 'emerald',
        pieces: [],
        onPieceClick: handlePieceClick,
        onPieceDragStart: handlePieceDragStart,
        onPieceInteract: handlePieceInteract,
        emptyMessage: 'Clique ou arraste as palavras!',
        fullMessage: 'Frase completa! Clique em Conferir Frase.'
    });
    
    slotGrid = createSlotGrid({
        container: elements.slotsContainer,
        theme: 'emerald',
        count: 0,
        pieces: [],
        onSlotClick: handleSlotClick,
        onSlotDrop: handleSlotDrop,
        onPieceDragStart: handleSlotPieceDragStart,
        orientation: 'wrap'
    });
}

function bindEvents() {
    elements.speakBtn?.addEventListener('click', speakTargetSentence);
    elements.checkBtn?.addEventListener('click', checkSentence);
    container.querySelector('[onclick="loadRandomSentence"]')?.addEventListener('click', loadRandomSentence);
    container.querySelector('[onclick="toggleFullscreen"]')?.addEventListener('click', toggleFullscreen);
    container.querySelector('a[href="index.html"]')?.addEventListener('click', () => savePersistedState());
}

function getPlayerName() { return loadState().name || 'Jogador'; }
function getPlayerAvatar() { return loadState().avatar || '🦁'; }
function getPlayerDisplayLabel() { return `${getPlayerAvatar()} ${getPlayerName()}`; }

function savePersistedState() {
    saveState({ frasesScore: state.currentScore, frasesTarget: state.targetScore });
}

function loadRandomSentence() {
    clearCooldown();
    
    if (state.sentenceQueue.length === 0) {
        state.sentenceQueue = shuffleArray(SENTENCES_DB);
        if (state.currentItem && state.sentenceQueue.length > 1) {
            const lastIdx = state.sentenceQueue.length - 1;
            if (state.sentenceQueue[lastIdx].scene === state.currentItem.scene) {
                [state.sentenceQueue[0], state.sentenceQueue[lastIdx]] = [state.sentenceQueue[lastIdx], state.sentenceQueue[0]];
            }
        }
    }
    
    const nextItem = state.sentenceQueue.pop();
    state.currentItem = nextItem;
    state.targetWords = [...nextItem.words];
    
    const baseTime = Date.now();
    let pieces = nextItem.words.map((text, i) => ({
        id: `word-${i}-${baseTime}-${Math.random().toString(36).substring(2, 6)}`,
        text,
        playCount: 0
    }));
    
    const distractors = [...nextItem.distractors];
    const numDistractors = distractors.length > 1 && Math.random() > 0.4 ? 2 : 1;
    for (let i = 0; i < numDistractors; i++) {
        if (distractors.length > 0) {
            const idx = Math.floor(Math.random() * distractors.length);
            const dist = distractors.splice(idx, 1)[0];
            pieces.push({
                id: `dist-${i}-${baseTime}-${Math.random().toString(36).substring(2, 6)}`,
                text: dist,
                playCount: 0
            });
        }
    }
    
    state.bankWords = shuffleArray(pieces);
    state.slots = new Array(nextItem.words.length).fill(null);
    state.attemptsLeft = 3;
    state.isCooldown = false;
    state.showCorrect = false;
    state.isSuccess = false;
    state.shakeError = false;
    
    hearts?.reset();
    render();
    announceAria(`Nova cena apresentada. Ordene as ${nextItem.words.length} palavras para formar a frase.`);
}

function render() {
    if (elements.sceneDisplay) elements.sceneDisplay.textContent = state.currentItem?.scene || '🐱🥛';
    
    // Slots
    if (elements.slotsContainer) {
        slotGrid = createSlotGrid({
            container: elements.slotsContainer,
            theme: 'emerald',
            count: state.targetWords.length,
            pieces: state.slots,
            onSlotClick: handleSlotClick,
            onSlotDrop: handleSlotDrop,
            onPieceDragStart: handleSlotPieceDragStart,
            orientation: 'wrap'
        });
    }
    
    // Banco
    wordBank?.setPieces(state.bankWords);
    
    // Botão conferir
    updateCheckButton();
    
    // Corações
    hearts?.set(state.attemptsLeft);
    
    // Shake
    if (elements.gameCard) {
        if (state.shakeError) elements.gameCard.classList.add('animate-shake');
        else elements.gameCard.classList.remove('animate-shake');
    }
}

function updateCheckButton() {
    const isFull = state.slots.every(s => s !== null) && state.slots.length > 0;
    if (elements.checkBtn) {
        if (isFull && !state.isCooldown && !state.isSuccess && !state.showCorrect) {
            elements.checkBtn.disabled = false;
            elements.checkBtn.className = "px-6 sm:px-8 py-2 sm:py-2.5 rounded-xl font-bold text-base sm:text-lg text-white shadow-md transition-all flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-emerald-200";
        } else {
            elements.checkBtn.disabled = true;
            elements.checkBtn.className = "px-6 sm:px-8 py-2 sm:py-2.5 rounded-xl font-bold text-base sm:text-lg text-white shadow-md transition-all flex items-center gap-2 bg-gray-300 cursor-not-allowed shadow-none text-gray-100";
        }
    }
}

function handlePieceClick(piece) { if (!state.isCooldown && !state.isSuccess && !state.showCorrect) moveBankToSlot(piece); }
function handlePieceDragStart(piece) { /* ghost criado pelo WordBank */ }
function handlePieceInteract(piece, el) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    if (piece.playCount === undefined) piece.playCount = 0;
    if (piece.playCount < 3) {
        piece.playCount++;
        const clean = piece.text.replace(/[.!?]/g, '');
        speakWord(clean);
        wordBank?.updatePieceDots(piece.id, piece.playCount);
    }
}

function handleSlotClick(index, piece) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    if (piece) moveSlotToBank(index);
}

function handleSlotDrop(index) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    // Tratado por moveBankToSlot
}

function handleSlotPieceDragStart(piece) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
}

function moveBankToSlot(piece, targetIndex = null) {
    if (!piece || state.isSuccess || state.isCooldown || state.showCorrect) return;
    
    const now = Date.now();
    if (now - state.lastMoveTime < 250) return;
    state.lastMoveTime = now;
    
    const bankIdx = state.bankWords.findIndex(p => p.id === piece.id);
    if (bankIdx === -1) return;
    if (state.slots.some(s => s && s.id === piece.id)) return;
    
    handlePieceInteract(piece);
    state.bankWords.splice(bankIdx, 1);
    
    let idx = targetIndex;
    if (idx === null || state.slots[idx] !== null) {
        idx = state.slots.findIndex(s => s === null);
    }
    if (idx === -1) { state.bankWords.push(piece); return; }
    
    state.slots[idx] = piece;
    render();
}

function moveSlotToBank(index) {
    if (state.isSuccess || state.isCooldown || state.showCorrect) return;
    
    const now = Date.now();
    if (now - state.lastMoveTime < 250) return;
    state.lastMoveTime = now;
    
    const piece = state.slots[index];
    if (!piece) return;
    
    handlePieceInteract(piece);
    state.slots[index] = null;
    if (!state.bankWords.some(p => p.id === piece.id)) state.bankWords.push(piece);
    render();
}

function checkSentence() {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    if (state.slots.some(s => s === null)) return;
    
    state.isCooldown = true;
    render();
    
    const formed = state.slots.map(s => s.text).join(' ');
    const target = state.targetWords.join(' ');
    
    speakWord(formed).then(() => {
        if (formed === target) handleWin(); else handleError();
    });
}

function handleWin() {
    state.isCooldown = false; state.isSuccess = true;
    playSuccessSound(); triggerConfetti();
    
    state.currentScore++; savePersistedState(); updateRocketVisual();
    announceAria("Parabéns! Frase correta.");
    
    if (state.currentScore >= state.targetScore) {
        markModuleCompleted('frases'); rocket?.launch();
        setTimeout(() => showVictory(), 1500);
    } else { startCooldown(5); }
    render();
}

function handleError() {
    playErrorSound(); state.shakeError = true; state.attemptsLeft--;
    announceAria("A ordem das palavras não está correta. Tente novamente."); render();
    
    if (state.attemptsLeft <= 0) {
        setTimeout(() => {
            state.shakeError = false; state.showCorrect = true;
            state.slots = state.targetWords.map((text, i) => ({ id: `correct-${i}`, text, playCount: 3 }));
            state.bankWords = [];
            speakTargetSentence(); render(); startCooldown(5);
        }, 800);
    } else {
        setTimeout(() => {
            state.shakeError = false;
            const pieces = state.slots.filter(s => s !== null);
            state.bankWords = [...state.bankWords, ...pieces];
            state.slots.fill(null);
            state.isCooldown = false; render();
        }, 2200);
    }
    hearts?.set(state.attemptsLeft, true);
}

function startCooldown(seconds) {
    let left = seconds;
    renderBankMessage(`Próxima cena em ${left}s...`, state.isSuccess);
    const interval = setInterval(() => {
        left--;
        if (left > 0) renderBankMessage(`Próxima cena em ${left}s...`, state.isSuccess);
        else { clearInterval(interval); loadRandomSentence(); }
    }, 1000);
}

function clearCooldown() { /* managed */ }

function showVictory() {
    elements.victoryScreen?.classList.remove('hidden'); elements.victoryScreen?.classList.add('flex');
    const nameEl = elements.victoryScreen?.querySelector('#victory-name');
    const targetEl = elements.victoryScreen?.querySelector('#victory-target');
    if (nameEl) nameEl.textContent = getPlayerDisplayLabel();
    if (targetEl) targetEl.textContent = state.targetScore;
    speakWord(`Parabéns ${getPlayerName()}! Você completou todas as frases!`); triggerConfetti();
}

function getPlayerName() { return loadState().name || 'Jogador'; }
function getPlayerAvatar() { return loadState().avatar || '🦁'; }
function getPlayerDisplayLabel() { return `${getPlayerAvatar()} ${getPlayerName()}`; }

function updateRocketVisual() {
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
    rocket?.update(state.currentScore, state.targetScore);
}

function renderBankMessage(msg, isWin) {
    if (elements.bankContainer) {
        elements.bankContainer.innerHTML = `
            <div class="w-full flex flex-col items-center justify-center animate-pulse py-2 ${isWin ? 'text-emerald-700' : 'text-blue-600'}">
                <div class="flex items-center gap-2">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${isWin ? 'text-emerald-500' : 'text-blue-500'}"><path d="${isWin ? 'M22 11.08V12a10 10 0 1 1-5.93-9.14' : 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 0 1-8-8 8 8 0 0 1 8-8z'}"/></svg>
                    <p class="font-bold text-sm sm:text-base">${isWin ? 'Frase correta!' : 'Observe a ordem correta:'} ${msg}</p>
                </div>
            </div>
        `;
    }
}

function speakTargetSentence() { speakWord(state.targetWords.join(' ')); }
function announceAria(text) { const a = document.getElementById('aria-announcer'); if (a) a.textContent = text; }
function triggerConfetti() { if (window.confetti) confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#10b981', '#3b82f6', '#f59e0b', '#6366f1'] }); }

function toggleFullscreen() {
    const doc = document.documentElement;
    const isFull = document.fullscreenElement || document.webkitFullscreenElement;
    if (!isFull) (doc.requestFullscreen || doc.webkitRequestFullscreen)?.call(doc).catch(() => alert("Pressione F11"));
    else (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
}

function handleStorageChange(newState) {
    if (newState.frasesScore !== undefined) {
        state.currentScore = newState.frasesScore;
        if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
        rocket?.update(state.currentScore, state.targetScore);
    }
}

function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function cleanup() { cancelSpeech(); rocket?.destroy(); hearts?.destroy(); wordBank?.destroy(); slotGrid?.destroy(); }

// Auto-init
if (typeof window !== 'undefined' && document.currentScript?.src?.includes('frases.js')) {
    document.addEventListener('DOMContentLoaded', () => init({ container: document.body }));
}