// ============================================
// Quantum Messenger - Простая система хэштегов
// Версия: 0.01 (Минималистичная, без лишних кнопок)
// ============================================

class SimpleHashtags {
    constructor() {
        this.myUserId = localStorage.getItem('quantumUserId');
        this.db = firebase.database();
        this.currentChatHashtags = new Set();
        this.allChatsHashtags = {};
        this.init();
    }

    init() {
        console.log("Simple Hashtags v0.01 инициализирован");
        this.loadHashtagsData();
        this.setupMessageListener();
        this.setupChatSwitchListener();
    }

    // Загрузка сохраненных хэштегов
    loadHashtagsData() {
        const saved = localStorage.getItem('quantumHashtags');
        if (saved) {
            this.allChatsHashtags = JSON.parse(saved);
        }
    }

    // Сохранение хэштегов
    saveHashtagsData() {
        localStorage.setItem('quantumHashtags', JSON.stringify(this.allChatsHashtags));
    }

    // Настройка слушателя сообщений
    setupMessageListener() {
        if (!this.db) return;
        
        // Слушаем все сообщения
        this.db.ref('messages').on('child_added', (snapshot) => {
            const message = snapshot.val();
            this.processMessageForHashtags(message);
        });
    }

    // Обработка сообщения для поиска хэштегов
    processMessageForHashtags(message) {
        if (!message || !message.text) return;
        
        // Ищем хэштеги в тексте сообщения
        const hashtags = this.extractHashtags(message.text);
        
        if (hashtags.length > 0) {
            const chatId = message.chatId;
            
            // Инициализируем хэштеги для этого чата
            if (!this.allChatsHashtags[chatId]) {
                this.allChatsHashtags[chatId] = [];
            }
            
            // Добавляем новые хэштеги
            hashtags.forEach(hashtag => {
                if (!this.allChatsHashtags[chatId].includes(hashtag)) {
                    this.allChatsHashtags[chatId].push(hashtag);
                }
            });
            
            this.saveHashtagsData();
            
            // Если это текущий чат, обновляем отображение
            if (chatId === window.currentChatId) {
                this.updateCurrentChatHashtags();
            }
        }
    }

    // Извлечение хэштегов из текста
    extractHashtags(text) {
        const hashtagRegex = /#[\wа-яА-ЯёЁ]+/g;
        const matches = text.match(hashtagRegex);
        return matches ? matches : [];
    }

    // Настройка слушателя переключения чатов
    setupChatSwitchListener() {
        // Перехватываем функцию открытия чата
        const originalOpenChat = window.openChat;
        
        window.openChat = function(userId, userName, chatId) {
            // Вызываем оригинальную функцию
            if (originalOpenChat) {
                originalOpenChat(userId, userName, chatId);
            }
            
            // Обновляем хэштеги для нового чата
            setTimeout(() => {
                if (window.simpleHashtags) {
                    window.simpleHashtags.onChatOpened(chatId || window.currentChatId);
                }
            }, 500);
        };
    }

    // Вызывается при открытии чата
    onChatOpened(chatId) {
        this.currentChatHashtags.clear();
        
        if (chatId && this.allChatsHashtags[chatId]) {
            this.allChatsHashtags[chatId].forEach(tag => {
                this.currentChatHashtags.add(tag);
            });
        }
        
        this.displayHashtagsBar();
    }

    // Отображение панели хэштегов
    displayHashtagsBar() {
        // Удаляем старую панель если есть
        const oldBar = document.getElementById('hashtagsBar');
        if (oldBar) oldBar.remove();
        
        if (this.currentChatHashtags.size === 0) return;
        
        // Создаем панель хэштегов
        const hashtagsBar = document.createElement('div');
        hashtagsBar.id = 'hashtagsBar';
        hashtagsBar.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            padding: 10px 15px;
            background: rgba(0,0,0,0.1);
            border-bottom: 1px solid rgba(255,255,255,0.1);
            align-items: center;
            min-height: 50px;
            transition: all 0.3s ease;
        `;
        
        // Добавляем заголовок
        const title = document.createElement('div');
        title.textContent = 'Теги:';
        title.style.cssText = `
            color: rgba(255,255,255,0.7);
            font-size: 12px;
            margin-right: 10px;
            font-weight: bold;
        `;
        hashtagsBar.appendChild(title);
        
        // Добавляем хэштеги
        Array.from(this.currentChatHashtags).forEach(hashtag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'hashtag-tag';
            tagElement.textContent = hashtag;
            tagElement.style.cssText = `
                padding: 4px 12px;
                background: linear-gradient(135deg, #6a11cb, #2575fc);
                color: white;
                border-radius: 15px;
                cursor: pointer;
                font-size: 12px;
                transition: all 0.2s ease;
                display: inline-block;
            `;
            
            tagElement.onmouseover = () => {
                tagElement.style.transform = 'scale(1.05)';
                tagElement.style.boxShadow = '0 4px 10px rgba(106, 17, 203, 0.3)';
            };
            
            tagElement.onmouseout = () => {
                tagElement.style.transform = 'scale(1)';
                tagElement.style.boxShadow = 'none';
            };
            
            tagElement.onclick = () => {
                this.scrollToHashtag(hashtag);
            };
            
            hashtagsBar.appendChild(tagElement);
        });
        
        // Добавляем кнопку скрытия
        const closeBtn = document.createElement('span');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            margin-left: auto;
            color: rgba(255,255,255,0.5);
            cursor: pointer;
            font-size: 18px;
            padding: 0 5px;
        `;
        closeBtn.onclick = () => hashtagsBar.remove();
        hashtagsBar.appendChild(closeBtn);
        
        // Вставляем панель под заголовком чата
        const chatHeader = document.querySelector('.chat-header');
        if (chatHeader) {
            chatHeader.parentNode.insertBefore(hashtagsBar, chatHeader.nextSibling);
        } else {
            // Альтернативное расположение
            const messagesWrapper = document.querySelector('.messages-wrapper');
            if (messagesWrapper) {
                messagesWrapper.parentNode.insertBefore(hashtagsBar, messagesWrapper);
            }
        }
    }

    // Обновление хэштегов текущего чата
    updateCurrentChatHashtags() {
        const chatId = window.currentChatId;
        if (!chatId || !this.allChatsHashtags[chatId]) return;
        
        this.currentChatHashtags.clear();
        this.allChatsHashtags[chatId].forEach(tag => {
            this.currentChatHashtags.add(tag);
        });
        
        this.displayHashtagsBar();
    }

    // Прокрутка к сообщению с хэштегом
    scrollToHashtag(hashtag) {
        const messagesContainer = document.querySelector('.messages-wrapper');
        if (!messagesContainer) return;
        
        // Находим все сообщения
        const messages = messagesContainer.querySelectorAll('.message');
        let foundMessage = null;
        
        // Ищем первое сообщение с этим хэштегом
        for (const message of messages) {
            const textElement = message.querySelector('div:not(.sender):not(.timestamp)');
            if (textElement && textElement.textContent.includes(hashtag)) {
                foundMessage = message;
                break;
            }
        }
        
        if (foundMessage) {
            // Подсвечиваем и прокручиваем
            foundMessage.style.animation = 'highlight 2s';
            foundMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Уведомление
            this.showNotification(`Найден хэштег: ${hashtag}`);
        } else {
            this.showNotification(`Сообщений с ${hashtag} не найдено`);
        }
    }

    // Уведомление
    showNotification(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #6a11cb, #2575fc);
            color: white;
            padding: 10px 15px;
            border-radius: 8px;
            z-index: 1000;
            font-size: 14px;
            animation: fadeIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 2000);
    }
}

// Автоматическая обработка отправляемых сообщений
function setupHashtagInterceptor() {
    const originalSendMessage = window.sendMessage;
    
    window.sendMessage = function() {
        const text = document.getElementById('messageInput').value;
        const hashtags = text.match(/#[\wа-яА-ЯёЁ]+/g);
        
        // Вызываем оригинальную функцию
        const result = originalSendMessage ? originalSendMessage() : null;
        
        // Если есть хэштеги и система инициализирована
        if (hashtags && hashtags.length > 0 && window.simpleHashtags) {
            setTimeout(() => {
                window.simpleHashtags.updateCurrentChatHashtags();
            }, 1000);
        }
        
        return result;
    };
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.simpleHashtags = new SimpleHashtags();
        setupHashtagInterceptor();
        
        // Добавляем CSS анимации
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes highlight {
                0% { background: transparent; }
                50% { background: rgba(106, 17, 203, 0.3); }
                100% { background: transparent; }
            }
            
            .hashtag-tag:hover {
                transform: scale(1.05);
                box-shadow: 0 4px 10px rgba(106, 17, 203, 0.3);
            }
        `;
        document.head.appendChild(style);
        
        console.log("✅ Система хэштегов готова! Просто используйте #тег в сообщениях");
    }, 2000);
});