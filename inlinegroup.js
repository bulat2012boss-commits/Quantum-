// skeleton-exact.js - Точные копии твоих элементов

class ExactSkeleton {
    constructor() {
        // Берем точные размеры из твоего CSS
        this.sizes = {
            chatItem: {
                padding: '12px',
                marginBottom: '10px',
                borderRadius: '10px',
                avatarSize: '40px',
                avatarMargin: '12px',
                nameHeight: '16px',
                nameWidth: '120px',
                timeHeight: '11px',
                timeWidth: '40px',
                messageHeight: '13px',
                messageWidth: '180px'
            },
            message: {
                maxWidth: '85%',
                padding: '10px 12px',
                borderRadius: '15px',
                myBackground: 'var(--message-bg)',
                otherBackground: 'var(--other-msg-bg)',
                fontSize: '14px',
                lineHeight: '1.4'
            }
        };
        
        this.init();
    }
    
    init() {
        this.injectExactStyles();
        this.setupExactObservers();
        this.patchExactFunctions();
    }
    
    injectExactStyles() {
        const style = document.createElement('style');
        style.id = 'exact-skeleton-styles';
        
        // Создаем стили на основе реальных элементов из твоего кода
        style.textContent = `
            /* ТОЧНЫЕ КОПИИ ТВОИХ ЭЛЕМЕНТОВ */
            
            /* Скелетон чата = .chat-item */
            .exact-chat-skeleton {
                display: flex;
                align-items: center;
                padding: 12px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 10px;
                cursor: pointer;
                transition: background 0.3s ease;
                margin-bottom: 10px;
                position: relative;
                overflow: hidden;
            }
            
            .exact-chat-skeleton:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            
            /* Аватар = .chat-item-avatar */
            .exact-chat-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.15);
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                margin-right: 12px;
                position: relative;
                overflow: hidden;
                flex-shrink: 0;
            }
            
            /* Информация = .chat-item-info */
            .exact-chat-info {
                flex: 1;
                min-width: 0;
            }
            
            /* Заголовок = .chat-item-header */
            .exact-chat-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 4px;
            }
            
            /* Имя = .chat-item-name */
            .exact-chat-name {
                height: 16px;
                background: rgba(255, 255, 255, 0.15);
                border-radius: 8px;
                width: 120px;
                position: relative;
                overflow: hidden;
            }
            
            /* Время = .chat-item-time */
            .exact-chat-time {
                height: 11px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 5.5px;
                width: 40px;
                position: relative;
                overflow: hidden;
                font-size: 11px;
                opacity: 0.7;
            }
            
            /* Сообщение = .chat-item-last-message */
            .exact-chat-message {
                height: 13px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 6.5px;
                width: 180px;
                position: relative;
                overflow: hidden;
                font-size: 13px;
                opacity: 0.8;
                white-space: nowrap;
                text-overflow: ellipsis;
            }
            
            /* Скелетон сообщения = .message */
            .exact-message-skeleton {
                max-width: 85%;
                padding: 10px 12px;
                border-radius: 15px;
                font-size: 14px;
                line-height: 1.4;
                word-wrap: break-word;
                animation: exactMessageAppear 0.3s ease forwards;
                position: relative;
                box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
                overflow: hidden;
                margin-bottom: 10px;
            }
            
            .exact-message-skeleton.my {
                align-self: flex-end;
                background: rgba(79, 172, 254, 0.15);
                border-bottom-right-radius: 4px;
            }
            
            .exact-message-skeleton.other {
                align-self: flex-start;
                background: rgba(255, 255, 255, 0.1);
                border-bottom-left-radius: 4px;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            /* Линии в сообщении */
            .exact-message-line {
                height: 14px;
                background: rgba(255, 255, 255, 0.15);
                border-radius: 7px;
                margin-bottom: 6px;
                position: relative;
                overflow: hidden;
            }
            
            .exact-message-line:last-child {
                margin-bottom: 0;
                width: 70%;
            }
            
            /* Волна анимации - ПЛАВНАЯ */
            .exact-skeleton-wave {
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(
                    90deg,
                    transparent 0%,
                    rgba(255, 255, 255, 0.2) 50%,
                    transparent 100%
                );
                animation: exactWave 1.5s ease-in-out infinite;
            }
            
            @keyframes exactWave {
                0% { left: -100%; }
                100% { left: 100%; }
            }
            
            @keyframes exactMessageAppear {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            /* Адаптация под твои медиа-запросы */
            @media (max-width: 768px) {
                .exact-chat-skeleton {
                    padding: 10px;
                }
                
                .exact-chat-avatar {
                    width: 36px;
                    height: 36px;
                }
                
                .exact-message-skeleton {
                    max-width: 90%;
                    font-size: 13px;
                    padding: 8px 10px;
                }
                
                .exact-chat-name {
                    height: 14px;
                    width: 100px;
                }
                
                .exact-chat-message {
                    height: 12px;
                    width: 150px;
                }
            }
            
            @media (max-width: 480px) {
                .exact-chat-skeleton {
                    padding: 8px;
                }
                
                .exact-chat-name {
                    width: 80px;
                }
                
                .exact-chat-message {
                    width: 120px;
                }
                
                .exact-message-skeleton {
                    max-width: 90%;
                }
            }
            
            /* Для светлой темы - точные цвета как у тебя */
            .light-theme .exact-chat-skeleton {
                background: rgba(255, 255, 255, 0.15);
            }
            
            .light-theme .exact-chat-skeleton:hover {
                background: rgba(255, 255, 255, 0.25);
            }
            
            .light-theme .exact-chat-avatar {
                background: rgba(0, 0, 0, 0.1);
            }
            
            .light-theme .exact-chat-name {
                background: rgba(0, 0, 0, 0.15);
            }
            
            .light-theme .exact-chat-time {
                background: rgba(0, 0, 0, 0.1);
            }
            
            .light-theme .exact-chat-message {
                background: rgba(0, 0, 0, 0.1);
            }
            
            .light-theme .exact-message-skeleton.other {
                background: rgba(255, 255, 255, 0.15);
                border: 1px solid rgba(0, 0, 0, 0.1);
            }
            
            .light-theme .exact-message-line {
                background: rgba(0, 0, 0, 0.15);
            }
            
            .light-theme .exact-skeleton-wave {
                background: linear-gradient(
                    90deg,
                    transparent 0%,
                    rgba(0, 0, 0, 0.15) 50%,
                    transparent 100%
                );
            }
        `;
        
        document.head.appendChild(style);
    }
    
    createExactChatSkeleton() {
        const skeleton = document.createElement('div');
        skeleton.className = 'exact-chat-skeleton';
        
        // Аватар (40x40)
        const avatar = document.createElement('div');
        avatar.className = 'exact-chat-avatar';
        const avatarWave = document.createElement('div');
        avatarWave.className = 'exact-skeleton-wave';
        avatar.appendChild(avatarWave);
        
        // Информация
        const info = document.createElement('div');
        info.className = 'exact-chat-info';
        
        // Заголовок (имя + время)
        const header = document.createElement('div');
        header.className = 'exact-chat-header';
        
        const name = document.createElement('div');
        name.className = 'exact-chat-name';
        const nameWave = document.createElement('div');
        nameWave.className = 'exact-skeleton-wave';
        name.appendChild(nameWave);
        
        const time = document.createElement('div');
        time.className = 'exact-chat-time';
        const timeWave = document.createElement('div');
        timeWave.className = 'exact-skeleton-wave';
        time.appendChild(timeWave);
        
        header.appendChild(name);
        header.appendChild(time);
        
        // Последнее сообщение
        const message = document.createElement('div');
        message.className = 'exact-chat-message';
        const messageWave = document.createElement('div');
        messageWave.className = 'exact-skeleton-wave';
        message.appendChild(messageWave);
        
        info.appendChild(header);
        info.appendChild(message);
        
        skeleton.appendChild(avatar);
        skeleton.appendChild(info);
        
        return skeleton;
    }
    
    createExactMessageSkeleton(isMy = false, lineCount = 2) {
        const skeleton = document.createElement('div');
        skeleton.className = `exact-message-skeleton ${isMy ? 'my' : 'other'}`;
        
        // Создаем линии сообщения
        for (let i = 0; i < lineCount; i++) {
            const line = document.createElement('div');
            line.className = 'exact-message-line';
            
            // Последняя линия короче (как в реальных сообщениях)
            if (i === lineCount - 1 && lineCount > 1) {
                line.style.width = '70%';
            }
            
            const wave = document.createElement('div');
            wave.className = 'exact-skeleton-wave';
            line.appendChild(wave);
            
            skeleton.appendChild(line);
        }
        
        return skeleton;
    }
    
    createExactUserSkeleton() {
        // Пользователь почти такой же как чат, но без времени
        const skeleton = document.createElement('div');
        skeleton.className = 'exact-chat-skeleton';
        
        // Аватар
        const avatar = document.createElement('div');
        avatar.className = 'exact-chat-avatar';
        const avatarWave = document.createElement('div');
        avatarWave.className = 'exact-skeleton-wave';
        avatar.appendChild(avatarWave);
        
        // Информация
        const info = document.createElement('div');
        info.className = 'exact-chat-info';
        
        // Только имя
        const name = document.createElement('div');
        name.className = 'exact-chat-name';
        name.style.marginBottom = '6px';
        const nameWave = document.createElement('div');
        nameWave.className = 'exact-skeleton-wave';
        name.appendChild(nameWave);
        
        // Статус (как .user-item-status)
        const status = document.createElement('div');
        status.className = 'exact-chat-time';
        status.style.width = '60px';
        const statusWave = document.createElement('div');
        statusWave.className = 'exact-skeleton-wave';
        status.appendChild(statusWave);
        
        info.appendChild(name);
        info.appendChild(status);
        
        skeleton.appendChild(avatar);
        skeleton.appendChild(info);
        
        return skeleton;
    }
    
    showExactChatsSkeletons(count = 4) {
        const container = document.getElementById('chatsList');
        if (!container) return;
        
        // Очищаем и добавляем скелетоны
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            container.appendChild(this.createExactChatSkeleton());
        }
    }
    
    showExactMessagesSkeletons() {
        const container = document.getElementById('messagesContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Реалистичная последовательность сообщений
        const messages = [
            { isMy: false, lines: 2 },  // Чужое
            { isMy: true, lines: 1 },   // Мое короткое
            { isMy: false, lines: 3 },  // Чужое длинное
            { isMy: true, lines: 2 },   // Мое среднее
            { isMy: false, lines: 1 }   // Чужое короткое
        ];
        
        messages.forEach(msg => {
            container.appendChild(this.createExactMessageSkeleton(msg.isMy, msg.lines));
        });
    }
    
    showExactUsersSkeletons(count = 3) {
        const container = document.getElementById('usersList');
        if (!container) return;
        
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            container.appendChild(this.createExactUserSkeleton());
        }
    }
    
    setupExactObservers() {
        // Заменяем стандартные загрузчики на лету
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.addedNodes.length) {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1 && node.classList) {
                            // Если появился загрузчик
                            if (node.classList.contains('empty-chat')) {
                                const loadingDots = node.querySelector('.loading-dots');
                                if (loadingDots) {
                                    setTimeout(() => {
                                        const parent = node.parentElement;
                                        if (parent) {
                                            if (parent.id === 'chatsList') {
                                                this.showExactChatsSkeletons(4);
                                            } else if (parent.id === 'messagesContainer') {
                                                this.showExactMessagesSkeletons();
                                            } else if (parent.id === 'usersList') {
                                                this.showExactUsersSkeletons(3);
                                            }
                                        }
                                    }, 10);
                                }
                            }
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    patchExactFunctions() {
        // Патчим только если функции существуют
        const originalLoadChats = window.loadChatsList;
        if (originalLoadChats && typeof originalLoadChats === 'function') {
            window.loadChatsList = function() {
                this.showExactChatsSkeletons(4);
                setTimeout(() => originalLoadChats.apply(this, arguments), 50);
            }.bind(this);
        }
        
        const originalLoadMessages = window.loadMessages;
        if (originalLoadMessages && typeof originalLoadMessages === 'function') {
            window.loadMessages = function(chatId) {
                this.showExactMessagesSkeletons();
                setTimeout(() => originalLoadMessages.apply(this, arguments), 50);
            }.bind(this);
        }
    }
}

// Простая инициализация
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.ExactSkeleton = new ExactSkeleton();
        
        // Если пользователь уже вошел, показываем скелетоны чатов
        const username = localStorage.getItem('quantumUsername');
        if (username) {
            const chatsList = document.getElementById('chatsList');
            if (chatsList && chatsList.querySelector('.empty-chat')) {
                window.ExactSkeleton.showExactChatsSkeletons(4);
            }
        }
        
        console.log('Exact Skeletons loaded - точные копии элементов!');
    }, 500);
});