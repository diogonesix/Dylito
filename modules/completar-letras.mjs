/**
 * Silabando - Módulo 3: Completar Letras (ES Module)
 * 
 * Preenche letras omitidas da palavra (vogais, consoantes ou misto)
 */

import { obterPalavrasPorNivel } from '/Silabando/data/words.mjs';
import { loadState, saveState, incrementScore, markModuleCompleted, onStorageChange } from '/Silabando/core/storage.mjs';
import { playSuccessSound, playErrorSound, playTone } from '/Silabando/core/audio.mjs';
import { speakWord, cancelSpeech } from '/Silabando/core/speech.mjs';
import { createRocket } from '/Silabando/components/Rocket.mjs';
import { createHearts } from '/Silabando/components/Hearts.mjs';
import { createKeyboard } from '/Silabando/components/Keyboard.mjs';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const DEFAULT_TARGET = 10;

let state = {
    targetScore: DEFAULT_TARGET,
    currentScore: 0,
    mode: null, // 'vogais', 'consoantes', 'misto'
    currentItem: null,
    wordQueue: [],
    chars: [], // { expected, normalized, isGap, filled, isLocked, isError }
    activeSlotIndex: -1,
    attemptsLeft: 3,
    isCooldown: false,
    isSuccess: false,
    showCorrect: false,
    shakeError: false
};

let elements = {};
let rocket = null;
let hearts = null;
let keyboard = null;

export async function init(config = {}) {
    const { container } = config;
    if (!container) return;
    
    cacheElements(container);
    loadPersistedState();
    initComponents();
    bindEvents();
    onStorageChange(handleStorageChange);
    
    return { destroy: cleanup };
}

function cacheElements(container) {
    elements = {
        container,
        modeScreen: container.querySelector('#mode-screen'),
        victoryScreen: container.querySelector('#victory-screen'),
        gameCard: container.querySelector('#game-card'),
        heartsContainer: container.querySelector('#hearts-container'),
        emojiDisplay: container.querySelector('#emoji-display'),
        wordContainer: container.querySelector('#word-container'),
        checkBtn: container.querySelector('#check-btn'),
        keyboardContainer: container.querySelector('#keyboard-container'),
        rocketDesktop: container.querySelector('#rocket-desktop'),
        rocketMobile: container.querySelector('#rocket-mobile'),
        rocketTargetDesktop: container.querySelector('#rocket-target-desktop'),
        rocketTargetMobile: container.querySelector('#rocket-target-mobile'),
        headerPlayerName: container.querySelector('#header-player-name'),
        playerNameDisplay: container.querySelector('#player-name-display'),
        scoreCounter: container.querySelector('#score-counter-mobile'),
        targetCounter: container.querySelector('#target-counter-mobile'),
        activeModeLabel: container.querySelector('#active-mode-label'),
        speakBtn: container.querySelector('#speak-btn')
    };
}

function loadPersistedState() {
    const saved = loadState();
    state.targetScore = saved.completarLetrasTarget || DEFAULT_TARGET;
    state.currentScore = saved.completarLetrasScore || 0;
    state.mode = saved.completarLetrasMode || null;
    
    if (elements.rocketTargetDesktop) elements.rocketTargetDesktop.textContent = state.targetScore;
    if (elements.rocketTargetMobile) elements.rocketTargetMobile.textContent = state.targetScore;
    if (elements.targetCounter) elements.targetCounter.textContent = state.targetScore;
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
    if (elements.activeModeLabel) {
        const labels = { vogais: 'Modo: Vogais', consoantes: 'Modo: Consoantes', misto: 'Modo: Misto' };
        elements.activeModeLabel.textContent = labels[state.mode] || 'Modo: Misto';
    }
}

function initComponents() {
    rocket = createRocket({
        container: elements.rocketDesktop?.parentElement || elements.container,
        theme: 'purple',
        target: state.targetScore,
        current: state.currentScore
    });
    
    hearts = createHearts({
        container: elements.heartsContainer,
        max: 3,
        color: 'red'
    });
    
    keyboard = createKeyboard({
        container: elements.keyboardContainer,
        mode: state.mode || 'misto',
        onKeyPress: inputLetter,
        disabledKeys: new Set()
    });
}

function bindEvents() {
    elements.speakBtn?.addEventListener('click', speakCurrentWord);
    elements.checkBtn?.addEventListener('click', checkWord);
    container.querySelector('[onclick="loadRandomWord"]')?.addEventListener('click', loadRandomWord);
    container.querySelector('[onclick="toggleFullscreen"]')?.addEventListener('click', toggleFullscreen);
    container.querySelector('[onclick="openModeSelector"]')?.addEventListener('click', openModeSelector);
    container.querySelector('a[href="index.html"]')?.addEventListener('click', () => savePersistedState());
    
    // Teclado físico global
    document.addEventListener('keydown', handleGlobalKeydown);
}

function getPlayerName() { return loadState().name || 'Jogador'; }
function getPlayerAvatar() { return loadState().avatar || '🦁'; }
function getPlayerDisplayLabel() { return `${getPlayerAvatar()} ${getPlayerName()}`; }

function savePersistedState() {
    saveState({
        completarLetrasScore: state.currentScore,
        completarLetrasTarget: state.targetScore,
        completarLetrasMode: state.mode
    });
}

function openModeSelector() {
    elements.modeScreen?.classList.remove('hidden');
    elements.modeScreen?.classList.add('flex');
}

function startWithMode(mode) {
    state.mode = mode;
    if (elements.activeModeLabel) {
        const labels = { vogais: 'Modo: Vogais', consoantes: 'Modo: Consoantes', misto: 'Modo: Misto' };
        elements.activeModeLabel.textContent = labels[mode] || 'Modo: Misto';
    }
    elements.modeScreen?.classList.add('hidden');
    elements.modeScreen?.classList.remove('flex');
    keyboard?.setMode(mode);
    loadRandomWord();
}

function loadRandomWord() {
    if (!state.mode) { openModeSelector(); return; }
    
    clearCooldown();
    
    if (state.wordQueue.length === 0) {
        state.wordQueue = shuffleArray(
            obterPalavrasPorNivel('todos').map(item => ({ word: item.word, emoji: item.emoji }))
        );
        if (state.currentItem && state.wordQueue.length > 1) {
            const lastIdx = state.wordQueue.length - 1;
            if (state.wordQueue[lastIdx].word === state.currentItem.word) {
                [state.wordQueue[0], state.wordQueue[lastIdx]] = [state.wordQueue[lastIdx], state.wordQueue[0]];
            }
        }
    }
    
    const nextItem = state.wordQueue.pop();
    state.currentItem = nextItem;
    
    const upperChars = Array.from(nextItem.word.toUpperCase());
    const hiddenSet = selectHiddenIndices(upperChars, state.mode);
    
    state.chars = upperChars.map((ch, idx) => ({
        expected: ch,
        normalized: normalizeChar(ch),
        isGap: hiddenSet.has(idx),
        filled: null,
        isLocked: !hiddenSet.has(idx),
        isError: false
    }));
    
    state.activeSlotIndex = findNextEmptyGap(0);
    state.attemptsLeft = 3;
    state.isCooldown = false;
    state.isSuccess = false;
    state.showCorrect = false;
    state.shakeError = false;
    
    render();
    setTimeout(() => speakCurrentWord(), 300);
    announceAria(`Nova figura exibida. Complete as letras faltantes.`);
}

function selectHiddenIndices(letters, mode) {
    const maxGaps = Math.max(1, Math.floor(letters.length / 2));
    let candidates = [];
    
    if (mode === 'vogais') {
        letters.forEach((ch, idx) => { if (VOWELS.has(normalizeChar(ch))) candidates.push(idx); });
    } else if (mode === 'consoantes') {
        letters.forEach((ch, idx) => { 
            const n = normalizeChar(ch); 
            if (/^[A-Z]$/.test(n) && !VOWELS.has(n)) candidates.push(idx); 
        });
    } else {
        letters.forEach((_, idx) => candidates.push(idx));
    }
    
    if (candidates.length === 0) candidates = letters.map((_, idx) => idx);
    
    const desired = letters.length <= 5 ? 2 : 3;
    const finalCount = Math.max(1, Math.min(desired, maxGaps, candidates.length));
    return new Set(shuffleArray(candidates).slice(0, finalCount));
}

function normalizeChar(ch) {
    return ch.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function findNextEmptyGap(from = 0) {
    for (let i = from; i < state.chars.length; i++) {
        if (state.chars[i].isGap && !state.chars[i].isLocked && state.chars[i].filled === null) return i;
    }
    for (let i = 0; i < from; i++) {
        if (state.chars[i].isGap && !state.chars[i].isLocked && state.chars[i].filled === null) return i;
    }
    return -1;
}

function selectGap(index) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    const slot = state.chars[index];
    if (!slot || !slot.isGap || slot.isLocked) return;
    
    if (slot.filled !== null) { slot.filled = null; slot.isError = false; }
    state.activeSlotIndex = index;
    render();
}

function inputLetter(letter) {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    if (state.mode === 'vogais' && !VOWELS.has(letter)) return;
    
    let targetIdx = state.activeSlotIndex;
    if (targetIdx === -1 || !state.chars[targetIdx] || state.chars[targetIdx].isLocked || state.chars[targetIdx].filled !== null) {
        targetIdx = findNextEmptyGap(0);
    }
    if (targetIdx === -1) return;
    
    state.chars[targetIdx].filled = letter;
    state.chars[targetIdx].isError = false;
    playTone(440, 'sine', 0.08, 0.05);
    
    state.activeSlotIndex = findNextEmptyGap(targetIdx + 1);
    render();
}

function handleGlobalKeydown(e) {
    if (elements.modeScreen?.classList.contains('hidden') === false) return;
    if (elements.victoryScreen?.classList.contains('hidden') === false) return;
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    
    const key = e.key.toUpperCase();
    if (/^[A-Z]$/.test(key)) {
        e.preventDefault(); inputLetter(key);
    } else if (e.key === 'Backspace') {
        e.preventDefault();
        let idx = state.activeSlotIndex;
        if (idx === -1 || !state.chars[idx] || state.chars[idx].filled === null) {
            for (let i = state.chars.length - 1; i >= 0; i--) {
                if (state.chars[i].isGap && !state.chars[i].isLocked && state.chars[i].filled !== null) { idx = i; break; }
            }
        }
        if (idx !== -1 && state.chars[idx] && !state.chars[idx].isLocked) {
            state.chars[idx].filled = null; state.chars[idx].isError = false;
            state.activeSlotIndex = idx; render();
        }
    } else if (e.key === 'Enter') {
        const full = state.chars.every(c => !c.isGap || c.filled !== null || c.isLocked);
        if (full) { e.preventDefault(); checkWord(); }
    }
}

function checkWord() {
    if (state.isCooldown || state.isSuccess || state.showCorrect) return;
    const full = state.chars.every(c => !c.isGap || c.isLocked || c.filled !== null);
    if (!full) return;
    
    state.isCooldown = true;
    let allCorrect = true;
    
    state.chars.forEach(slot => {
        if (slot.isGap && !slot.isLocked) {
            if (slot.filled === slot.normalized) {
                slot.filled = slot.expected; slot.isLocked = true; slot.isError = false;
            } else { slot.isError = true; allCorrect = false; }
        }
    });
    
    render();
    
    if (allCorrect) handleWin(); else handleError();
}

function handleWin() {
    state.isCooldown = false; state.isSuccess = true; state.activeSlotIndex = -1;
    playSuccessSound(); triggerConfetti();
    
    state.currentScore++; savePersistedState(); updateRocketVisual();
    speakWord(state.currentItem.word); announceAria(`Parabéns! Palavra ${state.currentItem.word} completa.`);
    
    if (state.currentScore >= state.targetScore) {
        markModuleCompleted('completarLetras'); rocket?.launch();
        setTimeout(() => showVictory(), 1500);
    } else { startCooldown(4); }
    render();
}

function handleError() {
    playErrorSound(); state.shakeError = true; state.attemptsLeft--;
    announceAria("Algumas letras estão incorretas. As letras certas foram mantidas."); render();
    
    if (state.attemptsLeft <= 0) {
        setTimeout(() => {
            state.shakeError = false; state.showCorrect = true; state.activeSlotIndex = -1;
            state.chars.forEach(slot => { if (slot.isGap) { slot.filled = slot.expected; slot.isLocked = true; slot.isError = false; } });
            speakCurrentWord(); render(); startCooldown(5);
        }, 900);
    } else {
        setTimeout(() => {
            state.shakeError = false;
            state.chars.forEach(slot => { if (slot.isGap && !slot.isLocked) { slot.filled = null; slot.isError = false; } });
            state.activeSlotIndex = findNextEmptyGap(0); state.isCooldown = false; render();
        }, 1500);
    }
    hearts?.set(state.attemptsLeft, true);
}

function startCooldown(seconds) {
    let left = seconds;
    keyboard?.highlightKey(' ', 'active'); // placeholder
    renderKeyboardMessage(`Próxima palavra em ${left}s...`, state.isSuccess);
    
    const interval = setInterval(() => {
        left--;
        if (left > 0) renderKeyboardMessage(`Próxima palavra em ${left}s...`, state.isSuccess);
        else { clearInterval(interval); loadRandomWord(); }
    }, 1000);
}

function clearCooldown() {
    // handled by loadRandomWord
}

function showVictory() {
    elements.victoryScreen?.classList.remove('hidden'); elements.victoryScreen?.classList.add('flex');
    const nameEl = elements.victoryScreen?.querySelector('#victory-name');
    const targetEl = elements.victoryScreen?.querySelector('#victory-target');
    if (nameEl) nameEl.textContent = getPlayerDisplayLabel();
    if (targetEl) targetEl.textContent = state.targetScore;
    speakWord(`Parabéns ${getPlayerName()}! Você completou todas as palavras!`); triggerConfetti();
}

function getPlayerName() { return loadState().name || 'Jogador'; }
function getPlayerAvatar() { return loadState().avatar || '🦁'; }
function getPlayerDisplayLabel() { return `${getPlayerAvatar()} ${getPlayerName()}`; }

function updateRocketVisual() {
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
    rocket?.update(state.currentScore, state.targetScore);
}

function render() {
    hearts?.set(state.attemptsLeft);
    
    if (elements.gameCard) {
        if (state.shakeError) elements.gameCard.classList.add('animate-shake');
        else elements.gameCard.classList.remove('animate-shake');
    }
    
    if (elements.emojiDisplay) elements.emojiDisplay.textContent = state.currentItem?.emoji || '🚌';
    
    // Palavra com lacunas
    if (elements.wordContainer) {
        const html = state.chars.map((slot, idx) => {
            if (!slot.isGap) {
                return `<div class="w-10 h-12 sm:w-12 sm:h-14 rounded-xl bg-gray-100 border-2 border-gray-200 flex items-center justify-center text-2xl sm:text-3xl font-black text-gray-700">${slot.expected}</div>`;
            }
            
            const isActive = idx === state.activeSlotIndex && !slot.isLocked && !state.isCooldown && !state.isSuccess && !state.showCorrect;
            let styleClass = 'bg-purple-50/70 border-dashed border-purple-300 text-purple-400';
            
            if (slot.isLocked && (slot.filled !== null || state.showCorrect)) styleClass = 'bg-emerald-500 border-emerald-600 text-white shadow-md cursor-default';
            else if (slot.isError) styleClass = 'bg-red-500 border-red-600 text-white shadow-md';
            else if (slot.filled !== null) styleClass = 'bg-purple-600 border-purple-700 text-white shadow-md hover:bg-purple-700 cursor-pointer';
            else if (isActive) styleClass = 'bg-white border-purple-500 border-solid text-purple-400 active-gap cursor-pointer';
            else styleClass = 'bg-purple-50/60 border-dashed border-purple-300 text-purple-300 hover:border-purple-400 cursor-pointer';
            
            const displayChar = slot.filled !== null ? slot.filled : '_';
            
            return `<button type="button" onclick="selectGap(${idx})" ${slot.isLocked || state.isCooldown ? 'disabled' : ''} aria-label="Lacuna ${idx + 1}: ${slot.filled || 'vazia'}" class="w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-[3px] flex items-center justify-center text-2xl sm:text-3xl font-black transition-all select-none ${styleClass}">${displayChar}</button>`;
        }).join('');
        elements.wordContainer.innerHTML = html;
    }
    
    // Botão conferir
    if (elements.checkBtn) {
        const full = state.chars.length > 0 && state.chars.every(c => !c.isGap || c.isLocked || c.filled !== null);
        if (full && !state.isCooldown && !state.isSuccess && !state.showCorrect) {
            elements.checkBtn.disabled = false;
            elements.checkBtn.className = "px-6 sm:px-8 py-2 rounded-xl font-bold text-sm sm:text-base text-white shadow-md transition-all flex items-center gap-2 bg-purple-600 hover:bg-purple-700 active:scale-95 shadow-purple-200";
        } else {
            elements.checkBtn.disabled = true;
            elements.checkBtn.className = "px-6 sm:px-8 py-2 rounded-xl font-bold text-sm sm:text-base text-white shadow-md transition-all flex items-center gap-2 bg-gray-300 cursor-not-allowed shadow-none text-gray-100";
        }
    }
    
    // Teclado
    if (!state.isSuccess && !state.showCorrect && elements.keyboardContainer && keyboard) {
        keyboard.setMode(state.mode);
    }
}

function renderKeyboardMessage(msg, isWin) {
    if (elements.keyboardContainer) {
        elements.keyboardContainer.innerHTML = `
            <div class="w-full flex flex-col items-center justify-center animate-pulse py-4 ${isWin ? 'text-emerald-700' : 'text-purple-700'}">
                <div class="flex items-center gap-2">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${isWin ? 'text-emerald-500' : 'text-purple-500'}"><path d="${isWin ? 'M22 11.08V12a10 10 0 1 1-5.93-9.14' : 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 0 1-8-8 8 8 0 0 1 8-8z'}" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    <p class="font-bold text-sm sm:text-base">${isWin ? 'Palavra correta!' : 'Observe a grafia correta:'} ${msg}</p>
                </div>
            </div>
        `;
    }
}

function selectGap(idx) { selectGap(idx); } // Para onclick inline

function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function speakCurrentWord() { if (state.currentItem) speakWord(state.currentItem.word); }
function announceAria(text) { const a = document.getElementById('aria-announcer'); if (a) a.textContent = text; }
function triggerConfetti() { if (window.confetti) confetti({ particleCount: 140, spread: 70, origin: { y: 0.6 }, colors: ['#9333ea', '#10b981', '#f59e0b', '#3b82f6'] }); }

function toggleFullscreen() {
    const doc = document.documentElement;
    const isFull = document.fullscreenElement || document.webkitFullscreenElement;
    if (!isFull) (doc.requestFullscreen || doc.webkitRequestFullscreen)?.call(doc).catch(() => alert("Pressione F11"));
    else (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
}

function handleStorageChange(newState) {
    if (newState.completarLetrasScore !== undefined) {
        state.currentScore = newState.completarLetrasScore;
        if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
        rocket?.update(state.currentScore, state.targetScore);
    }
}

function cleanup() { cancelSpeech(); rocket?.destroy(); hearts?.destroy(); keyboard?.destroy(); document.removeEventListener('keydown', handleGlobalKeydown); }

// Auto-init
if (typeof window !== 'undefined' && document.currentScript?.src?.includes('completar-letras.js')) {
    document.addEventListener('DOMContentLoaded', () => init({ container: document.body }));
}

// Global para onclick
window.selectGap = (idx) => window.dispatchEvent(new CustomEvent('silabando:selectGap', { detail: { idx } }));
window.inputLetter = (l) => window.dispatchEvent(new CustomEvent('silabando:inputLetter', { detail: { letter: l } }));
window.checkWord = () => window.dispatchEvent(new CustomEvent('silabando:checkWord'));