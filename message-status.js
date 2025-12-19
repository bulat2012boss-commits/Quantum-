/**
 * Quantum Messenger - Система верификации аккаунтов
 * Версия 1.0.0
 * Автор: Quantum Team
 * 
 * Для "Бабаев Булат (0515)" показывается:
 * ⚛ Бабаев Булат [галочка как в первом коде]
 * При нажатии на галочку: "Этот аккаунт был официально верифицирован командой Quantum"
 */

// Основной конфиг системы верификации
const VERIFICATION_CONFIG = {
    verifiedUsers: {
        "Бабаев Булат (0515)": {
            displayName: "Бабаев Булат",
            verified: true,
            badgeColor: "#4facfe",
            isSpecial: true
        }
    },
    
    settings: {
        badgeAnimation: true,
        showTooltips: true,
        autoUpdateNames: true
    }
};

// Глобальные переменные системы
let verificationSystemActive = false;
let currentUserData = null;

// ============================================
// ОСНОВНЫЕ ФУНКЦИИ СИСТЕМЫ
// ============================================

/**
 * Проверяет, является ли пользователь верифицированным
 */
function checkUserVerification(fullName) {
    if (!fullName) return null;
    
    // Прямая проверка по полному имени
    if (VERIFICATION_CONFIG.verifiedUsers[fullName]) {
        return {
            ...VERIFICATION_CONFIG.verifiedUsers[fullName],
            originalName: fullName
        };
    }
    
    // Дополнительная проверка по шаблону "Имя (код)"
    const nameMatch = fullName.match(/^(.*?)\s*\((\d+)\)$/);
    if (nameMatch) {
        const name = nameMatch[1].trim();
        const code = nameMatch[2];
        
        // Проверка для Бабаев Булат
        if (name === "Бабаев Булат" && code === "0515") {
            return {
                displayName: "Бабаев Булат",
                verified: true,
                badgeColor: "#4facfe",
                isSpecial: true,
                originalName: fullName
            };
        }
    }
    
    return null;
}

/**
 * Получает отображаемое имя (без кода)
 */
function getDisplayName(fullName) {
    const verification = checkUserVerification(fullName);
    return verification ? verification.displayName : fullName;
}

/**
 * Создает HTML элемент кванта слева
 */
function createQuantumSymbol() {
    const quantum = document.createElement('span');
    quantum.className = 'quantum-symbol';
    quantum.innerHTML = '⚛';
    quantum.title = "Quantum Messenger";
    quantum.setAttribute('aria-label', 'Quantum Messenger');
    quantum.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        margin-right: 6px;
        flex-shrink: 0;
        vertical-align: middle;
        color: #4facfe;
        cursor: default;
    `;
    
    return quantum;
}

/**
 * Создает HTML элемент галочки верификации (как в оригинальном коде)
 */
function createVerificationBadge(options = {}) {
    const {
        size = "normal",
        animated = true,
        className = ""
    } = options;
    
    const badge = document.createElement('span');
    badge.className = `verified-badge ${size === 'large' ? 'verified-badge-large' : ''} ${animated ? 'pulse' : ''} ${className}`;
    badge.innerHTML = '<i class="fas fa-check"></i>';
    badge.title = "Этот аккаунт был официально верифицирован командой Quantum";
    badge.setAttribute('aria-label', 'Проверенный аккаунт командой Quantum');
    badge.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: ${size === 'large' ? '20px' : '16px'};
        height: ${size === 'large' ? '20px' : '16px'};
        background: linear-gradient(to right, #4facfe, #00f2fe);
        color: white;
        border-radius: 50%;
        font-size: ${size === 'large' ? '12px' : '10px'};
        margin-left: 5px;
        flex-shrink: 0;
        transition: transform 0.2s ease;
        vertical-align: middle;
        cursor: help;
    `;
    
    // Добавляем обработчик для показа тултипа при нажатии
    badge.addEventListener('click', function(e) {
        e.stopPropagation();
        showVerificationTooltip(this, "Этот аккаунт был официально верифицирован командой Quantum");
    });
    
    badge.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
    });
    
    badge.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
    
    if (VERIFICATION_CONFIG.settings.badgeAnimation) {
        badge.style.animation = 'verifiedPulse 2s infinite';
    }
    
    return badge;
}

/**
 * Обновляет имя пользователя, добавляя квант слева и галочку справа
 */
function updateUserNameElement(element, fullName) {
    if (!element || !fullName) return;
    
    const verification = checkUserVerification(fullName);
    if (!verification || !verification.verified) return;
    
    // Проверяем, не добавлена ли уже верстка
    if (element.querySelector('.quantum-symbol') || element.querySelector('.verified-badge')) return;
    
    // Создаем новый контейнер
    const container = document.createElement('span');
    container.className = 'verified-user-container';
    container.style.cssText = `
        display: inline-flex;
        align-items: center;
        gap: 4px;
    `;
    
    // Добавляем квант слева
    const quantum = createQuantumSymbol();
    container.appendChild(quantum);
    
    // Добавляем текст имени
    const textSpan = document.createElement('span');
    textSpan.className = 'verified-user-name';
    textSpan.textContent = verification.displayName;
    container.appendChild(textSpan);
    
    // Добавляем галочку справа (как в оригинале)
    const badge = createVerificationBadge();
    container.appendChild(badge);
    
    // Заменяем содержимое элемента
    element.innerHTML = '';
    element.appendChild(container);
}

/**
 * Показывает тултип при нажатии на галочку
 */
function showVerificationTooltip(element, text) {
    // Удаляем старый тултип, если есть
    const oldTooltip = document.querySelector('.verification-tooltip');
    if (oldTooltip) {
        oldTooltip.remove();
    }
    
    // Создаем новый тултип
    const tooltip = document.createElement('div');
    tooltip.className = 'verification-tooltip';
    tooltip.innerHTML = `
        <div class="tooltip-content">
            <i class="fas fa-shield-alt"></i>
            <div class="tooltip-text">${text}</div>
        </div>
    `;
    
    // Позиционируем тултип
    const rect = element.getBoundingClientRect();
    tooltip.style.cssText = `
        position: fixed;
        top: ${rect.bottom + 5}px;
        left: ${rect.left}px;
        background: rgba(15, 32, 39, 0.95);
        color: white;
        border-radius: 8px;
        padding: 10px 12px;
        z-index: 10000;
        max-width: 300px;
        font-size: 13px;
        animation: tooltipFadeIn 0.2s ease;
        border: 1px solid rgba(79, 172, 254, 0.3);
    `;
    
    // Стили для содержимого тултипа
    tooltip.querySelector('.tooltip-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
    `;
    
    tooltip.querySelector('.fa-shield-alt').style.cssText = `
        color: #4facfe;
        font-size: 14px;
    `;
    
    tooltip.querySelector('.tooltip-text').style.cssText = `
        line-height: 1.4;
    `;
    
    document.body.appendChild(tooltip);
    
    // Удаляем тултип через 3 секунды или при клике
    setTimeout(() => {
        if (tooltip.parentNode) {
            tooltip.style.opacity = '0';
            tooltip.style.transition = 'opacity 0.3s';
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 300);
        }
    }, 3000);
    
    // Удаляем при клике в любом месте
    document.addEventListener('click', function removeTooltip(e) {
        if (!tooltip.contains(e.target) && e.target !== element) {
            if (tooltip.parentNode) {
                tooltip.parentNode.removeChild(tooltip);
            }
            document.removeEventListener('click', removeTooltip);
        }
    }, { once: true });
}

/**
 * Обрабатывает все элементы с именами на странице
 */
function processAllNameElements() {
    // Поиск всех элементов, которые могут содержать имена пользователей
    const selectors = [
        '.user-name',
        '.chat-item-name',
        '.user-item-name',
        '.profile-name',
        '#chatUserName',
        '#profileName',
        '.sender'
    ];
    
    selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(element => {
            const text = element.textContent || element.innerText;
            if (text) {
                updateUserNameElement(element, text);
            }
        });
    });
}

// ============================================
// ПЕРЕХВАТ СОБЫТИЙ
// ============================================

/**
 * Перехватывает функцию входа в чат
 */
function interceptEnterChat() {
    const originalEnterBtn = document.getElementById('enterBtn');
    if (!originalEnterBtn) return;
    
    // Сохраняем оригинальную функцию
    const originalClickHandler = originalEnterBtn.onclick;
    
    // Создаем новую функцию
    originalEnterBtn.onclick = function(e) {
        // Получаем имя из поля ввода
        const nameInput = document.getElementById('nameInput');
        if (!nameInput) return;
        
        const fullName = nameInput.value.trim();
        if (!fullName) {
            alert("Пожалуйста, введите ваше имя");
            nameInput.focus();
            return;
        }
        
        // Обрабатываем верификацию
        const verification = checkUserVerification(fullName);
        const displayName = verification ? verification.displayName : fullName;
        const isVerified = verification ? verification.verified : false;
        
        // Сохраняем данные в localStorage
        localStorage.setItem('quantumUsername', fullName);
        localStorage.setItem('quantumDisplayName', displayName);
        localStorage.setItem('quantumIsVerified', isVerified);
        
        // Обновляем имя в поле ввода для отображения
        nameInput.value = displayName;
        
        // Вызываем оригинальную функцию, если она есть
        if (originalClickHandler) {
            originalClickHandler.call(this, e);
        }
        
        // Показываем уведомление
        showVerificationNotification(displayName, isVerified);
        
        // Запускаем обработку имен через 500мс
        setTimeout(processAllNameElements, 500);
    };
}

/**
 * Перехватывает обновление имен в чате
 */
function interceptChatUpdates() {
    // Мониторим изменения в DOM для динамического обновления
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.addedNodes.length) {
                setTimeout(processAllNameElements, 100);
            }
        });
    });
    
    // Начинаем наблюдение
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

/**
 * Перехватывает сохранение профиля
 */
function interceptProfileSave() {
    const saveBtn = document.getElementById('saveProfileBtn');
    if (!saveBtn) return;
    
    saveBtn.addEventListener('click', function() {
        const usernameInput = document.getElementById('usernameInput');
        if (!usernameInput) return;
        
        const fullName = usernameInput.value.trim();
        if (!fullName) return;
        
        // Обрабатываем верификацию
        const verification = checkUserVerification(fullName);
        if (verification && verification.verified) {
            // Обновляем поле с отображаемым именем
            usernameInput.value = verification.displayName;
            
            // Сохраняем оригинальное имя с кодом в скрытом поле
            setTimeout(() => {
                localStorage.setItem('quantumUsername', fullName);
                localStorage.setItem('quantumDisplayName', verification.displayName);
            }, 100);
        }
        
        // Через 300мс обновляем все имена на странице
        setTimeout(processAllNameElements, 300);
    });
}

// ============================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================

/**
 * Показывает уведомление о верификации
 */
function showVerificationNotification(name, isVerified) {
    if (!isVerified) return;
    
    const notification = document.createElement('div');
    notification.className = 'verification-notification';
    notification.innerHTML = `
        <span class="notification-quantum">⚛</span>
        <span>Аккаунт <strong>${name}</strong> верифицирован командой Quantum!</span>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: linear-gradient(to right, rgba(15, 32, 39, 0.95), rgba(32, 58, 67, 0.95));
        backdrop-filter: blur(10px);
        color: white;
        padding: 12px 20px;
        border-radius: 10px;
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        animation: slideInRight 0.3s ease;
        border: 1px solid rgba(79, 172, 254, 0.3);
        max-width: 350px;
    `;
    
    document.querySelector('.notification-quantum').style.cssText = `
        font-size: 18px;
        color: #4facfe;
    `;
    
    document.body.appendChild(notification);
    
    // Автоудаление через 4 секунды
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

/**
 * Добавляет CSS стили для системы верификации
 */
function addVerificationStyles() {
    // Проверяем, не добавлены ли уже стили
    if (document.querySelector('#verification-styles')) return;
    
    const styles = `
        /* Стили для системы верификации */
        .verified-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(to right, #4facfe, #00f2fe);
            color: white;
            border-radius: 50%;
            flex-shrink: 0;
            transition: transform 0.2s ease;
            vertical-align: middle;
            cursor: help;
        }
        
        .verified-badge:hover {
            transform: scale(1.1);
        }
        
        .verified-badge i {
            font-size: inherit;
        }
        
        .verified-badge-large {
            width: 20px;
            height: 20px;
            font-size: 12px;
        }
        
        .quantum-symbol {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            margin-right: 6px;
            flex-shrink: 0;
            vertical-align: middle;
            color: #4facfe;
            cursor: default;
        }
        
        .verified-user-container {
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }
        
        @keyframes verifiedPulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.9; }
            100% { transform: scale(1); opacity: 1; }
        }
        
        .verified-badge.pulse {
            animation: verifiedPulse 2s infinite;
        }
        
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes tooltipFadeIn {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        /* Для темной темы */
        .light-theme .verified-badge {
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .light-theme .quantum-symbol {
            color: #2b6cb0;
        }
    `;
    
    const styleElement = document.createElement('style');
    styleElement.id = 'verification-styles';
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
}

/**
 * Инициализирует всю систему верификации
 */
function initVerificationSystem() {
    if (verificationSystemActive) return;
    
    console.log('🔐 Инициализация системы верификации...');
    
    // 1. Добавляем стили
    addVerificationStyles();
    
    // 2. Загружаем данные текущего пользователя
    const savedName = localStorage.getItem('quantumUsername');
    if (savedName) {
        const verification = checkUserVerification(savedName);
        currentUserData = verification;
        
        if (verification && verification.verified) {
            console.log(`✓ Пользователь ${verification.displayName} верифицирован`);
            
            // Обновляем localStorage с правильными данными
            localStorage.setItem('quantumDisplayName', verification.displayName);
            localStorage.setItem('quantumIsVerified', 'true');
        }
    }
    
    // 3. Перехватываем события
    interceptEnterChat();
    interceptProfileSave();
    interceptChatUpdates();
    
    // 4. Обрабатываем все существующие элементы
    setTimeout(processAllNameElements, 1000);
    
    // 5. Дополнительные интервальные проверки
    setInterval(processAllNameElements, 3000);
    
    verificationSystemActive = true;
    console.log('✅ Система верификации активна');
}

// ============================================
// ГЛОБАЛЬНЫЙ ЭКСПОРТ
// ============================================

// Делаем функции доступными глобально
window.QuantumVerification = {
    checkUserVerification,
    getDisplayName,
    createVerificationBadge,
    createQuantumSymbol,
    updateUserNameElement,
    processAllNameElements,
    initVerificationSystem,
    config: VERIFICATION_CONFIG
};

// ============================================
// АВТОМАТИЧЕСКИЙ ЗАПУСК
// ============================================

// Запускаем систему при загрузке страницы
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(initVerificationSystem, 500);
    });
} else {
    setTimeout(initVerificationSystem, 500);
}

// Также запускаем при каждом обновлении страницы
window.addEventListener('load', function() {
    setTimeout(initVerificationSystem, 1000);
});