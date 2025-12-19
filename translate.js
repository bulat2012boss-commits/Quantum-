// message-translator.js - Система перевода сообщений Quantum Messenger

class MessageTranslator {
    constructor() {
        this.apiKey = null;
        this.sourceLang = 'auto';
        this.targetLang = this.getUserLanguage();
        this.translationCache = new Map();
        this.isEnabled = true;
        this.maxCacheSize = 100;
        
        this.init();
    }

    init() {
        this.loadUserSettings();
        this.setupEventListeners();
        this.injectStyles();
        
        // Проверяем доступность API (используем бесплатный Google Translate API)
        this.checkAPI();
        
        console.log('Quantum Translator инициализирован');
    }

    getUserLanguage() {
        // Определяем язык пользователя
        const browserLang = navigator.language || navigator.userLanguage;
        const savedLang = localStorage.getItem('quantumTranslatorTargetLang');
        
        if (savedLang) return savedLang;
        
        // Преобразуем код языка (например, 'ru-RU' -> 'ru')
        return browserLang.split('-')[0] || 'ru';
    }

    loadUserSettings() {
        const savedSourceLang = localStorage.getItem('quantumTranslatorSourceLang');
        const savedTargetLang = localStorage.getItem('quantumTranslatorTargetLang');
        const savedEnabled = localStorage.getItem('quantumTranslatorEnabled');
        
        if (savedSourceLang) this.sourceLang = savedSourceLang;
        if (savedTargetLang) this.targetLang = savedTargetLang;
        if (savedEnabled !== null) this.isEnabled = savedEnabled === 'true';
    }

    saveUserSettings() {
        localStorage.setItem('quantumTranslatorSourceLang', this.sourceLang);
        localStorage.setItem('quantumTranslatorTargetLang', this.targetLang);
        localStorage.setItem('quantumTranslatorEnabled', this.isEnabled.toString());
    }

    injectStyles() {
        const style = document.createElement('style');
        style.id = 'quantum-translator-styles';
        style.textContent = `
            /* Стили для переводчика */
            .message-translation {
                margin-top: 8px;
                padding: 10px 12px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 10px;
                border-left: 3px solid #4facfe;
                font-size: 14px;
                line-height: 1.4;
                color: var(--text-color);
                position: relative;
                animation: translationFadeIn 0.3s ease;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            }
            
            .my-message .message-translation {
                background: rgba(79, 172, 254, 0.15);
                border-left-color: #00f2fe;
            }
            
            @keyframes translationFadeIn {
                from {
                    opacity: 0;
                    transform: translateY(-5px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .translation-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 6px;
                padding-bottom: 4px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            .translation-language {
                font-size: 11px;
                opacity: 0.7;
                display: flex;
                align-items: center;
                gap: 4px;
            }
            
            .translation-actions {
                display: flex;
                gap: 6px;
            }
            
            .translation-action-btn {
                background: none;
                border: none;
                color: var(--text-color);
                opacity: 0.6;
                cursor: pointer;
                font-size: 12px;
                padding: 2px 6px;
                border-radius: 4px;
                transition: all 0.2s;
                display: flex;
                align-items: center;
                gap: 3px;
            }
            
            .translation-action-btn:hover {
                opacity: 1;
                background: rgba(255, 255, 255, 0.1);
            }
            
            .translation-text {
                margin-bottom: 4px;
            }
            
            .translation-original {
                font-size: 12px;
                opacity: 0.7;
                font-style: italic;
                margin-top: 8px;
                padding-top: 8px;
                border-top: 1px dashed rgba(255, 255, 255, 0.1);
            }
            
            .translation-error {
                color: #ff6b6b;
                font-size: 12px;
                padding: 8px;
                background: rgba(255, 107, 107, 0.1);
                border-radius: 6px;
                border-left: 3px solid #ff6b6b;
            }
            
            .translation-loading {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 10px;
                color: var(--text-color);
                opacity: 0.8;
            }
            
            .translation-loading-dots {
                display: flex;
                gap: 4px;
            }
            
            .translation-loading-dot {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: #4facfe;
                animation: loadingDot 1.4s infinite ease-in-out both;
            }
            
            .translation-loading-dot:nth-child(1) { animation-delay: -0.32s; }
            .translation-loading-dot:nth-child(2) { animation-delay: -0.16s; }
            
            @keyframes loadingDot {
                0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
                40% { transform: scale(1); opacity: 1; }
            }
            
            /* Контекстное меню перевода */
            .translation-context-menu {
                position: fixed;
                background: var(--header-bg);
                border: 1px solid var(--border-color);
                border-radius: 8px;
                padding: 8px;
                z-index: 9999;
                min-width: 200px;
                box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
                animation: contextMenuFadeIn 0.2s ease;
                backdrop-filter: blur(10px);
            }
            
            @keyframes contextMenuFadeIn {
                from {
                    opacity: 0;
                    transform: scale(0.95);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
            
            .context-menu-item {
                padding: 8px 12px;
                border-radius: 6px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                transition: background 0.2s;
            }
            
            .context-menu-item:hover {
                background: rgba(255, 255, 255, 0.1);
            }
            
            .context-menu-divider {
                height: 1px;
                background: var(--border-color);
                margin: 4px 0;
            }
            
            /* Панель настроек переводчика */
            .translator-settings-panel {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--header-bg);
                border: 1px solid var(--border-color);
                border-radius: 12px;
                padding: 20px;
                z-index: 10000;
                min-width: 300px;
                max-width: 500px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: settingsPanelFadeIn 0.3s ease;
            }
            
            @keyframes settingsPanelFadeIn {
                from {
                    opacity: 0;
                    transform: translate(-50%, -40%);
                }
                to {
                    opacity: 1;
                    transform: translate(-50%, -50%);
                }
            }
            
            .translator-settings-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 1px solid var(--border-color);
            }
            
            .language-selector {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
                margin-bottom: 20px;
            }
            
            .language-select {
                width: 100%;
                padding: 10px;
                border-radius: 8px;
                background: var(--input-bg);
                color: var(--input-color);
                border: 1px solid var(--border-color);
                font-size: 14px;
                outline: none;
            }
            
            .language-select:focus {
                border-color: #4facfe;
            }
            
            .translation-history {
                margin-top: 20px;
                max-height: 200px;
                overflow-y: auto;
                border: 1px solid var(--border-color);
                border-radius: 8px;
                padding: 10px;
                background: rgba(0, 0, 0, 0.1);
            }
            
            .history-item {
                padding: 8px;
                border-bottom: 1px solid var(--border-color);
                font-size: 13px;
                cursor: pointer;
                transition: background 0.2s;
            }
            
            .history-item:hover {
                background: rgba(255, 255, 255, 0.05);
            }
            
            .history-item:last-child {
                border-bottom: none;
            }
            
            .history-item-language {
                font-size: 11px;
                opacity: 0.7;
            }
            
            /* Индикатор перевода в сообщении */
            .translate-indicator {
                position: absolute;
                top: 5px;
                right: 5px;
                opacity: 0;
                transition: opacity 0.2s;
            }
            
            .message:hover .translate-indicator {
                opacity: 0.6;
            }
            
            .translate-indicator-btn {
                background: rgba(0, 0, 0, 0.5);
                color: white;
                border: none;
                border-radius: 50%;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 12px;
                transition: all 0.2s;
                backdrop-filter: blur(5px);
            }
            
            .translate-indicator-btn:hover {
                opacity: 1;
                transform: scale(1.1);
                background: #4facfe;
            }
            
            /* Мобильная адаптация */
            @media (max-width: 768px) {
                .translator-settings-panel {
                    width: 90vw;
                    min-width: auto;
                }
                
                .language-selector {
                    grid-template-columns: 1fr;
                }
                
                .translation-context-menu {
                    min-width: 180px;
                    font-size: 14px;
                }
            }
            
            /* Светлая тема */
            .light-theme .message-translation {
                background: rgba(0, 0, 0, 0.05);
                border-left-color: #4facfe;
            }
            
            .light-theme .my-message .message-translation {
                background: rgba(79, 172, 254, 0.1);
            }
            
            .light-theme .translation-action-btn:hover {
                background: rgba(0, 0, 0, 0.05);
            }
            
            .light-theme .translation-context-menu {
                background: white;
                border-color: rgba(0, 0, 0, 0.1);
            }
            
            .light-theme .context-menu-item:hover {
                background: rgba(0, 0, 0, 0.05);
            }
            
            .light-theme .translator-settings-panel {
                background: white;
                border-color: rgba(0, 0, 0, 0.1);
            }
            
            .light-theme .translation-history {
                background: rgba(0, 0, 0, 0.02);
            }
        `;
        
        document.head.appendChild(style);
    }

    setupEventListeners() {
        // Обработчик выделения текста
        document.addEventListener('mouseup', this.handleTextSelection.bind(this));
        
        // Обработчик клика для скрытия контекстного меню
        document.addEventListener('click', (e) => {
            const contextMenu = document.querySelector('.translation-context-menu');
            if (contextMenu && !contextMenu.contains(e.target)) {
                contextMenu.remove();
            }
            
            const settingsPanel = document.querySelector('.translator-settings-panel');
            if (settingsPanel && !settingsPanel.contains(e.target)) {
                settingsPanel.remove();
            }
        });
        
        // Обработчик клавиши Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const contextMenu = document.querySelector('.translation-context-menu');
                if (contextMenu) contextMenu.remove();
                
                const settingsPanel = document.querySelector('.translator-settings-panel');
                if (settingsPanel) settingsPanel.remove();
            }
        });
        
        // Добавляем кнопку перевода в существующие сообщения
        this.addTranslateButtonsToMessages();
        
        // Наблюдаем за новыми сообщениями
        this.observeNewMessages();
    }

    addTranslateButtonsToMessages() {
        const messages = document.querySelectorAll('.message');
        messages.forEach(message => {
            this.addTranslateButtonToMessage(message);
        });
    }

    addTranslateButtonToMessage(message) {
        // Проверяем, нет ли уже кнопки
        if (message.querySelector('.translate-indicator')) return;
        
        const translateBtn = document.createElement('div');
        translateBtn.className = 'translate-indicator';
        
        const btn = document.createElement('button');
        btn.className = 'translate-indicator-btn';
        btn.title = 'Перевести сообщение';
        btn.innerHTML = '<i class="fas fa-language"></i>';
        
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.translateMessage(message);
        });
        
        translateBtn.appendChild(btn);
        message.appendChild(translateBtn);
        message.style.position = 'relative';
    }

    observeNewMessages() {
        // Используем MutationObserver для отслеживания новых сообщений
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.addedNodes.length) {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1 && node.classList && node.classList.contains('message')) {
                            this.addTranslateButtonToMessage(node);
                        }
                        
                        // Ищем сообщения внутри добавленных узлов
                        if (node.querySelectorAll) {
                            const messages = node.querySelectorAll('.message');
                            messages.forEach(message => {
                                this.addTranslateButtonToMessage(message);
                            });
                        }
                    });
                }
            });
        });
        
        // Начинаем наблюдение за контейнером сообщений
        const messagesContainer = document.getElementById('messagesContainer');
        if (messagesContainer) {
            observer.observe(messagesContainer, { childList: true, subtree: true });
        }
        
        // Также наблюдаем за чатами в списке
        const chatsList = document.getElementById('chatsList');
        if (chatsList) {
            observer.observe(chatsList, { childList: true, subtree: true });
        }
        
        const usersList = document.getElementById('usersList');
        if (usersList) {
            observer.observe(usersList, { childList: true, subtree: true });
        }
    }

    handleTextSelection(e) {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();
        
        if (selectedText.length > 1 && selectedText.length < 5000) {
            // Показываем контекстное меню перевода
            this.showTranslationContextMenu(selectedText, e.pageX, e.pageY);
        }
    }

    showTranslationContextMenu(text, x, y) {
        // Удаляем старое меню
        const oldMenu = document.querySelector('.translation-context-menu');
        if (oldMenu) oldMenu.remove();
        
        // Создаем новое меню
        const menu = document.createElement('div');
        menu.className = 'translation-context-menu';
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';
        
        const detectedLang = this.detectLanguage(text);
        const targetLang = this.targetLang;
        
        menu.innerHTML = `
            <div class="context-menu-item" data-action="translate">
                <i class="fas fa-language"></i>
                <span>Перевести на ${this.getLanguageName(targetLang)}</span>
            </div>
            <div class="context-menu-divider"></div>
            <div class="context-menu-item" data-action="copy">
                <i class="fas fa-copy"></i>
                <span>Копировать</span>
            </div>
            <div class="context-menu-item" data-action="settings">
                <i class="fas fa-cog"></i>
                <span>Настройки переводчика</span>
            </div>
            ${detectedLang !== 'unknown' ? 
                `<div class="context-menu-item" style="font-size: 11px; opacity: 0.7;">
                    <i class="fas fa-info-circle"></i>
                    <span>Определен язык: ${this.getLanguageName(detectedLang)}</span>
                </div>` : ''}
        `;
        
        document.body.appendChild(menu);
        
        // Позиционируем, чтобы меню не выходило за границы экрана
        this.positionMenuWithinScreen(menu, x, y);
        
        // Добавляем обработчики
        menu.querySelector('[data-action="translate"]').addEventListener('click', () => {
            this.showTranslationPopup(text, detectedLang, targetLang, x, y);
            menu.remove();
        });
        
        menu.querySelector('[data-action="copy"]').addEventListener('click', () => {
            navigator.clipboard.writeText(text).then(() => {
                this.showNotification('Текст скопирован в буфер обмена');
            });
            menu.remove();
        });
        
        menu.querySelector('[data-action="settings"]').addEventListener('click', () => {
            this.showSettingsPanel();
            menu.remove();
        });
    }

    positionMenuWithinScreen(menu, x, y) {
        const rect = menu.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        let newX = x;
        let newY = y;
        
        if (x + rect.width > windowWidth) {
            newX = windowWidth - rect.width - 10;
        }
        
        if (y + rect.height > windowHeight) {
            newY = windowHeight - rect.height - 10;
        }
        
        menu.style.left = newX + 'px';
        menu.style.top = newY + 'px';
    }

    showTranslationPopup(text, sourceLang, targetLang, x, y) {
        // Удаляем старый попап
        const oldPopup = document.querySelector('.translation-context-menu');
        if (oldPopup) oldPopup.remove();
        
        const popup = document.createElement('div');
        popup.className = 'translation-context-menu';
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
        
        popup.innerHTML = `
            <div class="translation-loading">
                <div class="translation-loading-dots">
                    <div class="translation-loading-dot"></div>
                    <div class="translation-loading-dot"></div>
                    <div class="translation-loading-dot"></div>
                </div>
                <span>Перевожу...</span>
            </div>
        `;
        
        document.body.appendChild(popup);
        this.positionMenuWithinScreen(popup, x, y);
        
        // Выполняем перевод
        this.translateText(text, sourceLang, targetLang)
            .then(translation => {
                popup.innerHTML = `
                    <div style="padding: 10px;">
                        <div style="margin-bottom: 8px; font-weight: bold; color: #4facfe;">
                            ${this.getLanguageName(sourceLang)} → ${this.getLanguageName(targetLang)}
                        </div>
                        <div style="margin-bottom: 10px; line-height: 1.4;">${translation}</div>
                        <div style="font-size: 11px; opacity: 0.7; border-top: 1px solid var(--border-color); padding-top: 8px; margin-top: 8px;">
                            Оригинал: ${text.length > 100 ? text.substring(0, 100) + '...' : text}
                        </div>
                        <div style="display: flex; gap: 8px; margin-top: 10px;">
                            <button class="translation-action-btn" data-action="copy-translation">
                                <i class="fas fa-copy"></i> Копировать
                            </button>
                            <button class="translation-action-btn" data-action="close">
                                <i class="fas fa-times"></i> Закрыть
                            </button>
                        </div>
                    </div>
                `;
                
                popup.querySelector('[data-action="copy-translation"]').addEventListener('click', () => {
                    navigator.clipboard.writeText(translation).then(() => {
                        this.showNotification('Перевод скопирован в буфер обмена');
                    });
                });
                
                popup.querySelector('[data-action="close"]').addEventListener('click', () => {
                    popup.remove();
                });
            })
            .catch(error => {
                popup.innerHTML = `
                    <div class="translation-error" style="padding: 10px;">
                        <i class="fas fa-exclamation-triangle"></i>
                        <span style="margin-left: 8px;">Ошибка перевода: ${error.message}</span>
                    </div>
                `;
                
                setTimeout(() => popup.remove(), 3000);
            });
    }

    async translateMessage(messageElement) {
        const messageText = this.extractMessageText(messageElement);
        if (!messageText) return;
        
        // Проверяем, нет ли уже перевода
        if (messageElement.querySelector('.message-translation')) {
            messageElement.querySelector('.message-translation').remove();
            return;
        }
        
        // Показываем загрузку
        const translationDiv = document.createElement('div');
        translationDiv.className = 'message-translation';
        translationDiv.innerHTML = `
            <div class="translation-loading">
                <div class="translation-loading-dots">
                    <div class="translation-loading-dot"></div>
                    <div class="translation-loading-dot"></div>
                    <div class="translation-loading-dot"></div>
                </div>
                <span>Перевод...</span>
            </div>
        `;
        
        // Вставляем перед кнопками действий или в конец сообщения
        const actions = messageElement.querySelector('.message-actions');
        if (actions) {
            messageElement.insertBefore(translationDiv, actions);
        } else {
            messageElement.appendChild(translationDiv);
        }
        
        try {
            const detectedLang = this.detectLanguage(messageText);
            const translation = await this.translateText(messageText, detectedLang, this.targetLang);
            
            translationDiv.innerHTML = `
                <div class="translation-header">
                    <div class="translation-language">
                        <i class="fas fa-language"></i>
                        ${this.getLanguageName(detectedLang)} → ${this.getLanguageName(this.targetLang)}
                    </div>
                    <div class="translation-actions">
                        <button class="translation-action-btn" data-action="copy">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button class="translation-action-btn" data-action="hide">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="translation-text">${translation}</div>
                <div class="translation-original">
                    <strong>Оригинал:</strong> ${messageText}
                </div>
            `;
            
            // Добавляем обработчики действий
            translationDiv.querySelector('[data-action="copy"]').addEventListener('click', () => {
                navigator.clipboard.writeText(translation).then(() => {
                    this.showNotification('Перевод скопирован в буфер обмена');
                });
            });
            
            translationDiv.querySelector('[data-action="hide"]').addEventListener('click', () => {
                translationDiv.style.opacity = '0';
                translationDiv.style.transform = 'translateY(-10px)';
                setTimeout(() => translationDiv.remove(), 300);
            });
            
        } catch (error) {
            translationDiv.innerHTML = `
                <div class="translation-error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span style="margin-left: 8px;">Ошибка перевода: ${error.message}</span>
                </div>
            `;
            
            setTimeout(() => {
                if (translationDiv.parentNode) {
                    translationDiv.style.opacity = '0';
                    setTimeout(() => translationDiv.remove(), 300);
                }
            }, 3000);
        }
    }

    extractMessageText(messageElement) {
        // Извлекаем текст сообщения, исключая метаданные
        const textElements = messageElement.querySelectorAll('div:not(.sender):not(.timestamp):not(.message-actions):not(.translate-indicator)');
        let text = '';
        
        textElements.forEach(el => {
            if (!el.classList.contains('message-translation') && 
                !el.classList.contains('translation-loading') &&
                el.textContent.trim()) {
                text += el.textContent.trim() + ' ';
            }
        });
        
        return text.trim();
    }

    detectLanguage(text) {
        // Простой детектор языка (можно улучшить)
        const cyrillicPattern = /[а-яА-ЯЁё]/;
        const latinPattern = /[a-zA-Z]/;
        
        if (cyrillicPattern.test(text)) {
            return 'ru';
        } else if (latinPattern.test(text)) {
            return 'en';
        }
        
        return 'auto';
    }

    async translateText(text, sourceLang, targetLang) {
        // Проверяем кэш
        const cacheKey = `${text}_${sourceLang}_${targetLang}`;
        if (this.translationCache.has(cacheKey)) {
            return this.translationCache.get(cacheKey);
        }
        
        // Используем бесплатный Google Translate API
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
        
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const data = await response.json();
            const translation = data[0].map(item => item[0]).join('');
            
            // Сохраняем в кэш
            this.translationCache.set(cacheKey, translation);
            
            // Ограничиваем размер кэша
            if (this.translationCache.size > this.maxCacheSize) {
                const firstKey = this.translationCache.keys().next().value;
                this.translationCache.delete(firstKey);
            }
            
            return translation;
            
        } catch (error) {
            // Альтернативный метод через LibreTranslate (если доступен)
            return this.translateWithLibreTranslate(text, sourceLang, targetLang);
        }
    }

    async translateWithLibreTranslate(text, sourceLang, targetLang) {
        try {
            const response = await fetch('https://libretranslate.com/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    q: text,
                    source: sourceLang,
                    target: targetLang,
                    format: 'text'
                })
            });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const data = await response.json();
            return data.translatedText;
            
        } catch (error) {
            throw new Error('Сервис перевода временно недоступен');
        }
    }

    getLanguageName(code) {
        const languages = {
            'auto': 'Автоопределение',
            'ru': 'Русский',
            'en': 'Английский',
            'es': 'Испанский',
            'fr': 'Французский',
            'de': 'Немецкий',
            'it': 'Итальянский',
            'zh': 'Китайский',
            'ja': 'Японский',
            'ko': 'Корейский',
            'ar': 'Арабский',
            'pt': 'Португальский',
            'hi': 'Хинди',
            'tr': 'Турецкий',
            'nl': 'Голландский',
            'pl': 'Польский',
            'uk': 'Украинский',
            'bg': 'Болгарский',
            'cs': 'Чешский',
            'el': 'Греческий',
            'he': 'Иврит',
            'hu': 'Венгерский',
            'id': 'Индонезийский',
            'ro': 'Румынский',
            'sk': 'Словацкий',
            'sr': 'Сербский',
            'sv': 'Шведский',
            'th': 'Тайский',
            'vi': 'Вьетнамский'
        };
        
        return languages[code] || code;
    }

    checkAPI() {
        // Проверяем доступность API перевода
        fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&q=test')
            .then(response => {
                if (response.ok) {
                    console.log('Google Translate API доступен');
                } else {
                    console.warn('Google Translate API недоступен, будет использован LibreTranslate');
                }
            })
            .catch(() => {
                console.warn('Нет доступа к сервисам перевода');
            });
    }

    showSettingsPanel() {
        // Удаляем старую панель
        const oldPanel = document.querySelector('.translator-settings-panel');
        if (oldPanel) oldPanel.remove();
        
        const panel = document.createElement('div');
        panel.className = 'translator-settings-panel';
        
        // Генерируем опции языков
        const languageOptions = Object.entries({
            'auto': 'Автоопределение',
            'ru': 'Русский',
            'en': 'Английский',
            'es': 'Испанский',
            'fr': 'Французский',
            'de': 'Немецкий',
            'it': 'Итальянский',
            'zh': 'Китайский',
            'ja': 'Японский',
            'ko': 'Корейский',
            'ar': 'Арабский',
            'pt': 'Португальский'
        }).map(([code, name]) => `<option value="${code}" ${this.sourceLang === code ? 'selected' : ''}>${name}</option>`).join('');
        
        const targetLanguageOptions = Object.entries({
            'ru': 'Русский',
            'en': 'Английский',
            'es': 'Испанский',
            'fr': 'Французский',
            'de': 'Немецкий',
            'it': 'Итальянский',
            'zh': 'Китайский',
            'ja': 'Японский',
            'ko': 'Корейский',
            'ar': 'Арабский',
            'pt': 'Португальский'
        }).map(([code, name]) => `<option value="${code}" ${this.targetLang === code ? 'selected' : ''}>${name}</option>`).join('');
        
        panel.innerHTML = `
            <div class="translator-settings-header">
                <h3 style="margin: 0;">Настройки переводчика</h3>
                <button class="translation-action-btn" id="closeTranslatorSettings">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="language-selector">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-size: 14px;">Исходный язык</label>
                    <select class="language-select" id="sourceLanguageSelect">
                        ${languageOptions}
                    </select>
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-size: 14px;">Целевой язык</label>
                    <select class="language-select" id="targetLanguageSelect">
                        ${targetLanguageOptions}
                    </select>
                </div>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" id="translatorEnabled" ${this.isEnabled ? 'checked' : ''}>
                    <span>Включить переводчик</span>
                </label>
            </div>
            
            <div style="margin-top: 20px;">
                <h4 style="margin-bottom: 10px;">История переводов</h4>
                <div class="translation-history" id="translationHistory">
                    <div style="text-align: center; padding: 20px; opacity: 0.7;">
                        История переводов пуста
                    </div>
                </div>
            </div>
            
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button class="modal-btn primary" id="saveTranslatorSettings" style="flex: 1;">
                    <i class="fas fa-save"></i> Сохранить
                </button>
                <button class="modal-btn secondary" id="clearTranslationCache" style="flex: 1;">
                    <i class="fas fa-trash"></i> Очистить кэш
                </button>
            </div>
        `;
        
        document.body.appendChild(panel);
        
        // Обработчики событий
        panel.querySelector('#closeTranslatorSettings').addEventListener('click', () => {
            panel.remove();
        });
        
        panel.querySelector('#saveTranslatorSettings').addEventListener('click', () => {
            this.sourceLang = panel.querySelector('#sourceLanguageSelect').value;
            this.targetLang = panel.querySelector('#targetLanguageSelect').value;
            this.isEnabled = panel.querySelector('#translatorEnabled').checked;
            
            this.saveUserSettings();
            this.showNotification('Настройки переводчика сохранены');
            panel.remove();
        });
        
        panel.querySelector('#clearTranslationCache').addEventListener('click', () => {
            this.translationCache.clear();
            this.showNotification('Кэш переводов очищен');
        });
    }

    showNotification(message) {
        // Используем существующую систему уведомлений или создаем свою
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(to right, #4facfe, #00f2fe);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-10px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Публичные методы для использования из других модулей
    enable() {
        this.isEnabled = true;
        this.saveUserSettings();
        this.showNotification('Переводчик включен');
    }

    disable() {
        this.isEnabled = false;
        this.saveUserSettings();
        this.showNotification('Переводчик выключен');
    }

    setLanguages(source, target) {
        this.sourceLang = source;
        this.targetLang = target;
        this.saveUserSettings();
        this.showNotification(`Языки перевода установлены: ${this.getLanguageName(source)} → ${this.getLanguageName(target)}`);
    }

    quickTranslate(text) {
        return this.translateText(text, 'auto', this.targetLang);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    // Создаем глобальный объект переводчика
    window.QuantumTranslator = new MessageTranslator();
    
    // Добавляем кнопку переводчика в интерфейс
    setTimeout(() => {
        addTranslatorButtonToUI();
    }, 1000);
});

function addTranslatorButtonToUI() {
    // Добавляем кнопку в меню настроек
    const burgerMenuContent = document.getElementById('burgerMenuContent');
    if (burgerMenuContent) {
        const translatorMenuItem = document.createElement('div');
        translatorMenuItem.className = 'burger-menu-item';
        translatorMenuItem.id = 'translatorBtn';
        translatorMenuItem.innerHTML = '<i class="fas fa-language"></i> Переводчик сообщений';
        
        translatorMenuItem.addEventListener('click', () => {
            if (window.QuantumTranslator) {
                window.QuantumTranslator.showSettingsPanel();
            }
            const menu = document.getElementById('burgerMenuContent');
            if (menu) menu.classList.remove('active');
        });
        
        // Вставляем после кнопки темы
        const themeBtn = document.getElementById('themeBtn');
        if (themeBtn && themeBtn.parentNode) {
            themeBtn.parentNode.insertBefore(translatorMenuItem, themeBtn.nextSibling);
        } else {
            burgerMenuContent.appendChild(translatorMenuItem);
        }
    }
    
    // Добавляем кнопку быстрого перевода в панель ввода сообщений
    const inputArea = document.querySelector('.input-area');
    if (inputArea && !inputArea.querySelector('#quickTranslateBtn')) {
        const quickTranslateBtn = document.createElement('button');
        quickTranslateBtn.id = 'quickTranslateBtn';
        quickTranslateBtn.title = 'Быстрый перевод';
        quickTranslateBtn.innerHTML = '<i class="fas fa-language"></i>';
        quickTranslateBtn.style.cssText = `
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: rgba(79, 172, 254, 0.2);
            color: #4facfe;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            transition: all 0.2s;
        `;
        
        quickTranslateBtn.addEventListener('mouseenter', () => {
            quickTranslateBtn.style.background = '#4facfe';
            quickTranslateBtn.style.color = 'white';
            quickTranslateBtn.style.transform = 'scale(1.1)';
        });
        
        quickTranslateBtn.addEventListener('mouseleave', () => {
            quickTranslateBtn.style.background = 'rgba(79, 172, 254, 0.2)';
            quickTranslateBtn.style.color = '#4facfe';
            quickTranslateBtn.style.transform = 'scale(1)';
        });
        
        quickTranslateBtn.addEventListener('click', () => {
            if (window.QuantumTranslator) {
                window.QuantumTranslator.showSettingsPanel();
            }
        });
        
        // Вставляем перед кнопкой отправки
        const sendBtn = inputArea.querySelector('button');
        if (sendBtn) {
            inputArea.insertBefore(quickTranslateBtn, sendBtn);
        } else {
            inputArea.appendChild(quickTranslateBtn);
        }
    }
}

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MessageTranslator;
}