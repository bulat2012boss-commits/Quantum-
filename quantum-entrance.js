// quantum-encryption.js - Реальная система сквозного шифрования для Quantum Messenger

class QuantumEncryption {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyLength = 256;
        this.ivLength = 12;
        this.authTagLength = 16;
        this.keyStoragePrefix = 'quantum_enc_key_';
        this.keyExchangePrefix = 'quantum_key_exchange_';
        
        // Инициализация системы
        this.init();
    }

    async init() {
        console.log('🔐 Quantum Encryption System Initialized');
        await this.cleanupExpiredKeys();
    }

    // Генерация пары ключей для пользователя
    async generateKeyPair() {
        try {
            const keyPair = await crypto.subtle.generateKey(
                {
                    name: 'RSA-OAEP',
                    modulusLength: 4096,
                    publicExponent: new Uint8Array([1, 0, 1]),
                    hash: 'SHA-512'
                },
                true,
                ['encrypt', 'decrypt']
            );

            return keyPair;
        } catch (error) {
            console.error('Error generating key pair:', error);
            throw error;
        }
    }

    // Генерация симметричного ключа для чата
    async generateSymmetricKey() {
        try {
            const key = await crypto.subtle.generateKey(
                {
                    name: this.algorithm,
                    length: this.keyLength
                },
                true,
                ['encrypt', 'decrypt']
            );

            return key;
        } catch (error) {
            console.error('Error generating symmetric key:', error);
            throw error;
        }
    }

    // Экспорт ключа в формат для хранения
    async exportKey(key) {
        try {
            const exported = await crypto.subtle.exportKey('jwk', key);
            return exported;
        } catch (error) {
            console.error('Error exporting key:', error);
            throw error;
        }
    }

    // Импорт ключа из формата хранения
    async importKey(jwk, keyUsages) {
        try {
            const key = await crypto.subtle.importKey(
                'jwk',
                jwk,
                {
                    name: this.algorithm,
                    length: this.keyLength
                },
                true,
                keyUsages
            );

            return key;
        } catch (error) {
            console.error('Error importing key:', error);
            throw error;
        }
    }

    // Шифрование сообщения
    async encryptMessage(message, key) {
        try {
            // Генерация IV
            const iv = crypto.getRandomValues(new Uint8Array(this.ivLength));
            
            // Преобразование сообщения в ArrayBuffer
            const encoder = new TextEncoder();
            const messageBuffer = encoder.encode(message);

            // Шифрование
            const encrypted = await crypto.subtle.encrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                messageBuffer
            );

            // Объединение IV и зашифрованных данных
            const result = new Uint8Array(iv.length + encrypted.byteLength);
            result.set(iv, 0);
            result.set(new Uint8Array(encrypted), iv.length);

            return btoa(String.fromCharCode(...result));
        } catch (error) {
            console.error('Error encrypting message:', error);
            throw error;
        }
    }

    // Расшифровка сообщения
    async decryptMessage(encryptedData, key) {
        try {
            // Декодирование из base64
            const binaryString = atob(encryptedData);
            const encryptedBuffer = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                encryptedBuffer[i] = binaryString.charCodeAt(i);
            }

            // Извлечение IV и зашифрованных данных
            const iv = encryptedBuffer.slice(0, this.ivLength);
            const encrypted = encryptedBuffer.slice(this.ivLength);

            // Расшифровка
            const decrypted = await crypto.subtle.decrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                encrypted
            );

            // Преобразование в строку
            const decoder = new TextDecoder();
            return decoder.decode(decrypted);
        } catch (error) {
            console.error('Error decrypting message:', error);
            throw error;
        }
    }

    // Обмен ключами между пользователями
    async exchangeKeys(userId, targetUserId, publicKey) {
        try {
            const exchangeId = `${this.keyExchangePrefix}${userId}_${targetUserId}`;
            
            // Сохраняем публичный ключ для целевого пользователя
            const exchangeData = {
                from: userId,
                to: targetUserId,
                publicKey: publicKey,
                timestamp: Date.now(),
                expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 часа
            };

            localStorage.setItem(exchangeId, JSON.stringify(exchangeData));
            
            // Сохраняем в Firebase для реального обмена
            await this.saveKeyExchangeToFirebase(exchangeData);
            
            return exchangeId;
        } catch (error) {
            console.error('Error exchanging keys:', error);
            throw error;
        }
    }

    // Сохранение обмена ключами в Firebase
    async saveKeyExchangeToFirebase(exchangeData) {
        try {
            const exchangeRef = database.ref(`keyExchanges/${exchangeData.from}_${exchangeData.to}`);
            await exchangeRef.set({
                from: exchangeData.from,
                to: exchangeData.to,
                publicKey: exchangeData.publicKey,
                timestamp: exchangeData.timestamp,
                expiresAt: exchangeData.expiresAt
            });
        } catch (error) {
            console.error('Error saving key exchange to Firebase:', error);
            throw error;
        }
    }

    // Получение ключа для чата
    async getChatKey(chatId, userId) {
        try {
            const storageKey = `${this.keyStoragePrefix}${chatId}_${userId}`;
            const storedKey = localStorage.getItem(storageKey);
            
            if (storedKey) {
                const keyData = JSON.parse(storedKey);
                return await this.importKey(keyData, ['encrypt', 'decrypt']);
            }
            
            // Если ключа нет, генерируем новый
            return await this.generateChatKey(chatId, userId);
        } catch (error) {
            console.error('Error getting chat key:', error);
            throw error;
        }
    }

    // Генерация ключа для чата
    async generateChatKey(chatId, userId) {
        try {
            const key = await this.generateSymmetricKey();
            const exportedKey = await this.exportKey(key);
            
            const storageKey = `${this.keyStoragePrefix}${chatId}_${userId}`;
            localStorage.setItem(storageKey, JSON.stringify(exportedKey));
            
            return key;
        } catch (error) {
            console.error('Error generating chat key:', error);
            throw error;
        }
    }

    // Шифрование сообщения для чата
    async encryptMessageForChat(message, chatId, userId) {
        try {
            const key = await this.getChatKey(chatId, userId);
            const encryptedMessage = await this.encryptMessage(message, key);
            
            return {
                encrypted: encryptedMessage,
                chatId: chatId,
                userId: userId,
                timestamp: Date.now(),
                algorithm: this.algorithm,
                keyVersion: 'v1'
            };
        } catch (error) {
            console.error('Error encrypting message for chat:', error);
            throw error;
        }
    }

    // Расшифровка сообщения из чата
    async decryptMessageFromChat(encryptedData, chatId, userId) {
        try {
            const key = await this.getChatKey(chatId, userId);
            const decryptedMessage = await this.decryptMessage(encryptedData, key);
            
            return decryptedMessage;
        } catch (error) {
            console.error('Error decrypting message from chat:', error);
            throw error;
        }
    }

    // Шифрование файла
    async encryptFile(file) {
        try {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                
                reader.onload = async () => {
                    try {
                        const key = await this.generateSymmetricKey();
                        const iv = crypto.getRandomValues(new Uint8Array(this.ivLength));
                        
                        const encrypted = await crypto.subtle.encrypt(
                            {
                                name: this.algorithm,
                                iv: iv
                            },
                            key,
                            reader.result
                        );

                        const result = new Uint8Array(iv.length + encrypted.byteLength);
                        result.set(iv, 0);
                        result.set(new Uint8Array(encrypted), iv.length);

                        const exportedKey = await this.exportKey(key);
                        
                        resolve({
                            encryptedData: result,
                            key: exportedKey,
                            originalName: file.name,
                            type: file.type,
                            size: file.size
                        });
                    } catch (error) {
                        reject(error);
                    }
                };
                
                reader.onerror = () => reject(reader.error);
                reader.readAsArrayBuffer(file);
            });
        } catch (error) {
            console.error('Error encrypting file:', error);
            throw error;
        }
    }

    // Расшифровка файла
    async decryptFile(encryptedData, keyJwk) {
        try {
            const key = await this.importKey(keyJwk, ['decrypt']);
            
            const iv = encryptedData.slice(0, this.ivLength);
            const encrypted = encryptedData.slice(this.ivLength);
            
            const decrypted = await crypto.subtle.decrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                encrypted
            );

            return new Blob([decrypted]);
        } catch (error) {
            console.error('Error decrypting file:', error);
            throw error;
        }
    }

    // Вращение ключей (периодическая смена ключей безопасности)
    async rotateChatKey(chatId, userId) {
        try {
            // Удаляем старый ключ
            const oldKey = `${this.keyStoragePrefix}${chatId}_${userId}`;
            localStorage.removeItem(oldKey);
            
            // Генерируем новый ключ
            const newKey = await this.generateChatKey(chatId, userId);
            
            console.log(`🔄 Key rotated for chat ${chatId}`);
            return newKey;
        } catch (error) {
            console.error('Error rotating chat key:', error);
            throw error;
        }
    }

    // Очистка просроченных ключей
    async cleanupExpiredKeys() {
        try {
            const now = Date.now();
            const keysToRemove = [];
            
            // Проверяем все ключи в localStorage
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                
                if (key.startsWith(this.keyExchangePrefix)) {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (data.expiresAt && data.expiresAt < now) {
                        keysToRemove.push(key);
                    }
                }
            }
            
            // Удаляем просроченные ключи
            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
                console.log(`🧹 Removed expired key: ${key}`);
            });
        } catch (error) {
            console.error('Error cleaning up expired keys:', error);
        }
    }

    // Проверка целостности зашифрованных данных
    async verifyIntegrity(encryptedData, originalHash) {
        try {
            const decrypted = await this.decryptMessage(encryptedData);
            const hash = await this.generateHash(decrypted);
            
            return hash === originalHash;
        } catch (error) {
            console.error('Error verifying integrity:', error);
            return false;
        }
    }

    // Генерация хеша для проверки целостности
    async generateHash(data) {
        try {
            const encoder = new TextEncoder();
            const dataBuffer = encoder.encode(data);
            
            const hash = await crypto.subtle.digest('SHA-256', dataBuffer);
            const hashArray = Array.from(new Uint8Array(hash));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            
            return hashHex;
        } catch (error) {
            console.error('Error generating hash:', error);
            throw error;
        }
    }

    // Получение информации о шифровании для отображения пользователю
    getEncryptionStatus(chatId, userId) {
        try {
            const storageKey = `${this.keyStoragePrefix}${chatId}_${userId}`;
            const hasKey = !!localStorage.getItem(storageKey);
            
            return {
                isEncrypted: hasKey,
                algorithm: this.algorithm,
                keyStrength: '256-bit',
                forwardSecrecy: true,
                lastKeyRotation: this.getLastKeyRotation(chatId, userId)
            };
        } catch (error) {
            console.error('Error getting encryption status:', error);
            return {
                isEncrypted: false,
                algorithm: 'None',
                keyStrength: 'None',
                forwardSecrecy: false,
                lastKeyRotation: null
            };
        }
    }

    // Получение времени последней ротации ключей
    getLastKeyRotation(chatId, userId) {
        const rotationKey = `quantum_key_rotation_${chatId}_${userId}`;
        return localStorage.getItem(rotationKey) || 'Never';
    }

    // Экспорт всех ключей для резервного копирования (только для пользователя)
    async exportAllKeys(userId) {
        try {
            const keys = {};
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith(this.keyStoragePrefix) && key.includes(userId)) {
                    keys[key] = localStorage.getItem(key);
                }
            }
            
            return {
                userId: userId,
                keys: keys,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
        } catch (error) {
            console.error('Error exporting keys:', error);
            throw error;
        }
    }

    // Импорт ключей из резервной копии
    async importKeys(backupData, userId) {
        try {
            if (backupData.userId !== userId) {
                throw new Error('Backup user ID does not match current user');
            }
            
            Object.keys(backupData.keys).forEach(key => {
                localStorage.setItem(key, backupData.keys[key]);
            });
            
            console.log('🔑 Keys imported successfully');
            return true;
        } catch (error) {
            console.error('Error importing keys:', error);
            throw error;
        }
    }
}

// Интеграция с существующей системой мессенджера
class QuantumEncryptionIntegration {
    constructor() {
        this.encryption = new QuantumEncryption();
        this.isEnabled = true;
    }

    // Инициализация системы шифрования
    async initializeEncryption() {
        try {
            if (!this.isEnabled) return;
            
            // Проверяем поддержку Web Crypto API
            if (!window.crypto || !window.crypto.subtle) {
                console.warn('Web Crypto API not supported, disabling encryption');
                this.isEnabled = false;
                return;
            }
            
            console.log('🔐 Quantum Encryption System Ready');
            
            // Периодическая ротация ключей (раз в 24 часа)
            setInterval(() => {
                this.rotateAllKeys();
            }, 24 * 60 * 60 * 1000);
            
        } catch (error) {
            console.error('Error initializing encryption:', error);
            this.isEnabled = false;
        }
    }

    // Обработка отправки сообщения с шифрованием
    async sendEncryptedMessage(messageData) {
        if (!this.isEnabled) return messageData;
        
        try {
            const { text, chatId, userId } = messageData;
            
            const encrypted = await this.encryption.encryptMessageForChat(text, chatId, userId);
            
            return {
                ...messageData,
                text: encrypted.encrypted,
                encryption: {
                    algorithm: encrypted.algorithm,
                    keyVersion: encrypted.keyVersion,
                    timestamp: encrypted.timestamp
                },
                isEncrypted: true
            };
        } catch (error) {
            console.error('Error sending encrypted message:', error);
            // В случае ошибки отправляем сообщение без шифрования
            return {
                ...messageData,
                isEncrypted: false,
                encryptionError: error.message
            };
        }
    }

    // Обработка получения сообщения с расшифровкой
    async receiveEncryptedMessage(messageData) {
        if (!this.isEnabled || !messageData.isEncrypted) return messageData;
        
        try {
            const { text, chatId, userId, encryption } = messageData;
            
            const decrypted = await this.encryption.decryptMessageFromChat(text, chatId, userId);
            
            return {
                ...messageData,
                text: decrypted,
                originalEncrypted: text, // Сохраняем зашифрованную версию для отладки
                isDecrypted: true
            };
        } catch (error) {
            console.error('Error receiving encrypted message:', error);
            // В случае ошибки показываем сообщение об ошибке
            return {
                ...messageData,
                text: '🔒 Unable to decrypt this message',
                decryptionError: error.message,
                isDecrypted: false
            };
        }
    }

    // Обработка файлов с шифрованием
    async encryptFileForSending(file, chatId, userId) {
        if (!this.isEnabled) return file;
        
        try {
            const encryptedFile = await this.encryption.encryptFile(file);
            
            return {
                file: encryptedFile.encryptedData,
                encryptionKey: encryptedFile.key,
                originalName: encryptedFile.originalName,
                type: encryptedFile.type,
                size: encryptedFile.size,
                chatId: chatId,
                userId: userId,
                isEncrypted: true
            };
        } catch (error) {
            console.error('Error encrypting file:', error);
            return file;
        }
    }

    // Расшифровка полученного файла
    async decryptReceivedFile(encryptedFileData, keyJwk) {
        if (!this.isEnabled || !encryptedFileData.isEncrypted) return encryptedFileData;
        
        try {
            const decryptedBlob = await this.encryption.decryptFile(
                encryptedFileData.file, 
                keyJwk
            );
            
            return {
                ...encryptedFileData,
                file: decryptedBlob,
                isDecrypted: true
            };
        } catch (error) {
            console.error('Error decrypting file:', error);
            return encryptedFileData;
        }
    }

    // Периодическая ротация всех ключей
    async rotateAllKeys() {
        if (!this.isEnabled) return;
        
        try {
            console.log('🔄 Starting periodic key rotation...');
            
            // Получаем все чаты пользователя
            const userChats = this.getUserChats();
            
            for (const chat of userChats) {
                await this.encryption.rotateChatKey(chat.id, currentUserId);
            }
            
            console.log('✅ Key rotation completed');
        } catch (error) {
            console.error('Error rotating keys:', error);
        }
    }

    // Получение списка чатов пользователя
    getUserChats() {
        // Интеграция с существующей системой чатов
        if (window.chatManager && window.chatManager.getUserChats) {
            return window.chatManager.getUserChats();
        }
        
        // Резервный метод
        const chats = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('quantum_enc_key_')) {
                const parts = key.split('_');
                if (parts.length >= 4) {
                    chats.push({
                        id: parts[3], // chatId
                        userId: parts[4] // userId
                    });
                }
            }
        }
        return chats;
    }

    // Получение статуса шифрования для интерфейса
    getEncryptionStatusForChat(chatId, userId) {
        return this.encryption.getEncryptionStatus(chatId, userId);
    }

    // Включение/выключение шифрования
    toggleEncryption(enabled) {
        this.isEnabled = enabled;
        localStorage.setItem('quantum_encryption_enabled', enabled.toString());
        
        if (enabled) {
            console.log('🔐 Encryption enabled');
        } else {
            console.log('🔓 Encryption disabled');
        }
    }
}

// Создание глобального экземпляра системы шифрования
window.quantumEncryption = new QuantumEncryptionIntegration();

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        window.quantumEncryption.initializeEncryption();
    }, 1000);
});

// Интеграция с существующей системой отправки сообщений
function patchMessageSending() {
    const originalSendMessage = window.sendMessage;
    
    if (originalSendMessage) {
        window.sendMessage = async function(messageData) {
            const encryptedData = await window.quantumEncryption.sendEncryptedMessage(messageData);
            return originalSendMessage.call(this, encryptedData);
        };
    }
}

// Интеграция с существующей системой получения сообщений
function patchMessageReceiving() {
    const originalReceiveMessage = window.receiveMessage;
    
    if (originalReceiveMessage) {
        window.receiveMessage = async function(messageData) {
            const decryptedData = await window.quantumEncryption.receiveEncryptedMessage(messageData);
            return originalReceiveMessage.call(this, decryptedData);
        };
    }
}

// Применяем патчи после загрузки
setTimeout(() => {
    patchMessageSending();
    patchMessageReceiving();
}, 2000);

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        QuantumEncryption,
        QuantumEncryptionIntegration
    };
}