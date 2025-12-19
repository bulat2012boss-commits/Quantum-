// emoji-shortcuts.js
// Система горячих клавиш и автодополнения для эмодзи

(function() {
    'use strict';
    
    // Словарь эмодзи с категориями и сокращениями
    const emojiDictionary = {
        // Улыбки и эмоции
        'smile': ['😊', '🙂', '😀', '😄', '😁', '😆', '😅', '🤣', '😂', '😃', '😉', '😋', '😎', '🥰', '😍', '🤩'],
        'sad': ['😢', '😭', '😔', '😞', '😟', '🙁', '☹️', '😩', '😫', '🥺', '😿'],
        'angry': ['😠', '😡', '🤬', '👿', '😤', '💢'],
        'love': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💕', '💞', '💓', '💗', '💖', '💘', '💝'],
        'laugh': ['😂', '🤣', '😆', '😅', '😄', '😃'],
        'wink': ['😉', '😜', '😝', '😛', '🤑', '🤪'],
        'surprise': ['😮', '😲', '🤯', '😳', '😱', '😨', '😰'],
        'cry': ['😢', '😭', '🥲', '😥', '😓', '😪'],
        
        // Жесты
        'hand': ['👍', '👎', '👌', '✌️', '🤞', '🤘', '🤙', '👈', '👉', '👆', '👇', '✋', '🤚', '🖐️', '🖖', '👋', '🤏', '🙌', '👏', '🤝', '🙏'],
        'ok': ['👌', '👍', '✅'],
        'thumbs': ['👍', '👎', '🤙'],
        'clap': ['👏', '🙌', '🎉'],
        
        // Люди
        'face': ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'],
        
        // Животные
        'cat': ['😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾', '🐱', '🐈'],
        'dog': ['🐶', '🐕', '🦮', '🐩', '🐺', '🦊'],
        'bear': ['🐻', '🐨', '🐼'],
        'monkey': ['🐵', '🙈', '🙉', '🙊'],
        'lion': ['🦁'],
        'tiger': ['🐯'],
        'horse': ['🐴', '🦄'],
        
        // Еда
        'food': ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯'],
        'pizza': ['🍕'],
        'burger': ['🍔'],
        'coffee': ['☕', '🍵', '🧃', '🥤', '🧋', '🫖'],
        'beer': ['🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾'],
        
        // Деятельность
        'sport': ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '🤺', '⛹️', '🤾', '🏌️', '🏇', '🧘'],
        'music': ['🎵', '🎶', '🎼', '🎤', '🎧', '📻', '🎷', '🎸', '🎹', '🎺', '🎻', '🥁', '🪘', '🪗', '📯'],
        'art': ['🎨', '🖌️', '🖍️', '✏️', '📝', '📚'],
        
        // Путешествия
        'car': ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛', '🚜', '🛻', '🚔', '🚍', '🚘', '🚖', '🚡', '🚠', '🚟', '🚃', '🚋', '🚞', '🚝', '🚄', '🚅', '🚈', '🚂', '🚆', '🚇', '🚊', '🚉', '✈️', '🛫', '🛬', '🛩️', '💺', '🛰️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢'],
        'plane': ['✈️', '🛫', '🛬', '🛩️'],
        'train': ['🚂', '🚃', '🚄', '🚅', '🚆', '🚇', '🚈', '🚉', '🚊', '🚝', '🚞', '🚋', '🚠', '🚡', '🚟'],
        
        // Объекты
        'phone': ['📱', '📲', '☎️', '📞', '📟', '📠'],
        'computer': ['💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀', '🧮'],
        'book': ['📔', '📕', '📖', '📗', '📘', '📙', '📚', '📓', '📒', '📃', '📜', '📄', '📰', '🗞️', '📑', '🔖', '🏷️'],
        'money': ['💰', '💴', '💵', '💶', '💷', '🪙', '💸', '💳', '🧾'],
        'gift': ['🎁', '🎀', '🎊', '🎉', '🎈', '🪅', '🪄'],
        
        // Символы
        'star': ['⭐', '🌟', '✨', '💫', '🌟'],
        'heart': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝'],
        'fire': ['🔥', '🪔', '🧨', '✨'],
        'time': ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛', '⌚', '⏰', '⏱️', '⏲️', '🕰️', '⏳', '⌛'],
        
        // Флаги
        'flag': ['🏳️', '🏴', '🏁', '🚩', '🏳️‍🌈', '🏳️‍⚧️', '🏴‍☠️']
    };
    
    // Дополнительные алиасы
    const emojiAliases = {
        ':)': 'smile',
        ':(': 'sad',
        ':d': 'smile',
        ':p': 'wink',
        ';-)': 'wink',
        '<3': 'love',
        ':/': 'sad',
        ':o': 'surprise',
        ':*': 'love',
        ':+1': 'ok',
        ':-1': 'hand',
        'clap': 'clap',
        'lol': 'laugh',
        'rofl': 'laugh',
        'omg': 'surprise',
        'wtf': 'angry',
        'pls': 'hand',
        'ty': 'hand',
        'thx': 'hand',
        'brb': 'hand',
        'gg': 'hand',
        'gl': 'hand',
        'hf': 'hand',
        'imo': 'hand',
        'btw': 'hand',
        'idk': 'hand',
        'tbh': 'hand',
        'afaik': 'hand',
        'asap': 'hand',
        'fyi': 'hand'
    };
    
    // DOM элементы
    let messageInput;
    let emojiPanel;
    let currentSuggestions = [];
    let currentShortcut = '';
    let isPanelVisible = false;
    let lastCursorPosition = 0;
    
    // Инициализация системы
    function initEmojiShortcuts() {
        // Находим поле ввода сообщения
        messageInput = document.getElementById('messageInput');
        
        if (!messageInput) {
            console.warn('Поле ввода сообщений не найдено. Система эмодзи не будет работать.');
            return;
        }
        
        // Создаем панель эмодзи
        createEmojiPanel();
        
        // Добавляем обработчики событий
        setupEventListeners();
        
        console.log('Система горячих клавиш для эмодзи инициализирована');
    }
    
    // Создание панели эмодзи
    function createEmojiPanel() {
        emojiPanel = document.createElement('div');
        emojiPanel.className = 'emoji-suggestions-panel';
        emojiPanel.style.cssText = `
            position: absolute;
            bottom: 100%;
            left: 0;
            right: 0;
            background: var(--header-bg);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            max-height: 200px;
            overflow-y: auto;
            display: none;
            z-index: 2000;
            padding: 10px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
            backdrop-filter: blur(10px);
        `;
        
        // Добавляем панель к полю ввода
        messageInput.parentNode.style.position = 'relative';
        messageInput.parentNode.appendChild(emojiPanel);
        
        // Стили для элементов панели
        const style = document.createElement('style');
        style.textContent = `
            .emoji-suggestions-panel {
                animation: panelSlideIn 0.2s ease-out;
            }
            
            @keyframes panelSlideIn {
                from {
                    opacity: 0;
                    transform: translateY(10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .emoji-suggestion-item {
                display: flex;
                align-items: center;
                padding: 8px 12px;
                cursor: pointer;
                border-radius: 8px;
                transition: all 0.2s ease;
                margin-bottom: 4px;
                border: 1px solid transparent;
            }
            
            .emoji-suggestion-item:hover,
            .emoji-suggestion-item.selected {
                background: rgba(79, 172, 254, 0.1);
                border-color: rgba(79, 172, 254, 0.3);
                transform: translateX(5px);
            }
            
            .emoji-suggestion-emoji {
                font-size: 20px;
                margin-right: 10px;
                width: 24px;
                text-align: center;
            }
            
            .emoji-suggestion-text {
                flex: 1;
                font-size: 14px;
                color: var(--text-color);
            }
            
            .emoji-suggestion-shortcut {
                font-size: 12px;
                opacity: 0.6;
                background: rgba(255, 255, 255, 0.1);
                padding: 2px 6px;
                border-radius: 4px;
                margin-left: 8px;
            }
            
            .emoji-category-header {
                padding: 8px 12px;
                font-size: 12px;
                font-weight: bold;
                opacity: 0.7;
                margin-top: 10px;
                margin-bottom: 5px;
                border-bottom: 1px solid var(--border-color);
                color: var(--text-color);
            }
            
            .no-suggestions {
                padding: 20px;
                text-align: center;
                opacity: 0.7;
                font-size: 14px;
                color: var(--text-color);
            }
            
            .emoji-shortcut-hint {
                position: absolute;
                top: -25px;
                left: 10px;
                background: var(--message-bg);
                color: white;
                padding: 3px 8px;
                border-radius: 4px;
                font-size: 11px;
                z-index: 100;
                opacity: 0;
                transition: opacity 0.2s;
                pointer-events: none;
            }
            
            .emoji-shortcut-hint.show {
                opacity: 1;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Настройка обработчиков событий
    function setupEventListeners() {
        // Обработчик ввода
        messageInput.addEventListener('input', handleInput);
        
        // Обработчик клавиш
        messageInput.addEventListener('keydown', handleKeyDown);
        
        // Клик вне панели закрывает её
        document.addEventListener('click', (e) => {
            if (!emojiPanel.contains(e.target) && e.target !== messageInput) {
                hideEmojiPanel();
            }
        });
        
        // Обновление позиции панели при прокрутке
        window.addEventListener('scroll', updatePanelPosition, true);
    }
    
    // Обработка ввода текста
    function handleInput(e) {
        const text = messageInput.value;
        const cursorPos = messageInput.selectionStart;
        
        // Ищем введенный текст перед курсором
        const textBeforeCursor = text.substring(0, cursorPos);
        
        // Проверяем, есть ли триггер для автодополнения (:слово)
        const match = textBeforeCursor.match(/:([a-zA-Zа-яА-ЯёЁ_]+)$/);
        
        if (match) {
            const shortcut = match[1].toLowerCase();
            currentShortcut = shortcut;
            
            // Показываем подсказки
            showEmojiSuggestions(shortcut, cursorPos - shortcut.length - 1);
        } else {
            // Скрываем панель, если триггер удален
            hideEmojiPanel();
        }
    }
    
    // Обработка нажатий клавиш
    function handleKeyDown(e) {
        if (!isPanelVisible) return;
        
        switch(e.key) {
            case 'ArrowUp':
                e.preventDefault();
                navigateSuggestions(-1);
                break;
                
            case 'ArrowDown':
                e.preventDefault();
                navigateSuggestions(1);
                break;
                
            case 'Enter':
                e.preventDefault();
                selectCurrentSuggestion();
                break;
                
            case 'Tab':
                e.preventDefault();
                if (e.shiftKey) {
                    navigateSuggestions(-1);
                } else {
                    navigateSuggestions(1);
                }
                break;
                
            case 'Escape':
                hideEmojiPanel();
                break;
                
            case ' ':
                if (currentSuggestions.length === 1) {
                    e.preventDefault();
                    selectSuggestion(0);
                }
                break;
        }
    }
    
    // Показ подсказок эмодзи
    function showEmojiSuggestions(shortcut, triggerPosition) {
        // Ищем эмодзи по ключевому слову
        let suggestions = [];
        let categories = [];
        
        // Проверяем основные категории
        Object.keys(emojiDictionary).forEach(category => {
            if (category.toLowerCase().includes(shortcut)) {
                suggestions.push(...emojiDictionary[category].map(emoji => ({
                    emoji,
                    category,
                    shortcut: category
                })));
                if (!categories.includes(category)) {
                    categories.push(category);
                }
            }
        });
        
        // Проверяем алиасы
        Object.keys(emojiAliases).forEach(alias => {
            if (alias.toLowerCase().includes(shortcut)) {
                const category = emojiAliases[alias];
                if (emojiDictionary[category]) {
                    suggestions.push(...emojiDictionary[category].map(emoji => ({
                        emoji,
                        category,
                        shortcut: alias
                    })));
                    if (!categories.includes(category)) {
                        categories.push(category);
                    }
                }
            }
        });
        
        // Убираем дубликаты
        suggestions = suggestions.filter((s, index, self) =>
            index === self.findIndex((t) => t.emoji === s.emoji)
        );
        
        currentSuggestions = suggestions;
        
        if (suggestions.length > 0) {
            renderSuggestions(suggestions, categories, triggerPosition);
        } else {
            hideEmojiPanel();
        }
    }
    
    // Отрисовка подсказок
    function renderSuggestions(suggestions, categories, triggerPosition) {
        emojiPanel.innerHTML = '';
        
        // Сортируем по категориям
        categories.forEach(category => {
            const categoryEmojis = suggestions.filter(s => s.category === category);
            
            if (categoryEmojis.length > 0) {
                // Заголовок категории
                const header = document.createElement('div');
                header.className = 'emoji-category-header';
                header.textContent = category.charAt(0).toUpperCase() + category.slice(1);
                emojiPanel.appendChild(header);
                
                // Эмодзи категории
                categoryEmojis.forEach((suggestion, index) => {
                    const item = document.createElement('div');
                    item.className = 'emoji-suggestion-item';
                    item.dataset.index = index;
                    
                    item.innerHTML = `
                        <div class="emoji-suggestion-emoji">${suggestion.emoji}</div>
                        <div class="emoji-suggestion-text">${suggestion.shortcut}</div>
                        <div class="emoji-suggestion-shortcut">${suggestion.category}</div>
                    `;
                    
                    item.addEventListener('click', () => {
                        selectSuggestion(index, triggerPosition);
                    });
                    
                    emojiPanel.appendChild(item);
                });
            }
        });
        
        // Если есть только одна категория без названия
        if (categories.length === 0 && suggestions.length > 0) {
            suggestions.forEach((suggestion, index) => {
                const item = document.createElement('div');
                item.className = 'emoji-suggestion-item';
                item.dataset.index = index;
                
                item.innerHTML = `
                    <div class="emoji-suggestion-emoji">${suggestion.emoji}</div>
                    <div class="emoji-suggestion-text">${suggestion.shortcut}</div>
                `;
                
                item.addEventListener('click', () => {
                    selectSuggestion(index, triggerPosition);
                });
                
                emojiPanel.appendChild(item);
            });
        }
        
        // Показываем панель
        showEmojiPanel();
        
        // Выделяем первый элемент
        navigateSuggestions(0);
    }
    
    // Показать панель
    function showEmojiPanel() {
        if (!isPanelVisible) {
            emojiPanel.style.display = 'block';
            isPanelVisible = true;
            updatePanelPosition();
        }
    }
    
    // Скрыть панель
    function hideEmojiPanel() {
        if (isPanelVisible) {
            emojiPanel.style.display = 'none';
            emojiPanel.innerHTML = '';
            isPanelVisible = false;
            currentSuggestions = [];
            currentShortcut = '';
        }
    }
    
    // Обновить позицию панели
    function updatePanelPosition() {
        if (!isPanelVisible) return;
        
        const rect = messageInput.getBoundingClientRect();
        const parentRect = messageInput.parentNode.getBoundingClientRect();
        
        emojiPanel.style.bottom = `${parentRect.bottom - rect.top + 5}px`;
        emojiPanel.style.left = '0';
        emojiPanel.style.right = '0';
    }
    
    // Навигация по подсказкам
    function navigateSuggestions(direction) {
        const items = emojiPanel.querySelectorAll('.emoji-suggestion-item');
        if (items.length === 0) return;
        
        let selectedIndex = -1;
        items.forEach((item, index) => {
            if (item.classList.contains('selected')) {
                selectedIndex = index;
                item.classList.remove('selected');
            }
        });
        
        let newIndex = selectedIndex + direction;
        if (newIndex < 0) newIndex = items.length - 1;
        if (newIndex >= items.length) newIndex = 0;
        if (selectedIndex === -1 && direction === 0) newIndex = 0;
        
        items[newIndex].classList.add('selected');
        items[newIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    
    // Выбор текущей подсказки
    function selectCurrentSuggestion() {
        const selected = emojiPanel.querySelector('.emoji-suggestion-item.selected');
        if (selected) {
            const index = parseInt(selected.dataset.index);
            selectSuggestion(index);
        }
    }
    
    // Выбор подсказки по индексу
    function selectSuggestion(index, triggerPosition = null) {
        if (!currentSuggestions[index]) return;
        
        const selectedEmoji = currentSuggestions[index].emoji;
        const text = messageInput.value;
        
        if (triggerPosition === null) {
            // Находим позицию триггера
            const cursorPos = messageInput.selectionStart;
            const textBeforeCursor = text.substring(0, cursorPos);
            const match = textBeforeCursor.match(/:([a-zA-Zа-яА-ЯёЁ_]+)$/);
            if (match) {
                triggerPosition = cursorPos - match[0].length;
            }
        }
        
        if (triggerPosition !== null) {
            // Заменяем триггер на эмодзи
            const beforeTrigger = text.substring(0, triggerPosition);
            const afterTrigger = text.substring(triggerPosition + currentShortcut.length + 1);
            
            messageInput.value = beforeTrigger + selectedEmoji + afterTrigger;
            
            // Устанавливаем курсор после эмодзи
            const newCursorPos = beforeTrigger.length + selectedEmoji.length;
            messageInput.setSelectionRange(newCursorPos, newCursorPos);
            
            // Фокусируемся на поле ввода
            messageInput.focus();
        }
        
        hideEmojiPanel();
        
        // Показываем подсказку о быстром вызове
        showShortcutHint(selectedEmoji, currentSuggestions[index].shortcut);
    }
    
    // Показать подсказку о быстром вызове
    function showShortcutHint(emoji, shortcut) {
        // Удаляем старую подсказку
        const oldHint = document.querySelector('.emoji-shortcut-hint');
        if (oldHint) oldHint.remove();
        
        // Создаем новую подсказку
        const hint = document.createElement('div');
        hint.className = 'emoji-shortcut-hint';
        hint.innerHTML = `${emoji} → :${shortcut}`;
        
        // Добавляем к полю ввода
        messageInput.parentNode.appendChild(hint);
        
        // Показываем
        setTimeout(() => {
            hint.classList.add('show');
        }, 10);
        
        // Скрываем через 2 секунды
        setTimeout(() => {
            hint.classList.remove('show');
            setTimeout(() => {
                if (hint.parentNode) {
                    hint.parentNode.removeChild(hint);
                }
            }, 200);
        }, 2000);
    }
    
    // Добавление быстрых клавиш для популярных эмодзи
    function setupQuickShortcuts() {
        // Alt + E - открыть меню эмодзи
        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.key === 'e') {
                e.preventDefault();
                if (!isPanelVisible) {
                    // Показываем все эмодзи
                    showAllEmojis();
                } else {
                    hideEmojiPanel();
                }
            }
            
            // Ctrl + Space - быстрый ввод последнего эмодзи
            if (e.ctrlKey && e.key === ' ') {
                e.preventDefault();
                insertLastUsedEmoji();
            }
        });
    }
    
    // Показать все эмодзи
    function showAllEmojis() {
        const allEmojis = [];
        Object.keys(emojiDictionary).forEach(category => {
            emojiDictionary[category].forEach(emoji => {
                allEmojis.push({
                    emoji,
                    category,
                    shortcut: category
                });
            });
        });
        
        currentSuggestions = allEmojis.slice(0, 50); // Ограничиваем количество
        renderAllEmojis();
    }
    
    // Отрисовка всех эмодзи
    function renderAllEmojis() {
        emojiPanel.innerHTML = '<div class="emoji-category-header">Все эмодзи</div>';
        
        const grid = document.createElement('div');
        grid.style.cssText = `
            display: grid;
            grid-template-columns: repeat(8, 1fr);
            gap: 5px;
            padding: 10px;
        `;
        
        currentSuggestions.forEach((suggestion, index) => {
            const button = document.createElement('button');
            button.className = 'emoji-grid-item';
            button.style.cssText = `
                background: none;
                border: none;
                font-size: 20px;
                padding: 8px;
                cursor: pointer;
                border-radius: 8px;
                transition: all 0.2s;
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            button.textContent = suggestion.emoji;
            button.title = `:${suggestion.shortcut}`;
            
            button.addEventListener('mouseenter', () => {
                button.style.background = 'rgba(79, 172, 254, 0.1)';
                button.style.transform = 'scale(1.1)';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.background = 'none';
                button.style.transform = 'scale(1)';
            });
            
            button.addEventListener('click', () => {
                insertEmojiAtCursor(suggestion.emoji);
                hideEmojiPanel();
            });
            
            grid.appendChild(button);
        });
        
        emojiPanel.appendChild(grid);
        showEmojiPanel();
    }
    
    // Вставить эмодзи в позицию курсора
    function insertEmojiAtCursor(emoji) {
        const cursorPos = messageInput.selectionStart;
        const text = messageInput.value;
        
        messageInput.value = text.substring(0, cursorPos) + emoji + text.substring(cursorPos);
        
        // Устанавливаем курсор после эмодзи
        const newCursorPos = cursorPos + emoji.length;
        messageInput.setSelectionRange(newCursorPos, newCursorPos);
        messageInput.focus();
    }
    
    // Вставить последний использованный эмодзи
    function insertLastUsedEmoji() {
        // Здесь можно добавить логику запоминания последних использованных эмодзи
        const popularEmojis = ['😊', '👍', '❤️', '😂', '🔥'];
        const randomEmoji = popularEmojis[Math.floor(Math.random() * popularEmojis.length)];
        insertEmojiAtCursor(randomEmoji);
    }
    
    // Добавление пользовательских сокращений
    function addCustomShortcut(shortcut, emoji) {
        if (!emojiDictionary[shortcut]) {
            emojiDictionary[shortcut] = [];
        }
        if (!emojiDictionary[shortcut].includes(emoji)) {
            emojiDictionary[shortcut].push(emoji);
        }
    }
    
    // Экспорт публичных методов
    window.EmojiShortcuts = {
        init: initEmojiShortcuts,
        addCustomShortcut: addCustomShortcut,
        showPanel: showEmojiPanel,
        hidePanel: hideEmojiPanel,
        insertEmoji: insertEmojiAtCursor
    };
    
    // Автоматическая инициализация при загрузке DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEmojiShortcuts);
    } else {
        initEmojiShortcuts();
    }
    
    // Инициализация быстрых клавиш
    setupQuickShortcuts();
    
})();