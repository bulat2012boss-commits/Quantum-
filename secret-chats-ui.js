// Quantum Messenger - Система PIN-кодов для чатов
class ChatPinSystem {
    constructor() {
        this.pinProtectedChats = new Map();
        this.loadPinProtectedChats();
    }

    // Загрузка защищенных PIN-кодом чатов из localStorage
    loadPinProtectedChats() {
        const saved = localStorage.getItem('quantumPinProtectedChats');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.pinProtectedChats = new Map(Object.entries(data));
            } catch (e) {
                console.error('Ошибка загрузки PIN-чатов:', e);
                this.pinProtectedChats = new Map();
            }
        }
    }

    // Сохранение защищенных PIN-кодом чатов в localStorage
    savePinProtectedChats() {
        const data = Object.fromEntries(this.pinProtectedChats);
        localStorage.setItem('quantumPinProtectedChats', JSON.stringify(data));
    }

    // Установка PIN-кода для чата
    setChatPin(chatId, pinCode) {
        if (!chatId || !pinCode) return false;
        
        // Хешируем PIN для безопасности (в реальном приложении используйте более сложное шифрование)
        const pinHash = this.hashPin(pinCode);
        this.pinProtectedChats.set(chatId, {
            pinHash: pinHash,
            createdAt: Date.now(),
            attempts: 0,
            lockedUntil: 0
        });
        
        this.savePinProtectedChats();
        return true;
    }

    // Удаление PIN-кода с чата
    removeChatPin(chatId) {
        const removed = this.pinProtectedChats.delete(chatId);
        if (removed) {
            this.savePinProtectedChats();
        }
        return removed;
    }

    // Проверка PIN-кода
    verifyChatPin(chatId, pinCode) {
        const chatData = this.pinProtectedChats.get(chatId);
        if (!chatData) return true; // Если PIN не установлен, доступ разрешен

        // Проверяем блокировку
        if (chatData.lockedUntil > Date.now()) {
            const minutesLeft = Math.ceil((chatData.lockedUntil - Date.now()) / 60000);
            throw new Error(`Чат заблокирован. Попробуйте через ${minutesLeft} минут.`);
        }

        // Проверяем PIN
        const pinHash = this.hashPin(pinCode);
        if (chatData.pinHash === pinHash) {
            // Сбрасываем счетчик попыток при успешном вводе
            chatData.attempts = 0;
            chatData.lockedUntil = 0;
            this.savePinProtectedChats();
            return true;
        } else {
            // Увеличиваем счетчик неудачных попыток
            chatData.attempts = (chatData.attempts || 0) + 1;
            
            // Блокируем после 3 неудачных попыток
            if (chatData.attempts >= 3) {
                chatData.lockedUntil = Date.now() + 5 * 60 * 1000; // 5 минут
                this.savePinProtectedChats();
                throw new Error('Слишком много неудачных попыток. Чат заблокирован на 5 минут.');
            }
            
            this.savePinProtectedChats();
            throw new Error(`Неверный PIN-код. Осталось попыток: ${3 - chatData.attempts}`);
        }
    }

    // Проверка, защищен ли чат PIN-кодом
    isChatPinProtected(chatId) {
        return this.pinProtectedChats.has(chatId);
    }

    // Получение информации о PIN-защите чата
    getChatPinInfo(chatId) {
        return this.pinProtectedChats.get(chatId);
    }

    // Простое хеширование PIN (в реальном приложении используйте более безопасные методы)
    hashPin(pin) {
        let hash = 0;
        for (let i = 0; i < pin.length; i++) {
            const char = pin.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    // Сброс блокировки (для административных целей)
    resetChatLock(chatId) {
        const chatData = this.pinProtectedChats.get(chatId);
        if (chatData) {
            chatData.attempts = 0;
            chatData.lockedUntil = 0;
            this.savePinProtectedChats();
            return true;
        }
        return false;
    }
}

// Глобальный экземпляр системы PIN-кодов
window.chatPinSystem = new ChatPinSystem();

// Функции для интеграции с основным интерфейсом
function initChatPinSystem() {
    // Добавляем опцию PIN-кода в меню чата
    addPinOptionToChatMenu();
    
    // Перехватываем открытие чатов для проверки PIN
    interceptChatOpening();
    
    console.log('Система PIN-кодов для чатов инициализирована');
}

// Добавление опции PIN-кода в меню чата
function addPinOptionToChatMenu() {
    // Ждем загрузки DOM
    setTimeout(() => {
        const chatMenuContent = document.getElementById('chatMenuContent');
        if (chatMenuContent) {
            // Проверяем, не добавлена ли уже опция
            if (!document.getElementById('pinChatOption')) {
                const pinOption = document.createElement('div');
                pinOption.className = 'chat-menu-item';
                pinOption.id = 'pinChatOption';
                pinOption.innerHTML = '<i class="fas fa-lock"></i> PIN-код чата';
                
                // Вставляем перед опцией "Заблокировать"
                const blockOption = document.getElementById('blockUserBtn');
                if (blockOption) {
                    chatMenuContent.insertBefore(pinOption, blockOption);
                } else {
                    chatMenuContent.appendChild(pinOption);
                }
                
                // Обработчик клика
                pinOption.addEventListener('click', showPinManagementModal);
            }
        }
    }, 1000);
}

// Перехват открытия чатов для проверки PIN
function interceptChatOpening() {
    const originalOpenChat = window.openChat;
    
    window.openChat = function(userId, userName, chatId = null) {
        const finalChatId = chatId || generateChatId(userId);
        
        // Проверяем, защищен ли чат PIN-кодом
        if (window.chatPinSystem.isChatPinProtected(finalChatId)) {
            showPinPrompt(finalChatId, userName, () => {
                // Колбэк при успешном вводе PIN
                originalOpenChat(userId, userName, chatId);
            });
        } else {
            // Если PIN не установлен, открываем чат как обычно
            originalOpenChat(userId, userName, chatId);
        }
    };
}

// Показ модального окна для ввода PIN-кода
function showPinPrompt(chatId, chatName, onSuccess) {
    // Создаем модальное окно для ввода PIN
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'pinPromptModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 350px;">
            <h3 style="text-align: center; margin-bottom: 20px;">
                <i class="fas fa-lock" style="color: #4facfe;"></i> Защищено PIN-кодом
            </h3>
            <div style="text-align: center; margin-bottom: 20px;">
                <p>Чат "<strong>${chatName}</strong>" защищен PIN-кодом</p>
            </div>
            <div style="margin-bottom: 20px;">
                <input type="password" 
                       id="pinInput" 
                       placeholder="Введите PIN-код" 
                       maxlength="6"
                       style="width: 100%; padding: 12px; text-align: center; font-size: 18px; letter-spacing: 3px;"
                       autocomplete="off">
                <div id="pinError" style="color: #ff6b6b; font-size: 12px; margin-top: 8px; text-align: center; display: none;"></div>
            </div>
            <div class="modal-buttons">
                <button class="modal-btn secondary" id="cancelPinBtn">Отмена</button>
                <button class="modal-btn primary" id="submitPinBtn">Открыть чат</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Фокусируемся на поле ввода
    const pinInput = document.getElementById('pinInput');
    pinInput.focus();
    
    // Обработчики событий
    document.getElementById('cancelPinBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    document.getElementById('submitPinBtn').addEventListener('click', () => {
        const pin = pinInput.value.trim();
        verifyAndOpenChat(chatId, pin, onSuccess, modal);
    });
    
    pinInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const pin = pinInput.value.trim();
            verifyAndOpenChat(chatId, pin, onSuccess, modal);
        }
    });
    
    // Ограничиваем ввод только цифрами
    pinInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
}

// Проверка PIN и открытие чата
function verifyAndOpenChat(chatId, pin, onSuccess, modal) {
    const errorDiv = document.getElementById('pinError');
    
    try {
        if (window.chatPinSystem.verifyChatPin(chatId, pin)) {
            document.body.removeChild(modal);
            onSuccess();
        }
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
        
        // Очищаем поле ввода
        document.getElementById('pinInput').value = '';
        
        // Перефокусируемся
        document.getElementById('pinInput').focus();
    }
}

// Модальное окно управления PIN-кодом
function showPinManagementModal() {
    if (!currentChatId) {
        showNotification('Чат не выбран');
        return;
    }
    
    const isProtected = window.chatPinSystem.isChatPinProtected(currentChatId);
    const chatInfo = window.chatPinSystem.getChatPinInfo(currentChatId);
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'pinManagementModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <h3 style="text-align: center; margin-bottom: 20px;">
                <i class="fas fa-lock" style="color: #4facfe;"></i> Управление PIN-кодом
            </h3>
            
            <div style="margin-bottom: 20px; text-align: center;">
                <p>Чат с <strong>${currentChatWithName}</strong></p>
                <p style="font-size: 12px; opacity: 0.7;">ID: ${currentChatId}</p>
            </div>
            
            ${isProtected ? `
                <div style="background: rgba(0, 184, 148, 0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: center;">
                    <i class="fas fa-shield-alt" style="color: #00b894;"></i>
                    <p style="margin: 5px 0; color: #00b894;">Чат защищен PIN-кодом</p>
                    <p style="font-size: 12px; margin: 0;">Установлен: ${new Date(chatInfo.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <button class="modal-btn secondary" id="changePinBtn" style="width: 100%; margin-bottom: 10px;">
                        <i class="fas fa-key"></i> Изменить PIN-код
                    </button>
                    <button class="modal-btn danger" id="removePinBtn" style="width: 100%;">
                        <i class="fas fa-unlock"></i> Удалить PIN-код
                    </button>
                </div>
            ` : `
                <div style="background: rgba(255, 107, 107, 0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: center;">
                    <i class="fas fa-unlock" style="color: #ff6b6b;"></i>
                    <p style="margin: 5px 0; color: #ff6b6b;">Чат не защищен</p>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <input type="password" 
                           id="newPinInput" 
                           placeholder="Введите новый PIN-код (4-6 цифр)" 
                           maxlength="6"
                           style="width: 100%; padding: 12px; margin-bottom: 10px; text-align: center; font-size: 16px; letter-spacing: 2px;"
                           autocomplete="off">
                    <input type="password" 
                           id="confirmPinInput" 
                           placeholder="Подтвердите PIN-код" 
                           maxlength="6"
                           style="width: 100%; padding: 12px; text-align: center; font-size: 16px; letter-spacing: 2px;"
                           autocomplete="off">
                    <div id="pinSetupError" style="color: #ff6b6b; font-size: 12px; margin-top: 8px; text-align: center; display: none;"></div>
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn secondary" id="cancelPinSetupBtn">Отмена</button>
                    <button class="modal-btn primary" id="setPinBtn">Установить PIN</button>
                </div>
            `}
        </div>
    `;
    
    document.body.appendChild(modal);
    chatMenuContent.classList.remove('active');
    
    // Обработчики для незащищенного чата
    if (!isProtected) {
        const newPinInput = document.getElementById('newPinInput');
        const confirmPinInput = document.getElementById('confirmPinInput');
        
        // Ограничиваем ввод только цифрами
        [newPinInput, confirmPinInput].forEach(input => {
            input.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        });
        
        document.getElementById('cancelPinSetupBtn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        document.getElementById('setPinBtn').addEventListener('click', setNewPin);
        
        newPinInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') setNewPin();
        });
        
        confirmPinInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') setNewPin();
        });
    } else {
        // Обработчики для защищенного чата
        document.getElementById('changePinBtn').addEventListener('click', showChangePinModal);
        document.getElementById('removePinBtn').addEventListener('click', removePinFromChat);
    }
}

// Установка нового PIN-кода
function setNewPin() {
    const newPin = document.getElementById('newPinInput').value.trim();
    const confirmPin = document.getElementById('confirmPinInput').value.trim();
    const errorDiv = document.getElementById('pinSetupError');
    
    if (!newPin || !confirmPin) {
        errorDiv.textContent = 'Введите и подтвердите PIN-код';
        errorDiv.style.display = 'block';
        return;
    }
    
    if (newPin.length < 4) {
        errorDiv.textContent = 'PIN-код должен содержать минимум 4 цифры';
        errorDiv.style.display = 'block';
        return;
    }
    
    if (newPin !== confirmPin) {
        errorDiv.textContent = 'PIN-коды не совпадают';
        errorDiv.style.display = 'block';
        return;
    }
    
    if (window.chatPinSystem.setChatPin(currentChatId, newPin)) {
        document.body.removeChild(document.getElementById('pinManagementModal'));
        showNotification('PIN-код успешно установлен');
    } else {
        errorDiv.textContent = 'Ошибка установки PIN-кода';
        errorDiv.style.display = 'block';
    }
}

// Показ модального окна для изменения PIN-кода
function showChangePinModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'changePinModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <h3 style="text-align: center; margin-bottom: 20px;">
                <i class="fas fa-key" style="color: #4facfe;"></i> Изменение PIN-кода
            </h3>
            
            <div style="margin-bottom: 20px;">
                <input type="password" 
                       id="currentPinInput" 
                       placeholder="Текущий PIN-код" 
                       maxlength="6"
                       style="width: 100%; padding: 12px; margin-bottom: 10px; text-align: center; font-size: 16px; letter-spacing: 2px;"
                       autocomplete="off">
                <input type="password" 
                       id="newPinChangeInput" 
                       placeholder="Новый PIN-код (4-6 цифр)" 
                       maxlength="6"
                       style="width: 100%; padding: 12px; margin-bottom: 10px; text-align: center; font-size: 16px; letter-spacing: 2px;"
                       autocomplete="off">
                <input type="password" 
                       id="confirmNewPinInput" 
                       placeholder="Подтвердите новый PIN-код" 
                       maxlength="6"
                       style="width: 100%; padding: 12px; text-align: center; font-size: 16px; letter-spacing: 2px;"
                       autocomplete="off">
                <div id="changePinError" style="color: #ff6b6b; font-size: 12px; margin-top: 8px; text-align: center; display: none;"></div>
            </div>
            
            <div class="modal-buttons">
                <button class="modal-btn secondary" id="cancelChangePinBtn">Отмена</button>
                <button class="modal-btn primary" id="confirmChangePinBtn">Изменить PIN</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Ограничиваем ввод только цифрами
    const inputs = ['currentPinInput', 'newPinChangeInput', 'confirmNewPinInput'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    });
    
    document.getElementById('cancelChangePinBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    document.getElementById('confirmChangePinBtn').addEventListener('click', changePin);
}

// Изменение PIN-кода
function changePin() {
    const currentPin = document.getElementById('currentPinInput').value.trim();
    const newPin = document.getElementById('newPinChangeInput').value.trim();
    const confirmPin = document.getElementById('confirmNewPinInput').value.trim();
    const errorDiv = document.getElementById('changePinError');
    
    try {
        // Проверяем текущий PIN
        if (!window.chatPinSystem.verifyChatPin(currentChatId, currentPin)) {
            return;
        }
        
        if (!newPin || !confirmPin) {
            errorDiv.textContent = 'Введите и подтвердите новый PIN-код';
            errorDiv.style.display = 'block';
            return;
        }
        
        if (newPin.length < 4) {
            errorDiv.textContent = 'PIN-код должен содержать минимум 4 цифры';
            errorDiv.style.display = 'block';
            return;
        }
        
        if (newPin !== confirmPin) {
            errorDiv.textContent = 'Новые PIN-коды не совпадают';
            errorDiv.style.display = 'block';
            return;
        }
        
        // Устанавливаем новый PIN
        if (window.chatPinSystem.setChatPin(currentChatId, newPin)) {
            document.body.removeChild(document.getElementById('changePinModal'));
            document.body.removeChild(document.getElementById('pinManagementModal'));
            showNotification('PIN-код успешно изменен');
        } else {
            errorDiv.textContent = 'Ошибка изменения PIN-кода';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

// Удаление PIN-кода с чата
function removePinFromChat() {
    if (confirm('Вы уверены, что хотите удалить PIN-код с этого чата?')) {
        if (window.chatPinSystem.removeChatPin(currentChatId)) {
            document.body.removeChild(document.getElementById('pinManagementModal'));
            showNotification('PIN-код удален');
        } else {
            showNotification('Ошибка удаления PIN-кода');
        }
    }
}

// Инициализация системы при загрузке
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initChatPinSystem, 2000);
});