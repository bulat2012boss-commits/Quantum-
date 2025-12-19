// secret-chats.js - Система секретных чатов с PIN-кодом
class SecretChatsManager {
    constructor() {
        this.secretChats = new Map();
        this.currentUnlockedChats = new Set();
        this.loadSecretChats();
    }

    // Загрузка данных о секретных чатах из localStorage
    loadSecretChats() {
        try {
            const saved = localStorage.getItem('quantumSecretChats');
            if (saved) {
                const data = JSON.parse(saved);
                this.secretChats = new Map(data);
            }
        } catch (error) {
            console.error('Ошибка загрузки секретных чатов:', error);
        }
    }

    // Сохранение данных о секретных чатах в localStorage
    saveSecretChats() {
        try {
            const data = Array.from(this.secretChats.entries());
            localStorage.setItem('quantumSecretChats', JSON.stringify(data));
        } catch (error) {
            console.error('Ошибка сохранения секретных чатов:', error);
        }
    }

    // Проверка, является ли чат секретным
    isSecretChat(chatId) {
        return this.secretChats.has(chatId);
    }

    // Проверка, разблокирован ли секретный чат
    isChatUnlocked(chatId) {
        return this.currentUnlockedChats.has(chatId);
    }

    // Установка PIN-кода для чата
    setChatPin(chatId, pinCode, chatName = '') {
        if (pinCode.length < 4) {
            throw new Error('PIN-код должен содержать минимум 4 цифры');
        }

        if (!/^\d+$/.test(pinCode)) {
            throw new Error('PIN-код должен содержать только цифры');
        }

        // Сохраняем хеш PIN-кода (в реальном приложении используйте более безопасное хеширование)
        const pinHash = btoa(pinCode); // В продакшене используйте bcrypt или аналоги
        
        this.secretChats.set(chatId, {
            pinHash: pinHash,
            chatName: chatName,
            createdAt: Date.now(),
            failedAttempts: 0,
            lastAttempt: null
        });

        this.saveSecretChats();
        return true;
    }

    // Удаление PIN-кода для чата
    removeChatPin(chatId) {
        const removed = this.secretChats.delete(chatId);
        this.currentUnlockedChats.delete(chatId);
        if (removed) {
            this.saveSecretChats();
        }
        return removed;
    }

    // Проверка PIN-кода и разблокировка чата
    unlockChat(chatId, pinCode) {
        const chatData = this.secretChats.get(chatId);
        if (!chatData) {
            throw new Error('Чат не найден');
        }

        // Проверяем количество неудачных попыток
        const now = Date.now();
        if (chatData.failedAttempts >= 5) {
            const timeSinceLastAttempt = now - (chatData.lastAttempt || 0);
            if (timeSinceLastAttempt < 5 * 60 * 1000) { // 5 минут блокировки
                throw new Error('Слишком много неудачных попыток. Попробуйте через 5 минут.');
            } else {
                // Сбрасываем счетчик после истечения времени блокировки
                chatData.failedAttempts = 0;
            }
        }

        // Проверяем PIN-код
        const inputPinHash = btoa(pinCode);
        if (inputPinHash === chatData.pinHash) {
            // Успешная авторизация
            chatData.failedAttempts = 0;
            chatData.lastAttempt = now;
            this.currentUnlockedChats.add(chatId);
            this.saveSecretChats();
            return true;
        } else {
            // Неудачная попытка
            chatData.failedAttempts++;
            chatData.lastAttempt = now;
            this.saveSecretChats();
            
            const attemptsLeft = 5 - chatData.failedAttempts;
            if (attemptsLeft > 0) {
                throw new Error(`Неверный PIN-код. Осталось попыток: ${attemptsLeft}`);
            } else {
                throw new Error('Неверный PIN-код. Доступ заблокирован на 5 минут.');
            }
        }
    }

    // Блокировка чата
    lockChat(chatId) {
        this.currentUnlockedChats.delete(chatId);
    }

    // Блокировка всех чатов
    lockAllChats() {
        this.currentUnlockedChats.clear();
    }

    // Получение информации о секретном чате
    getChatInfo(chatId) {
        return this.secretChats.get(chatId);
    }

    // Получение списка всех секретных чатов
    getAllSecretChats() {
        return Array.from(this.secretChats.entries()).map(([chatId, data]) => ({
            chatId,
            ...data
        }));
    }

    // Проверка, требуется ли PIN для чата
    isPinRequired(chatId) {
        return this.isSecretChat(chatId) && !this.isChatUnlocked(chatId);
    }
}

// Глобальный экземпляр менеджера секретных чатов
window.secretChatsManager = new SecretChatsManager();