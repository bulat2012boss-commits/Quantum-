// spoiler-system.js - Система текстовых спойлеров для Quantum Messenger
// Версия 1.0.0 - Простая и рабочая для телефонов

// Инициализация системы спойлеров
document.addEventListener('DOMContentLoaded', function() {
    console.log('Система спойлеров инициализирована');
    
    // Обработчик отправки сообщений для замены спойлеров
    const originalSendMessage = window.sendMessage;
    
    if (originalSendMessage) {
        window.sendMessage = function() {
            // Получаем текущий текст из поля ввода
            const messageInput = document.getElementById('messageInput');
            if (messageInput) {
                // Обрабатываем спойлеры перед отправкой
                messageInput.value = processSpoilersBeforeSend(messageInput.value);
            }
            
            // Вызываем оригинальную функцию
            return originalSendMessage.apply(this, arguments);
        };
    }
    
    // Обработчик для отображения сообщений со спойлерами
    observeNewMessages();
});

// Обработка спойлеров перед отправкой сообщения
function processSpoilersBeforeSend(text) {
    if (!text) return text;
    
    // Регулярное выражение для поиска спойлеров ||текст||
    const spoilerRegex = /\|\|([^|]+?)\|\|/g;
    
    // Заменяем спойлеры на специальные метки для хранения
    return text.replace(spoilerRegex, function(match, spoilerText) {
        // Генерируем уникальный ID для спойлера
        const spoilerId = 'spoiler_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Создаем зашифрованное представление (для безопасности)
        const encryptedText = btoa(unescape(encodeURIComponent(spoilerText)));
        
        // Возвращаем метку спойлера
        return `[SPOILER id="${spoilerId}" encrypted="${encryptedText}"]`;
    });
}

// Обработка полученных сообщений со спойлерами
function processReceivedMessage(messageText) {
    if (!messageText) return messageText;
    
    // Регулярное выражение для поиска меток спойлеров
    const spoilerTagRegex = /\[SPOILER id="([^"]+)" encrypted="([^"]+)"\]/g;
    
    let processedText = messageText;
    let match;
    
    // Находим все спойлеры в сообщении
    while ((match = spoilerTagRegex.exec(messageText)) !== null) {
        const fullMatch = match[0];
        const spoilerId = match[1];
        const encryptedText = match[2];
        
        // Создаем HTML для спойлера
        const spoilerHtml = createSpoilerElement(spoilerId, encryptedText);
        
        // Заменяем метку на HTML элемент
        processedText = processedText.replace(fullMatch, spoilerHtml);
    }
    
    return processedText;
}

// Создание HTML элемента спойлера
function createSpoilerElement(spoilerId, encryptedText) {
    try {
        // Расшифровываем текст (из base64)
        const decodedText = decodeURIComponent(escape(atob(encryptedText)));
        
        // Создаем элемент спойлера
        return `
            <span class="quantum-spoiler" data-spoiler-id="${spoilerId}" onclick="toggleSpoiler(this)">
                <span class="spoiler-hidden">████████</span>
                <span class="spoiler-text" style="display: none;">${escapeHtml(decodedText)}</span>
            </span>
        `;
    } catch (error) {
        console.error('Ошибка обработки спойлера:', error);
        return '[Ошибка спойлера]';
    }
}

// Переключение видимости спойлера
function toggleSpoiler(element) {
    if (!element) return;
    
    // Находим элементы внутри спойлера
    const hiddenElement = element.querySelector('.spoiler-hidden');
    const textElement = element.querySelector('.spoiler-text');
    
    if (!hiddenElement || !textElement) return;
    
    // Переключаем видимость
    if (hiddenElement.style.display !== 'none') {
        // Показываем текст
        hiddenElement.style.display = 'none';
        textElement.style.display = 'inline';
        element.classList.add('spoiler-revealed');
        
        // Добавляем анимацию раскрытия
        element.style.animation = 'spoilerReveal 0.3s ease';
        
        // Удаляем анимацию после завершения
        setTimeout(() => {
            element.style.animation = '';
        }, 300);
    } else {
        // Скрываем текст
        hiddenElement.style.display = 'inline';
        textElement.style.display = 'none';
        element.classList.remove('spoiler-revealed');
    }
}

// Экранирование HTML для безопасности
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Наблюдение за новыми сообщениями
function observeNewMessages() {
    // Наблюдаем за изменениями в контейнере сообщений
    const messagesContainer = document.getElementById('messagesContainer');
    
    if (!messagesContainer) {
        // Если контейнер еще не загружен, ждем
        setTimeout(observeNewMessages, 500);
        return;
    }
    
    // Создаем наблюдатель за изменениями DOM
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length) {
                // Проверяем каждый добавленный узел
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1 && node.classList && node.classList.contains('message')) {
                        // Обрабатываем сообщения внутри добавленного элемента
                        processMessageElement(node);
                    }
                });
            }
        });
    });
    
    // Начинаем наблюдение
    observer.observe(messagesContainer, {
        childList: true,
        subtree: true
    });
}

// Обработка элемента сообщения
function processMessageElement(messageElement) {
    // Находим текстовые элементы в сообщении
    const textElements = messageElement.querySelectorAll('.message > div:first-child, .message-text, .message-content');
    
    textElements.forEach(function(element) {
        if (element.innerHTML) {
            // Обрабатываем спойлеры в тексте
            element.innerHTML = processReceivedMessage(element.innerHTML);
        }
    });
    
    // Также проверяем сам текст элемента, если нет дочерних элементов
    if (!messageElement.querySelector('.quantum-spoiler') && messageElement.textContent) {
        const processedText = processReceivedMessage(messageElement.innerHTML);
        if (processedText !== messageElement.innerHTML) {
            messageElement.innerHTML = processedText;
        }
    }
}

// Инициализация системы при загрузке чата
function initSpoilerSystem() {
    // Обрабатываем уже загруженные сообщения
    const messages = document.querySelectorAll('.message');
    messages.forEach(processMessageElement);
    
    // Добавляем CSS стили для спойлеров
    addSpoilerStyles();
    
    console.log('Система спойлеров готова к работе');
}

// Добавление CSS стилей для спойлеров
function addSpoilerStyles() {
    // Проверяем, не добавлены ли стили уже
    if (document.getElementById('spoiler-styles')) return;
    
    const styleElement = document.createElement('style');
    styleElement.id = 'spoiler-styles';
    
    styleElement.textContent = `
        /* Стили для текстовых спойлеров */
        .quantum-spoiler {
            background-color: #6c757d;
            color: transparent;
            border-radius: 4px;
            padding: 2px 6px;
            margin: 0 2px;
            cursor: pointer;
            user-select: none;
            transition: all 0.3s ease;
            display: inline-block;
            position: relative;
            overflow: hidden;
            font-family: inherit;
            line-height: 1.4;
        }
        
        .quantum-spoiler:hover {
            background-color: #5a6268;
        }
        
        .quantum-spoiler.spoiler-revealed {
            background-color: rgba(108, 117, 125, 0.1);
            color: inherit;
            cursor: default;
        }
        
        .spoiler-hidden {
            display: inline-block;
            letter-spacing: 2px;
            font-weight: bold;
        }
        
        .spoiler-text {
            display: none;
            color: inherit;
            font-weight: normal;
        }
        
        /* Анимация раскрытия спойлера */
        @keyframes spoilerReveal {
            0% {
                background-color: #6c757d;
                color: transparent;
            }
            50% {
                background-color: rgba(108, 117, 125, 0.5);
            }
            100% {
                background-color: rgba(108, 117, 125, 0.1);
                color: inherit;
            }
        }
        
        /* Адаптация для мобильных устройств */
        @media (max-width: 768px) {
            .quantum-spoiler {
                padding: 3px 8px;
                margin: 0 3px;
                min-height: 24px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
            }
            
            .quantum-spoiler:active {
                transform: scale(0.95);
            }
            
            /* Улучшаем доступность для касаний */
            .quantum-spoiler::after {
                content: '';
                position: absolute;
                top: -10px;
                left: -10px;
                right: -10px;
                bottom: -10px;
            }
        }
        
        /* Для светлой темы */
        .light-theme .quantum-spoiler {
            background-color: #e0e0e0;
        }
        
        .light-theme .quantum-spoiler:hover {
            background-color: #d0d0d0;
        }
        
        .light-theme .quantum-spoiler.spoiler-revealed {
            background-color: rgba(224, 224, 224, 0.3);
        }
    `;
    
    document.head.appendChild(styleElement);
}

// Функция для тестирования системы
function testSpoilerSystem() {
    const testMessage = "Привет! Посмотри на этот спойлер: ||секретный текст||. А вот еще один: ||второй секрет||.";
    console.log("Оригинальное сообщение:", testMessage);
    console.log("После обработки:", processSpoilersBeforeSend(testMessage));
}

// Экспортируем функции для глобального использования
window.processSpoilersBeforeSend = processSpoilersBeforeSend;
window.processReceivedMessage = processReceivedMessage;
window.toggleSpoiler = toggleSpoiler;
window.initSpoilerSystem = initSpoilerSystem;

// Автоматическая инициализация
setTimeout(initSpoilerSystem, 1000);