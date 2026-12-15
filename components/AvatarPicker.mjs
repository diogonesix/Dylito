/**
 * Silabando - AvatarPicker Component (ES Module)
 * 
 * Seletor de avatar + campo de nome do jogador
 * Totalmente acessível, persiste no storage
 */

const DEFAULT_AVATARS = [
    { emoji: '🦁', label: 'Leão' },
    { emoji: '🐱', label: 'Gato' },
    { emoji: '🐸', label: 'Sapo' },
    { emoji: '🐶', label: 'Cachorro' },
    { emoji: '🤖', label: 'Robô' },
    { emoji: '🚀', label: 'Foguete' }
];

/**
 * Cria componente AvatarPicker
 * @param {Object} options - { 
 *   container: HTMLElement,
 *   avatars: Array,
 *   storage: { get, set },
 *   onChange: (avatar, name) => void
 * }
 * @returns {Object} API { render, getAvatar, getName, destroy }
 */
export function createAvatarPicker(options = {}) {
    const { 
        container, 
        avatars = DEFAULT_AVATARS, 
        storage, 
        onChange = () => {} 
    } = options;
    
    if (!container) {
        console.error('[AvatarPicker] Container obrigatório');
        return null;
    }
    
    let selectedAvatar = '🦁';
    let playerName = '';
    
    // Carrega do storage
    if (storage) {
        try {
            const saved = storage.get?.('playerProfile') || {};
            selectedAvatar = saved.avatar || '🦁';
            playerName = saved.name || '';
        } catch (_) {}
    }
    
    // Wrapper
    const wrapper = document.createElement('div');
    wrapper.className = 'avatar-picker';
    wrapper.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        align-items: center;
    `;
    
    // Avatar buttons
    const avatarGroup = document.createElement('div');
    avatarGroup.className = 'avatar-group';
    avatarGroup.style.cssText = `
        display: flex;
        gap: 0.25rem;
        flex-wrap: wrap;
        justify-content: center;
        padding: 0.5rem;
        background: white;
        border: 2px solid var(--color-gray-200, #e5e7eb);
        border-radius: 1rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    `;
    avatarGroup.setAttribute('role', 'radiogroup');
    avatarGroup.setAttribute('aria-label', 'Escolha seu avatar');
    
    const avatarButtons = new Map();
    
    avatars.forEach((av, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'avatar-btn';
        btn.style.cssText = `
            width: 2.5rem;
            height: 2.5rem;
            border-radius: 0.75rem;
            border: 2px solid transparent;
            background: transparent;
            font-size: 1.25rem;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
            position: relative;
        `;
        btn.textContent = av.emoji;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-label', `Avatar ${av.label}`);
        btn.setAttribute('aria-checked', av.emoji === selectedAvatar);
        btn.setAttribute('tabindex', av.emoji === selectedAvatar ? '0' : '-1');
        btn.title = av.label;
        
        if (av.emoji === selectedAvatar) {
            btn.style.background = 'var(--color-orange-100, #ffedd5)';
            btn.style.borderColor = 'var(--color-orange-400, #fb923c)';
            btn.style.transform = 'scale(1.1)';
            btn.style.boxShadow = '0 0 0 2px var(--color-orange-200, #fed7aa)';
        }
        
        btn.addEventListener('click', () => selectAvatar(av.emoji));
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectAvatar(av.emoji);
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                focusNext(index);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                focusPrev(index);
            }
        });
        
        avatarButtons.set(av.emoji, btn);
        avatarGroup.appendChild(btn);
    });
    
    // Name input
    const nameWrapper = document.createElement('div');
    nameWrapper.style.cssText = `
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: white;
        border: 2px solid var(--color-gray-200, #e5e7eb);
        border-radius: 1rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        min-width: 180px;
    `;
    
    const nameIcon = document.createElement('span');
    nameIcon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--color-indigo-500, #6366f1)"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'player-name-input';
    nameInput.placeholder = 'Seu nome (opcional)';
    nameInput.value = playerName;
    nameInput.style.cssText = `
        border: none;
        outline: none;
        background: transparent;
        font-weight: 700;
        color: var(--color-gray-700, #374151);
        font-size: 0.875rem;
        flex: 1;
        min-width: 120px;
    `;
    nameInput.setAttribute('aria-label', 'Nome do jogador (opcional)');
    
    nameInput.addEventListener('input', debounce(() => {
        playerName = nameInput.value.trim();
        saveProfile();
        onChange(selectedAvatar, playerName);
    }, 300));
    
    nameInput.addEventListener('blur', () => {
        playerName = nameInput.value.trim();
        saveProfile();
        onChange(selectedAvatar, playerName);
    });
    
    nameWrapper.append(nameIcon, nameInput);
    
    wrapper.append(avatarGroup, nameWrapper);
    container.appendChild(wrapper);
    
    function selectAvatar(emoji) {
        selectedAvatar = emoji;
        
        // Atualiza botões
        avatarButtons.forEach((btn, avEmoji) => {
            const isSelected = avEmoji === emoji;
            btn.setAttribute('aria-checked', isSelected);
            btn.setAttribute('tabindex', isSelected ? '0' : '-1');
            
            if (isSelected) {
                btn.style.background = 'var(--color-orange-100, #ffedd5)';
                btn.style.borderColor = 'var(--color-orange-400, #fb923c)';
                btn.style.transform = 'scale(1.1)';
                btn.style.boxShadow = '0 0 0 2px var(--color-orange-200, #fed7aa)';
                btn.focus();
            } else {
                btn.style.background = 'transparent';
                btn.style.borderColor = 'transparent';
                btn.style.transform = 'scale(1)';
                btn.style.boxShadow = 'none';
            }
        });
        
        saveProfile();
        onChange(selectedAvatar, playerName);
    }
    
    function focusNext(currentIndex) {
        const nextIndex = (currentIndex + 1) % avatars.length;
        avatarButtons.get(avatars[nextIndex].emoji)?.focus();
    }
    
    function focusPrev(currentIndex) {
        const prevIndex = (currentIndex - 1 + avatars.length) % avatars.length;
        avatarButtons.get(avatars[prevIndex].emoji)?.focus();
    }
    
    function saveProfile() {
        if (storage?.set) {
            storage.set('playerProfile', { avatar: selectedAvatar, name: playerName });
        }
    }
    
    function render() {
        selectAvatar(selectedAvatar);
        nameInput.value = playerName;
    }
    
    const api = {
        render,
        getAvatar: () => selectedAvatar,
        getName: () => playerName,
        setAvatar: selectAvatar,
        setName: (name) => { playerName = name; nameInput.value = name; saveProfile(); },
        destroy: () => wrapper.remove()
    };
    
    render();
    return api;
}

/**
 * Debounce helper
 */
function debounce(fn, ms) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), ms);
    };
}