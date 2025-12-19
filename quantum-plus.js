// passkey-auth-v1.0.js - Полная система Passkey аутентификации

class PasskeyAuthSystem {
    constructor() {
        this.STORAGE_KEY = 'quantum_passkeys';
        this.CURRENT_USER_KEY = 'current_passkey_user';
        this.isSupported = false;
        this.userCredentials = new Map();
        this.init();
    }

    async init() {
        console.log('🔐 Passkey Auth System v1.0 initializing...');
        
        // Проверяем поддержку
        this.isSupported = await this.checkWebAuthnSupport();
        
        // Добавляем UI элементы
        this.addUIElements();
        
        // Если пользователь уже вошел, показываем кнопку управления
        if (window.userId && window.currentUser) {
            this.enablePasskeyFeatures();
        }
        
        // Автоматический вход по Passkey если доступен
        this.autoLoginIfPossible();
    }

    async checkWebAuthnSupport() {
        try {
            if (!window.PublicKeyCredential) {
                console.warn('WebAuthn не поддерживается браузером');
                return false;
            }
            
            // Проверяем доступность платформенного аутентификатора
            const [uvpaaAvailable, conditionalAvailable] = await Promise.all([
                PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(),
                PublicKeyCredential.isConditionalMediationAvailable ? 
                    PublicKeyCredential.isConditionalMediationAvailable() : 
                    Promise.resolve(false)
            ]);
            
            console.log('WebAuthn поддержка:', { uvpaaAvailable, conditionalAvailable });
            return uvpaaAvailable;
            
        } catch (error) {
            console.error('Ошибка проверки WebAuthn:', error);
            return false;
        }
    }

    addUIElements() {
        // Добавляем кнопку входа через Passkey на экран авторизации
        this.addPasskeyLoginButton();
        
        // Добавляем кнопку управления Passkey в бургер-меню (будет показана после входа)
        this.addPasskeyToMenu();
        
        // Добавляем скрытую кнопку для авто-входа
        this.addAutoLoginButton();
    }

    addPasskeyLoginButton() {
        const authContainer = document.getElementById('authContainer');
        if (!authContainer || document.getElementById('passkeyLoginBtn')) return;
        
        // Создаем контейнер для Passkey кнопки
        const passkeyContainer = document.createElement('div');
        passkeyContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid var(--border-color);
        `;
        
        if (this.isSupported) {
            const passkeyBtn = document.createElement('button');
            passkeyBtn.id = 'passkeyLoginBtn';
            passkeyBtn.className = 'passkey-login-btn';
            passkeyBtn.innerHTML = `
                <i class="fas fa-fingerprint"></i>
                <span>Войти с Passkey</span>
            `;
            
            Object.assign(passkeyBtn.style, {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '12px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                width: '100%',
                transition: 'all 0.3s ease'
            });
            
            passkeyBtn.addEventListener('mouseenter', () => {
                passkeyBtn.style.transform = 'translateY(-2px)';
                passkeyBtn.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
            });
            
            passkeyBtn.addEventListener('mouseleave', () => {
                passkeyBtn.style.transform = 'translateY(0)';
                passkeyBtn.style.boxShadow = 'none';
            });
            
            passkeyBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.loginWithPasskey();
            });
            
            passkeyContainer.appendChild(passkeyBtn);
            
            // Информация о Passkey
            const infoText = document.createElement('div');
            infoText.className = 'passkey-info-text';
            infoText.innerHTML = `
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 12px;
                    color: var(--text-color);
                    opacity: 0.7;
                    margin-top: 5px;
                ">
                    <i class="fas fa-info-circle"></i>
                    <span>Используйте отпечаток пальца или Face ID</span>
                </div>
            `;
            passkeyContainer.appendChild(infoText);
            
        } else {
            const unsupportedMsg = document.createElement('div');
            unsupportedMsg.className = 'passkey-unsupported';
            unsupportedMsg.innerHTML = `
                <div style="
                    text-align: center;
                    padding: 10px;
                    background: rgba(255, 71, 87, 0.1);
                    border-radius: 8px;
                    color: #ff4757;
                    font-size: 12px;
                ">
                    <i class="fas fa-exclamation-triangle"></i>
                    Passkey не поддерживается вашим браузером
                </div>
            `;
            passkeyContainer.appendChild(unsupportedMsg);
        }
        
        authContainer.appendChild(passkeyContainer);
    }

    addPasskeyToMenu() {
        // Будет добавлено после входа пользователя
        this.updateMenuPasskeyItem();
    }

    addAutoLoginButton() {
        // Скрытая кнопка для автоматического входа
        const autoLoginBtn = document.createElement('button');
        autoLoginBtn.id = 'autoPasskeyLoginBtn';
        autoLoginBtn.style.display = 'none';
        autoLoginBtn.addEventListener('click', () => this.autoLoginIfPossible());
        document.body.appendChild(autoLoginBtn);
    }

    enablePasskeyFeatures() {
        // Добавляем пункт меню для управления Passkey
        this.updateMenuPasskeyItem();
        
        // Показываем уведомление о возможности настройки Passkey
        this.showPasskeySetupNotification();
    }

    updateMenuPasskeyItem() {
        const menuContent = document.getElementById('burgerMenuContent');
        if (!menuContent) return;
        
        // Удаляем старый элемент если есть
        const oldItem = document.getElementById('passkeyMenuItem');
        if (oldItem) oldItem.remove();
        
        // Проверяем, вошел ли пользователь
        if (!window.userId) return;
        
        const passkeyItem = document.createElement('div');
        passkeyItem.className = 'burger-menu-item';
        passkeyItem.id = 'passkeyMenuItem';
        passkeyItem.innerHTML = `
            <i class="fas fa-key"></i> Passkey
        `;
        
        passkeyItem.addEventListener('click', () => {
            this.showPasskeyManagement();
        });
        
        // Вставляем перед кнопкой "Выйти"
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            menuContent.insertBefore(passkeyItem, logoutBtn);
        } else {
            menuContent.appendChild(passkeyItem);
        }
    }

    async autoLoginIfPossible() {
        // Проверяем, есть ли сохраненные данные для автоматического входа
        const savedUser = localStorage.getItem(this.CURRENT_USER_KEY);
        if (!savedUser || !this.isSupported) return;
        
        try {
            const userData = JSON.parse(savedUser);
            const hasCredentials = await this.hasPasskeyCredentials(userData.userId);
            
            if (hasCredentials && !window.userId) {
                // Показываем индикатор авто-входа
                this.showAutoLoginIndicator();
                
                // Ждем немного, чтобы пользователь увидел индикатор
                setTimeout(async () => {
                    try {
                        await this.loginWithPasskey(userData.userId);
                    } catch (error) {
                        console.log('Авто-вход отменен или не удался');
                    }
                }, 1000);
            }
        } catch (error) {
            console.error('Ошибка авто-входа:', error);
        }
    }

    async hasPasskeyCredentials(userId) {
        try {
            const keys = await this.loadUserCredentials(userId);
            return keys.length > 0;
        } catch (error) {
            return false;
        }
    }

    showAutoLoginIndicator() {
        // Показываем индикатор автоматического входа
        const authContainer = document.getElementById('authContainer');
        if (!authContainer) return;
        
        const indicator = document.createElement('div');
        indicator.id = 'autoLoginIndicator';
        indicator.innerHTML = `
            <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                padding: 15px;
                background: rgba(102, 126, 234, 0.1);
                border-radius: 8px;
                margin-top: 15px;
                color: var(--text-color);
                font-size: 14px;
            ">
                <div class="loading-dots" style="scale: 0.8;">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
                <span>Пытаемся войти с Passkey...</span>
            </div>
        `;
        
        authContainer.appendChild(indicator);
        
        // Убираем через 5 секунд
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 5000);
    }

    async loginWithPasskey(targetUserId = null) {
        try {
            if (!this.isSupported) {
                throw new Error('Passkey не поддерживается вашим устройством');
            }
            
            // Показываем индикатор загрузки
            this.showPasskeyLoader('Запрос аутентификации...');
            
            // Получаем challenge
            const challenge = await this.generateChallenge();
            
            // Получаем список допустимых учетных данных
            const allowCredentials = targetUserId ? 
                await this.getAllowCredentialsForUser(targetUserId) :
                await this.getAllowCredentials();
            
            // Запрашиваем аутентификацию
            const credential = await navigator.credentials.get({
                publicKey: {
                    challenge: challenge,
                    allowCredentials: allowCredentials,
                    timeout: 60000,
                    userVerification: 'required',
                    rpId: window.location.hostname || 'localhost',
                    extensions: {
                        credProps: true
                    }
                },
                mediation: 'optional'
            });
            
            // Верифицируем учетные данные
            const userData = await this.verifyCredential(credential);
            
            if (userData) {
                // Сохраняем данные пользователя
                await this.saveUserSession(userData);
                
                // Обновляем UI
                await this.handleSuccessfulLogin(userData);
                
                this.showPasskeySuccess('Вход выполнен!');
            } else {
                throw new Error('Не удалось верифицировать учетные данные');
            }
            
        } catch (error) {
            console.error('Ошибка входа с Passkey:', error);
            
            if (error.name === 'NotAllowedError') {
                this.showPasskeyError('Аутентификация отменена');
            } else if (error.name === 'SecurityError') {
                this.showPasskeyError('Ошибка безопасности. Проверьте настройки браузера');
            } else {
                this.showPasskeyError(`Ошибка: ${error.message}`);
            }
            
            throw error;
            
        } finally {
            this.hidePasskeyLoader();
        }
    }

    async generateChallenge() {
        // Генерируем случайный challenge
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return array;
    }

    async getAllowCredentials() {
        try {
            // Загружаем все сохраненные учетные данные
            const allCredentials = await this.loadAllCredentials();
            
            return allCredentials.map(cred => ({
                type: 'public-key',
                id: this.base64ToArray(cred.credentialId),
                transports: ['internal', 'hybrid']
            }));
            
        } catch (error) {
            console.error('Ошибка загрузки учетных данных:', error);
            return [];
        }
    }

    async getAllowCredentialsForUser(userId) {
        try {
            const userCredentials = await this.loadUserCredentials(userId);
            
            return userCredentials.map(cred => ({
                type: 'public-key',
                id: this.base64ToArray(cred.credentialId),
                transports: ['internal', 'hybrid']
            }));
            
        } catch (error) {
            console.error('Ошибка загрузки учетных данных пользователя:', error);
            return [];
        }
    }

    async verifyCredential(credential) {
        try {
            // Конвертируем credential в строку для поиска
            const credentialId = this.arrayToBase64(credential.rawId);
            
            // Ищем пользователя по credentialId
            const userData = await this.findUserByCredentialId(credentialId);
            
            if (userData) {
                // Обновляем время последнего использования
                await this.updateCredentialUsage(credentialId);
                
                return userData;
            }
            
            return null;
            
        } catch (error) {
            console.error('Ошибка верификации:', error);
            return null;
        }
    }

    async findUserByCredentialId(credentialId) {
        try {
            // Ищем в локальном хранилище
            const allCredentials = await this.loadAllCredentials();
            const credential = allCredentials.find(c => c.credentialId === credentialId);
            
            if (credential) {
                return {
                    userId: credential.userId,
                    username: credential.username || `User_${credential.userId.substring(0, 8)}`,
                    credentialId: credential.credentialId,
                    createdAt: credential.createdAt
                };
            }
            
            // Если не нашли локально, проверяем Firebase
            if (window.database) {
                const snapshot = await window.database.ref(`passkeys/${credentialId}`).once('value');
                if (snapshot.exists()) {
                    return snapshot.val();
                }
            }
            
            return null;
            
        } catch (error) {
            console.error('Ошибка поиска пользователя:', error);
            return null;
        }
    }

    async saveUserSession(userData) {
        // Сохраняем в localStorage
        localStorage.setItem('quantumUserId', userData.userId);
        localStorage.setItem('quantumUsername', userData.username);
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify({
            userId: userData.userId,
            username: userData.username,
            lastLogin: Date.now()
        }));
        
        // Обновляем глобальные переменные
        window.userId = userData.userId;
        window.currentUser = userData.username;
        
        // Сохраняем в Firebase если есть соединение
        if (window.database) {
            try {
                await window.database.ref('profiles/' + userData.userId).update({
                    name: userData.username,
                    lastOnline: Date.now(),
                    isOnline: true,
                    status: 'online',
                    loginMethod: 'passkey'
                });
            } catch (error) {
                console.error('Ошибка сохранения в Firebase:', error);
            }
        }
    }

    async handleSuccessfulLogin(userData) {
        // Скрываем контейнер авторизации
        const authContainer = document.getElementById('authContainer');
        const chatWrapper = document.getElementById('chatWrapper');
        
        if (authContainer) authContainer.style.display = 'none';
        if (chatWrapper) {
            chatWrapper.style.display = 'flex';
            
            // Обновляем список чатов
            if (typeof loadChatsList === 'function') {
                loadChatsList();
            }
        }
        
        // Обновляем меню
        this.updateMenuPasskeyItem();
        
        // Показываем приветственное сообщение
        setTimeout(() => {
            if (typeof showNotification === 'function') {
                showNotification(`Добро пожаловать, ${userData.username}!`);
            }
        }, 500);
    }

    async registerPasskey() {
        try {
            if (!window.userId || !window.currentUser) {
                throw new Error('Сначала войдите в аккаунт');
            }
            
            if (!this.isSupported) {
                throw new Error('Passkey не поддерживается вашим устройством');
            }
            
            this.showPasskeyLoader('Создание Passkey...');
            
            // Генерируем challenge для регистрации
            const challenge = await this.generateChallenge();
            
            // Создаем новый Passkey
            const credential = await navigator.credentials.create({
                publicKey: {
                    rp: {
                        name: "Quantum Messenger",
                        id: window.location.hostname || "localhost"
                    },
                    user: {
                        id: this.stringToArray(window.userId),
                        name: window.currentUser,
                        displayName: window.currentUser
                    },
                    challenge: challenge,
                    pubKeyCredParams: [
                        { type: "public-key", alg: -7 },  // ES256
                        { type: "public-key", alg: -257 } // RS256
                    ],
                    timeout: 60000,
                    attestation: "none",
                    authenticatorSelection: {
                        authenticatorAttachment: "platform",
                        requireResidentKey: true,
                        userVerification: "required"
                    },
                    extensions: {
                        credProps: true
                    }
                }
            });
            
            // Сохраняем учетные данные
            await this.saveCredential(credential, window.userId, window.currentUser);
            
            this.showPasskeySuccess('Passkey успешно создан!');
            
            return credential;
            
        } catch (error) {
            console.error('Ошибка регистрации Passkey:', error);
            
            if (error.name === 'InvalidStateError') {
                this.showPasskeyError('Passkey уже существует для этого аккаунта');
            } else if (error.name === 'NotAllowedError') {
                this.showPasskeyError('Операция отменена пользователем');
            } else {
                this.showPasskeyError(`Ошибка создания: ${error.message}`);
            }
            
            throw error;
            
        } finally {
            this.hidePasskeyLoader();
        }
    }

    async saveCredential(credential, userId, username) {
        try {
            const credentialData = {
                credentialId: this.arrayToBase64(credential.rawId),
                userId: userId,
                username: username,
                publicKey: await this.extractPublicKey(credential),
                deviceInfo: this.getDeviceInfo(),
                createdAt: Date.now(),
                lastUsed: Date.now(),
                attestationObject: this.arrayToBase64(credential.response.attestationObject),
                clientDataJSON: this.arrayToBase64(credential.response.clientDataJSON)
            };
            
            // Сохраняем локально
            await this.saveCredentialLocally(credentialData);
            
            // Сохраняем в Firebase если есть соединение
            if (window.database) {
                await this.saveCredentialToFirebase(credentialData);
            }
            
            // Обновляем UI
            this.updateMenuPasskeyItem();
            
            return credentialData;
            
        } catch (error) {
            console.error('Ошибка сохранения учетных данных:', error);
            throw error;
        }
    }

    async saveCredentialLocally(credentialData) {
        try {
            // Загружаем существующие учетные данные
            const existing = await this.loadAllCredentials();
            
            // Удаляем старые учетные данные для этого пользователя (если нужно)
            const filtered = existing.filter(c => c.userId !== credentialData.userId);
            
            // Добавляем новые
            filtered.push(credentialData);
            
            // Сохраняем
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
            
            // Также сохраняем в IndexedDB для надежности
            await this.saveToIndexedDB(credentialData);
            
        } catch (error) {
            console.error('Ошибка локального сохранения:', error);
            throw error;
        }
    }

    async saveCredentialToFirebase(credentialData) {
        try {
            if (!window.database || !credentialData.userId) return;
            
            // Сохраняем в двух местах для быстрого поиска
            await Promise.all([
                // По credentialId
                window.database.ref(`passkeys/${credentialData.credentialId}`).set({
                    userId: credentialData.userId,
                    username: credentialData.username,
                    createdAt: credentialData.createdAt,
                    deviceInfo: credentialData.deviceInfo
                }),
                
                // По userId
                window.database.ref(`users/${credentialData.userId}/passkeys/${credentialData.credentialId}`).set({
                    credentialId: credentialData.credentialId,
                    createdAt: credentialData.createdAt,
                    deviceInfo: credentialData.deviceInfo
                })
            ]);
            
        } catch (error) {
            console.error('Ошибка сохранения в Firebase:', error);
        }
    }

    async loadAllCredentials() {
        try {
            const saved = localStorage.getItem(this.STORAGE_KEY);
            if (!saved) return [];
            
            const credentials = JSON.parse(saved);
            
            // Фильтруем устаревшие (старше 30 дней)
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            const validCredentials = credentials.filter(c => c.createdAt > thirtyDaysAgo);
            
            // Если есть устаревшие, обновляем хранилище
            if (validCredentials.length !== credentials.length) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(validCredentials));
            }
            
            return validCredentials;
            
        } catch (error) {
            console.error('Ошибка загрузки учетных данных:', error);
            return [];
        }
    }

    async loadUserCredentials(userId) {
        try {
            const allCredentials = await this.loadAllCredentials();
            return allCredentials.filter(c => c.userId === userId);
        } catch (error) {
            console.error('Ошибка загрузки учетных данных пользователя:', error);
            return [];
        }
    }

    async updateCredentialUsage(credentialId) {
        try {
            const allCredentials = await this.loadAllCredentials();
            const updated = allCredentials.map(cred => {
                if (cred.credentialId === credentialId) {
                    return { ...cred, lastUsed: Date.now() };
                }
                return cred;
            });
            
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
            
            // Также обновляем в Firebase
            if (window.database) {
                await window.database.ref(`passkeys/${credentialId}/lastUsed`).set(Date.now());
            }
            
        } catch (error) {
            console.error('Ошибка обновления использования:', error);
        }
    }

    async showPasskeyManagement() {
        // Создаем модальное окно управления Passkey
        const modal = this.createManagementModal();
        document.body.appendChild(modal);
        
        // Загружаем данные
        await this.loadManagementData(modal);
    }

    createManagementModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="margin: 0;">
                        <i class="fas fa-key"></i> Управление Passkey
                    </h3>
                    <button id="closePasskeyModal" style="
                        background: none;
                        border: none;
                        color: var(--text-color);
                        cursor: pointer;
                        font-size: 18px;
                    ">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="passkey-status" style="
                    padding: 20px;
                    background: var(--other-msg-bg);
                    border-radius: 12px;
                    margin-bottom: 20px;
                    text-align: center;
                ">
                    <div id="passkeyStatusContent">
                        <div class="loading-dots">
                            <div class="loading-dot"></div>
                            <div class="loading-dot"></div>
                            <div class="loading-dot"></div>
                        </div>
                        <p style="margin-top: 10px; color: var(--text-color);">Загрузка...</p>
                    </div>
                </div>
                
                <div class="passkey-actions" id="passkeyActions" style="display: none;">
                    <button id="addPasskeyBtn" class="modal-btn primary" style="width: 100%; margin-bottom: 10px;">
                        <i class="fas fa-plus-circle"></i> Добавить новый Passkey
                    </button>
                    <button id="syncPasskeysBtn" class="modal-btn secondary" style="width: 100%; margin-bottom: 20px;">
                        <i class="fas fa-sync"></i> Синхронизировать с облаком
                    </button>
                </div>
                
                <div id="passkeyListContainer" style="display: none;">
                    <h4 style="margin-bottom: 15px; color: var(--text-color);">
                        <i class="fas fa-list"></i> Мои Passkey
                    </h4>
                    <div id="passkeyList"></div>
                </div>
                
                <div class="passkey-info" style="
                    padding: 15px;
                    background: var(--input-bg);
                    border-radius: 8px;
                    margin-top: 20px;
                    font-size: 13px;
                    color: var(--text-color);
                ">
                    <h4 style="margin-bottom: 10px; color: var(--text-color);">
                        <i class="fas fa-info-circle"></i> Информация
                    </h4>
                    <p>Passkey позволяет входить без пароля. Ключ хранится в защищенной зоне вашего устройства и синхронизируется через ваш аккаунт Google/Apple.</p>
                </div>
            </div>
        `;
        
        // Обработчики событий
        modal.querySelector('#closePasskeyModal').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('#addPasskeyBtn').addEventListener('click', async () => {
            await this.registerPasskey();
            await this.loadManagementData(modal);
        });
        
        modal.querySelector('#syncPasskeysBtn').addEventListener('click', async () => {
            await this.syncPasskeys();
            await this.loadManagementData(modal);
        });
        
        // Закрытие по клику вне модального окна
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        return modal;
    }

    async loadManagementData(modal) {
        const statusContent = modal.querySelector('#passkeyStatusContent');
        const actionsContainer = modal.querySelector('#passkeyActions');
        const listContainer = modal.querySelector('#passkeyListContainer');
        const passkeyList = modal.querySelector('#passkeyList');
        
        if (!statusContent || !actionsContainer || !listContainer || !passkeyList) return;
        
        try {
            // Загружаем учетные данные пользователя
            const userCredentials = await this.loadUserCredentials(window.userId);
            
            if (userCredentials.length > 0) {
                // Passkey настроен
                statusContent.innerHTML = `
                    <div style="color: #00b894; font-size: 48px; margin-bottom: 15px;">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <p style="font-weight: 500; margin-bottom: 5px;">Passkey настроен</p>
                    <p style="font-size: 14px; opacity: 0.7; margin-bottom: 10px;">
                        У вас ${userCredentials.length} ключ${userCredentials.length > 1 ? 'а' : ''}
                    </p>
                    <div style="font-size: 12px; opacity: 0.5;">
                        Последнее использование: ${this.formatDate(userCredentials[0].lastUsed)}
                    </div>
                `;
                
                // Показываем список ключей
                listContainer.style.display = 'block';
                passkeyList.innerHTML = userCredentials.map(cred => `
                    <div class="passkey-item" style="
                        padding: 15px;
                        background: var(--input-bg);
                        border-radius: 10px;
                        margin-bottom: 10px;
                        border: 1px solid var(--border-color);
                        transition: all 0.3s ease;
                    ">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <div>
                                <div style="font-weight: 500; margin-bottom: 5px;">
                                    <i class="fas fa-mobile-alt"></i> ${cred.deviceInfo?.platform || 'Устройство'}
                                </div>
                                <div style="font-size: 12px; opacity: 0.7; margin-bottom: 8px;">
                                    Создан: ${this.formatDate(cred.createdAt)}
                                </div>
                                <div style="font-size: 12px; opacity: 0.7;">
                                    Использован: ${this.formatDate(cred.lastUsed)}
                                </div>
                            </div>
                            <div>
                                <button class="passkey-delete-btn" data-id="${cred.credentialId}" style="
                                    background: rgba(255, 71, 87, 0.1);
                                    color: #ff4757;
                                    border: none;
                                    width: 32px;
                                    height: 32px;
                                    border-radius: 6px;
                                    cursor: pointer;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    transition: all 0.2s ease;
                                ">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
                
                // Добавляем обработчики удаления
                passkeyList.querySelectorAll('.passkey-delete-btn').forEach(btn => {
                    btn.addEventListener('click', async (e) => {
                        const credentialId = e.currentTarget.dataset.id;
                        if (confirm('Удалить этот Passkey?')) {
                            await this.deletePasskey(credentialId);
                            await this.loadManagementData(modal);
                        }
                    });
                });
                
            } else {
                // Passkey не настроен
                statusContent.innerHTML = `
                    <div style="color: #ffa502; font-size: 48px; margin-bottom: 15px;">
                        <i class="fas fa-exclamation-circle"></i>
                    </div>
                    <p style="font-weight: 500; margin-bottom: 5px;">Passkey не настроен</p>
                    <p style="font-size: 14px; opacity: 0.7;">
                        Настройте для безопасного входа без SMS
                    </p>
                `;
                
                listContainer.style.display = 'none';
            }
            
            // Показываем кнопки действий
            actionsContainer.style.display = 'block';
            
        } catch (error) {
            console.error('Ошибка загрузки данных управления:', error);
            statusContent.innerHTML = `
                <div style="color: #ff4757; font-size: 48px; margin-bottom: 15px;">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <p style="font-weight: 500; margin-bottom: 5px;">Ошибка загрузки</p>
                <p style="font-size: 14px; opacity: 0.7;">
                    Не удалось загрузить данные Passkey
                </p>
            `;
        }
    }

    async deletePasskey(credentialId) {
        try {
            // Удаляем локально
            const allCredentials = await this.loadAllCredentials();
            const filtered = allCredentials.filter(c => c.credentialId !== credentialId);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
            
            // Удаляем из IndexedDB
            await this.deleteFromIndexedDB(credentialId);
            
            // Удаляем из Firebase
            if (window.database && window.userId) {
                await Promise.all([
                    window.database.ref(`passkeys/${credentialId}`).remove(),
                    window.database.ref(`users/${window.userId}/passkeys/${credentialId}`).remove()
                ]);
            }
            
            this.showPasskeySuccess('Passkey удален');
            
        } catch (error) {
            console.error('Ошибка удаления Passkey:', error);
            throw error;
        }
    }

    async syncPasskeys() {
        try {
            this.showPasskeyLoader('Синхронизация...');
            
            if (!window.database || !window.userId) {
                throw new Error('Нет соединения с облаком');
            }
            
            // Загружаем локальные ключи
            const localCredentials = await this.loadUserCredentials(window.userId);
            
            // Сохраняем в Firebase
            for (const cred of localCredentials) {
                await window.database.ref(`users/${window.userId}/passkeys/${cred.credentialId}`).set({
                    credentialId: cred.credentialId,
                    createdAt: cred.createdAt,
                    lastUsed: cred.lastUsed,
                    deviceInfo: cred.deviceInfo,
                    syncedAt: Date.now()
                });
            }
            
            // Загружаем облачные ключи
            const snapshot = await window.database.ref(`users/${window.userId}/passkeys`).once('value');
            const cloudCredentials = snapshot.val() || {};
            
            // Объединяем данные
            const mergedCredentials = [...localCredentials];
            
            for (const [credId, cloudCred] of Object.entries(cloudCredentials)) {
                if (!localCredentials.find(c => c.credentialId === credId)) {
                    mergedCredentials.push({
                        credentialId: credId,
                        userId: window.userId,
                        username: window.currentUser,
                        ...cloudCred
                    });
                }
            }
            
            // Сохраняем объединенные данные
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(
                (await this.loadAllCredentials()).filter(c => c.userId !== window.userId).concat(mergedCredentials)
            ));
            
            this.showPasskeySuccess('Ключи синхронизированы');
            
        } catch (error) {
            console.error('Ошибка синхронизации:', error);
            this.showPasskeyError('Ошибка синхронизации');
            throw error;
            
        } finally {
            this.hidePasskeyLoader();
        }
    }

    // Вспомогательные методы
    showPasskeyLoader(message) {
        // Показываем индикатор загрузки
        const loader = document.createElement('div');
        loader.id = 'passkeyLoader';
        loader.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 3000;
                color: white;
            ">
                <div class="loading-dots" style="scale: 1.5;">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
                <p style="margin-top: 20px; font-size: 16px;">${message}</p>
            </div>
        `;
        document.body.appendChild(loader);
    }

    hidePasskeyLoader() {
        const loader = document.getElementById('passkeyLoader');
        if (loader && loader.parentNode) {
            loader.parentNode.removeChild(loader);
        }
    }

    showPasskeySuccess(message) {
        if (typeof showNotification === 'function') {
            showNotification(`✅ ${message}`);
        } else {
            alert(message);
        }
    }

    showPasskeyError(message) {
        if (typeof showNotification === 'function') {
            showNotification(`❌ ${message}`);
        } else {
            alert(`Ошибка: ${message}`);
        }
    }

    showPasskeySetupNotification() {
        // Показываем уведомление о настройке Passkey один раз
        const hasShownNotification = localStorage.getItem('passkey_setup_shown');
        if (!hasShownNotification && this.isSupported) {
            setTimeout(() => {
                if (typeof showNotification === 'function') {
                    showNotification('💡 Настройте Passkey для быстрого входа без SMS!');
                    localStorage.setItem('passkey_setup_shown', 'true');
                }
            }, 3000);
        }
    }

    arrayToBase64(array) {
        return btoa(String.fromCharCode(...new Uint8Array(array)));
    }

    base64ToArray(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    stringToArray(str) {
        return new TextEncoder().encode(str);
    }

    async extractPublicKey(credential) {
        // Упрощенное извлечение публичного ключа
        // В реальной системе здесь была бы сложная логика парсинга
        return this.arrayToBase64(credential.rawId);
    }

    getDeviceInfo() {
        return {
            platform: navigator.platform,
            userAgent: navigator.userAgent.substring(0, 100),
            vendor: navigator.vendor,
            timestamp: Date.now()
        };
    }

    formatDate(timestamp) {
        if (!timestamp) return 'Никогда';
        const date = new Date(timestamp);
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    async saveToIndexedDB(data) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('QuantumPasskeysDB', 1);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('credentials')) {
                    const store = db.createObjectStore('credentials', { keyPath: 'credentialId' });
                    store.createIndex('userId', 'userId', { unique: false });
                }
            };
            
            request.onsuccess = (event) => {
                const db = event.target.result;
                const transaction = db.transaction(['credentials'], 'readwrite');
                const store = transaction.objectStore('credentials');
                
                store.put(data);
                transaction.oncomplete = () => resolve();
                transaction.onerror = (e) => reject(e.target.error);
            };
            
            request.onerror = (e) => reject(e.target.error);
        });
    }

    async deleteFromIndexedDB(credentialId) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('QuantumPasskeysDB', 1);
            
            request.onsuccess = (event) => {
                const db = event.target.result;
                const transaction = db.transaction(['credentials'], 'readwrite');
                const store = transaction.objectStore('credentials');
                
                store.delete(credentialId);
                transaction.oncomplete = () => resolve();
                transaction.onerror = (e) => reject(e.target.error);
            };
            
            request.onerror = (e) => reject(e.target.error);
        });
    }
}

// Инициализация системы
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.passkeyAuth = new PasskeyAuthSystem();
        console.log('✅ Passkey Auth System v1.0 loaded');
    }, 1000);
});

// Добавляем глобальные методы для интеграции с существующим кодом
window.setupPasskey = async function() {
    if (window.passkeyAuth) {
        return await window.passkeyAuth.registerPasskey();
    }
    return null;
};

window.loginWithPasskey = async function() {
    if (window.passkeyAuth) {
        return await window.passkeyAuth.loginWithPasskey();
    }
    return null;
};

// Добавляем стили
const style = document.createElement('style');
style.textContent = `
.passkey-login-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.passkey-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    background: var(--other-msg-bg) !important;
}

.passkey-delete-btn:hover {
    background: #ff4757 !important;
    color: white !important;
    transform: scale(1.1);
}

@keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
}

.loading-dots {
    display: flex;
    gap: 4px;
    justify-content: center;
}

.loading-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    animation: pulse 1.4s infinite ease-in-out both;
}

.loading-dot:nth-child(1) { animation-delay: -0.32s; }
.loading-dot:nth-child(2) { animation-delay: -0.16s; }
`;
document.head.appendChild(style);