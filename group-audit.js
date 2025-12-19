// anonymous-auth.js - Система анонимных гостевых аккаунтов для Quantum Messenger

class AnonymousAuth {
    constructor() {
        this.guestPrefix = 'Гость';
        this.guestStorageKey = 'quantum_guest_accounts';
        this.currentGuestId = null;
        this.isGuestMode = false;
        this.guestCounter = 1;
        
        this.init();
    }

    init() {
        // Восстанавливаем состояние гостевого режима при загрузке
        this.restoreGuestState();
        this.patchAuthSystem();
        this.loadGuestCounter();
    }

    // Загрузка счетчика гостей
    loadGuestCounter() {
        const counter = localStorage.getItem('quantum_guest_counter');
        this.guestCounter = counter ? parseInt(counter) : 1;
    }

    // Сохранение счетчика гостей
    saveGuestCounter() {
        localStorage.setItem('quantum_guest_counter', this.guestCounter.toString());
    }

    // Генерация уникального ID для гостя
    generateGuestId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `guest_${timestamp}_${random}`;
    }

    // Генерация имени для гостя
    generateGuestName() {
        const name = `${this.guestPrefix}#${this.guestCounter}`;
        this.guestCounter++;
        this.saveGuestCounter();
        return name;
    }

    // Создание нового гостевого аккаунта
    createGuestAccount() {
        const guestId = this.generateGuestId();
        const guestName = this.generateGuestName();
        
        const guestAccount = {
            id: guestId,
            name: guestName,
            created: Date.now(),
            isGuest: true,
            isAnonymous: true,
            cannotRename: true,
            color: this.generateGuestColor()
        };

        // Сохраняем в localStorage
        this.saveGuestAccount(guestAccount);
        
        return guestAccount;
    }

    // Сохранение гостевого аккаунта
    saveGuestAccount(guestAccount) {
        const existingGuests = this.getGuestAccounts();
        existingGuests[guestAccount.id] = guestAccount;
        
        localStorage.setItem(this.guestStorageKey, JSON.stringify(existingGuests));
        localStorage.setItem('current_guest_id', guestAccount.id);
        
        this.currentGuestId = guestAccount.id;
        this.isGuestMode = true;
    }

    // Получение всех гостевых аккаунтов
    getGuestAccounts() {
        const stored = localStorage.getItem(this.guestStorageKey);
        return stored ? JSON.parse(stored) : {};
    }

    // Получение текущего гостевого аккаунта
    getCurrentGuest() {
        if (!this.currentGuestId) return null;
        
        const guests = this.getGuestAccounts();
        return guests[this.currentGuestId] || null;
    }

    // Восстановление состояния гостя
    restoreGuestState() {
        const currentGuestId = localStorage.getItem('current_guest_id');
        if (currentGuestId) {
            const guest = this.getGuestAccounts()[currentGuestId];
            if (guest) {
                this.currentGuestId = currentGuestId;
                this.isGuestMode = true;
            }
        }
    }

    // Генерация цвета для гостя
    generateGuestColor() {
        const guestColors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
            '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
        ];
        return guestColors[Math.floor(Math.random() * guestColors.length)];
    }

    // Вход как гость
    async loginAsGuest() {
        try {
            let guestAccount = this.getCurrentGuest();
            
            // Если нет текущего гостя, создаем нового
            if (!guestAccount) {
                guestAccount = this.createGuestAccount();
            }

            // Устанавливаем гостевой режим
            this.isGuestMode = true;
            this.currentGuestId = guestAccount.id;

            // Сохраняем в основных настройках пользователя
            localStorage.setItem('quantumUsername', guestAccount.name);
            localStorage.setItem('quantumUserId', guestAccount.id);
            localStorage.setItem('quantum_is_guest', 'true');
            localStorage.setItem('quantum_cannot_rename', 'true');

            // Показываем уведомление
            this.showGuestWelcome(guestAccount.name);

            return guestAccount;
        } catch (error) {
            console.error('Error in guest login:', error);
            throw error;
        }
    }

    // Выход из гостевого режима
    logoutFromGuest() {
        this.isGuestMode = false;
        this.currentGuestId = null;
        
        localStorage.removeItem('current_guest_id');
        localStorage.removeItem('quantum_is_guest');
        localStorage.removeItem('quantum_cannot_rename');
        
        // Очищаем основные данные пользователя
        localStorage.removeItem('quantumUsername');
        localStorage.removeItem('quantumUserId');
    }

    // Проверка, является ли текущий пользователь гостем
    isCurrentUserGuest() {
        return this.isGuestMode || localStorage.getItem('quantum_is_guest') === 'true';
    }

    // Проверка, можно ли переименовать пользователя
    canRenameUser() {
        return !this.isCurrentUserGuest() && localStorage.getItem('quantum_cannot_rename') !== 'true';
    }

    // Патчинг системы аутентификации
    patchAuthSystem() {
        this.patchAuthUI();
        this.patchProfileSystem();
        this.patchMessageSending();
    }

    // Патчинг UI аутентификации
    patchAuthUI() {
        // Ждем загрузки DOM
        setTimeout(() => {
            this.addGuestButtonToAuth();
            this.modifyAuthForGuests();
        }, 1000);
    }

    // Добавление кнопки "Войти как Гость"
    addGuestButtonToAuth() {
        const authContainer = document.getElementById('authContainer');
        if (!authContainer) return;

        // Проверяем, не добавлена ли уже кнопка
        if (authContainer.querySelector('.guest-login-btn')) return;

        const guestButton = document.createElement('button');
        guestButton.className = 'guest-login-btn';
        guestButton.innerHTML = '<i class="fas fa-user-secret"></i> Войти как Гость';
        guestButton.style.background = 'linear-gradient(to right, #667eea, #764ba2)';
        guestButton.style.color = 'white';
        guestButton.style.border = 'none';
        guestButton.style.borderRadius = '8px';
        guestButton.style.padding = '12px';
        guestButton.style.marginTop = '10px';
        guestButton.style.cursor = 'pointer';
        guestButton.style.width = '100%';
        guestButton.style.fontSize = '16px';
        guestButton.style.transition = 'all 0.3s ease';

        guestButton.addEventListener('mouseenter', () => {
            guestButton.style.transform = 'translateY(-2px)';
            guestButton.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
        });

        guestButton.addEventListener('mouseleave', () => {
            guestButton.style.transform = 'translateY(0)';
            guestButton.style.boxShadow = 'none';
        });

        guestButton.addEventListener('click', () => {
            this.handleGuestLogin();
        });

        // Добавляем кнопку после основной кнопки входа
        const enterBtn = document.getElementById('enterBtn');
        if (enterBtn) {
            enterBtn.parentNode.insertBefore(guestButton, enterBtn.nextSibling);
        } else {
            authContainer.appendChild(guestButton);
        }

        // Добавляем информационное сообщение
        const guestInfo = document.createElement('div');
        guestInfo.className = 'guest-info';
        guestInfo.innerHTML = `
            <div style="text-align: center; margin-top: 15px; padding: 10px; background: rgba(255,255,255,0.1); border-radius: 8px; font-size: 12px;">
                <i class="fas fa-info-circle"></i> Гостевой режим: анонимный вход без регистрации
            </div>
        `;
        authContainer.appendChild(guestInfo);
    }

    // Обработка входа как гостя
    async handleGuestLogin() {
        try {
            const guestAccount = await this.loginAsGuest();
            
            // Вызываем существующую функцию входа
            if (window.enterChat) {
                // Устанавливаем значения в поля
                const nameInput = document.getElementById('nameInput');
                if (nameInput) {
                    nameInput.value = guestAccount.name;
                }
                
                // Вызываем функцию входа
                window.enterChat();
            } else {
                // Резервный метод
                this.forceGuestLogin(guestAccount);
            }
        } catch (error) {
            console.error('Guest login error:', error);
            this.showNotification('Ошибка входа в гостевом режиме', 'error');
        }
    }

    // Принудительный вход для гостя
    forceGuestLogin(guestAccount) {
        // Обновляем интерфейс
        const authContainer = document.getElementById('authContainer');
        const chatWrapper = document.getElementById('chatWrapper');
        
        if (authContainer) authContainer.style.display = 'none';
        if (chatWrapper) chatWrapper.style.display = 'flex';
        
        // Показываем уведомление
        this.showGuestWelcome(guestAccount.name);
        
        // Загружаем чаты
        if (window.loadChatsList) {
            window.loadChatsList();
        }
    }

    // Модификация интерфейса для гостей
    modifyAuthForGuests() {
        // Добавляем стили для гостевого режима
        this.addGuestStyles();
    }

    // Патчинг системы профиля
    patchProfileSystem() {
        // Перехватываем открытие профиля
        const originalShowProfile = window.showProfile;
        if (originalShowProfile) {
            window.showProfile = () => {
                if (this.isCurrentUserGuest()) {
                    this.showGuestProfile();
                } else {
                    originalShowProfile();
                }
            };
        }
    }

    // Показ профиля для гостя
    showGuestProfile() {
        const guestAccount = this.getCurrentGuest();
        if (!guestAccount) return;

        const profileModal = document.getElementById('profileModal');
        if (!profileModal) return;

        // Модифицируем модальное окно профиля для гостя
        const profileName = document.getElementById('profileName');
        const profileAvatar = document.getElementById('profileAvatar');
        const profileId = document.getElementById('profileId');
        const profileStatus = document.getElementById('profileStatus');
        const usernameInput = document.getElementById('usernameInput');
        const saveProfileBtn = document.getElementById('saveProfileBtn');

        if (profileName) profileName.textContent = guestAccount.name;
        if (profileAvatar) {
            profileAvatar.style.background = guestAccount.color;
            const avatarInitial = document.getElementById('profileAvatarInitial');
            if (avatarInitial) avatarInitial.textContent = 'Г';
        }
        if (profileId) profileId.textContent = guestAccount.id;
        if (profileStatus) profileStatus.textContent = 'Гость';
        if (usernameInput) {
            usernameInput.value = guestAccount.name;
            usernameInput.disabled = true;
            usernameInput.placeholder = 'Имя нельзя изменить в гостевом режиме';
        }
        if (saveProfileBtn) {
            saveProfileBtn.disabled = true;
            saveProfileBtn.innerHTML = '<i class="fas fa-ban"></i> Изменение недоступно';
            saveProfileBtn.style.background = '#6c757d';
        }

        // Добавляем информацию о гостевом режиме
        this.addGuestInfoToProfile(profileModal);

        profileModal.classList.add('active');
    }

    // Добавление информации о гостевом режиме в профиль
    addGuestInfoToProfile(profileModal) {
        // Удаляем старую информацию, если есть
        const oldInfo = profileModal.querySelector('.guest-profile-info');
        if (oldInfo) oldInfo.remove();

        const guestInfo = document.createElement('div');
        guestInfo.className = 'guest-profile-info';
        guestInfo.innerHTML = `
            <div style="text-align: center; margin: 15px 0; padding: 15px; background: rgba(255,107,107,0.1); border-radius: 8px; border: 1px solid rgba(255,107,107,0.3);">
                <i class="fas fa-user-secret" style="font-size: 24px; color: #FF6B6B; margin-bottom: 8px;"></i>
                <div style="font-weight: bold; color: #FF6B6B;">Гостевой режим</div>
                <div style="font-size: 12px; margin-top: 5px; opacity: 0.8;">
                    Вы вошли как анонимный гость. Создайте аккаунт для доступа ко всем функциям.
                </div>
                <button class="create-account-btn" style="margin-top: 10px; padding: 8px 16px; background: #4facfe; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px;">
                    Создать аккаунт
                </button>
            </div>
        `;

        // Добавляем перед кнопками действий
        const profileActions = profileModal.querySelector('.profile-actions');
        if (profileActions) {
            profileActions.parentNode.insertBefore(guestInfo, profileActions);
        }

        // Обработчик кнопки создания аккаунта
        const createAccountBtn = guestInfo.querySelector('.create-account-btn');
        if (createAccountBtn) {
            createAccountBtn.addEventListener('click', () => {
                this.showCreateAccountModal();
            });
        }
    }

    // Показ модального окна создания аккаунта
    showCreateAccountModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <h3 style="margin-bottom: 15px; text-align: center;">Создание аккаунта</h3>
                <div style="text-align: center; margin-bottom: 20px;">
                    <i class="fas fa-user-plus" style="font-size: 48px; color: #4facfe; margin-bottom: 15px;"></i>
                    <p>Создайте постоянный аккаунт для доступа ко всем функциям мессенджера</p>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <input type="text" id="newAccountName" placeholder="Введите имя пользователя" class="auth-input" style="width: 100%;" value="Гость${this.guestCounter}">
                </div>
                
                <div style="background: rgba(0,0,0,0.05); padding: 10px; border-radius: 6px; margin-bottom: 15px;">
                    <div style="font-size: 12px; opacity: 0.8;">
                        <i class="fas fa-info-circle"></i> После создания аккаунта вы сможете:
                    </div>
                    <ul style="font-size: 11px; margin: 5px 0; padding-left: 15px; opacity: 0.8;">
                        <li>Изменять имя профиля</li>
                        <li>Синхронизировать чаты между устройствами</li>
                        <li>Создавать группы и каналы</li>
                        <li>Использовать все функции безопасности</li>
                    </ul>
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn primary" id="confirmCreateAccount">Создать аккаунт</button>
                    <button class="modal-btn secondary" id="cancelCreateAccount">Отмена</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Обработчики событий
        document.getElementById('confirmCreateAccount').addEventListener('click', () => {
            this.convertToPermanentAccount();
        });

        document.getElementById('cancelCreateAccount').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // Закрытие при клике вне модального окна
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    // Конвертация гостя в постоянный аккаунт
    convertToPermanentAccount() {
        const newNameInput = document.getElementById('newAccountName');
        const newName = newNameInput ? newNameInput.value.trim() : '';

        if (!newName) {
            this.showNotification('Введите имя пользователя', 'error');
            return;
        }

        // Создаем постоянный аккаунт
        const newUserId = this.generatePermanentUserId();
        
        // Сохраняем данные
        localStorage.setItem('quantumUsername', newName);
        localStorage.setItem('quantumUserId', newUserId);
        localStorage.removeItem('quantum_is_guest');
        localStorage.removeItem('quantum_cannot_rename');
        localStorage.removeItem('current_guest_id');

        // Обновляем состояние
        this.isGuestMode = false;
        this.currentGuestId = null;

        // Закрываем модальные окна
        const modals = document.querySelectorAll('.modal.active');
        modals.forEach(modal => modal.classList.remove('active'));

        // Показываем уведомление
        this.showNotification('Аккаунт успешно создан!', 'success');

        // Перезагружаем страницу для применения изменений
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    }

    // Генерация ID для постоянного аккаунта
    generatePermanentUserId() {
        return 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
    }

    // Патчинг отправки сообщений для гостей
    patchMessageSending() {
        // Добавляем маркер гостя в отправляемые сообщения
        const originalSendMessage = window.sendMessage;
        if (originalSendMessage) {
            window.sendMessage = function(messageData) {
                if (window.anonymousAuth && window.anonymousAuth.isCurrentUserGuest()) {
                    messageData.isGuest = true;
                    messageData.guestId = window.anonymousAuth.currentGuestId;
                }
                return originalSendMessage(messageData);
            };
        }
    }

    // Добавление CSS стилей для гостевого режима
    addGuestStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .guest-login-btn {
                position: relative;
                overflow: hidden;
            }
            
            .guest-login-btn::before {
                content: '';
                position: absolute;
                top: -50%;
                left: -50%;
                width: 200%;
                height: 200%;
                background: linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent);
                transform: rotate(45deg);
                transition: all 0.6s ease;
            }
            
            .guest-login-btn:hover::before {
                left: 50%;
                top: 50%;
            }
            
            .guest-badge {
                background: linear-gradient(45deg, #667eea, #764ba2);
                color: white;
                padding: 2px 8px;
                border-radius: 10px;
                font-size: 10px;
                font-weight: bold;
                margin-left: 5px;
            }
            
            .guest-message-indicator {
                color: #667eea;
                font-size: 10px;
                margin-left: 5px;
            }
        `;
        document.head.appendChild(style);
    }

    // Показ приветствия для гостя
    showGuestWelcome(guestName) {
        this.showNotification(`Добро пожаловать, ${guestName}! Вы в гостевом режиме.`, 'info');
        
        // Добавляем бейдж в заголовок
        this.addGuestBadgeToHeader();
    }

    // Добавление бейджа "Гость" в заголовок
    addGuestBadgeToHeader() {
        setTimeout(() => {
            const header = document.querySelector('.header');
            if (header) {
                const existingBadge = header.querySelector('.guest-header-badge');
                if (existingBadge) return;

                const badge = document.createElement('div');
                badge.className = 'guest-header-badge';
                badge.innerHTML = `
                    <span style="background: #667eea; color: white; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: bold;">
                        <i class="fas fa-user-secret"></i> Гость
                    </span>
                `;
                badge.style.position = 'absolute';
                badge.style.top = '5px';
                badge.style.right = '5px';

                header.style.position = 'relative';
                header.appendChild(badge);
            }
        }, 1000);
    }

    // Показ уведомлений
    showNotification(message, type = 'info') {
        if (window.showNotification) {
            window.showNotification(message);
        } else {
            // Резервный метод уведомлений
            alert(message);
        }
    }
}

// Инициализация системы анонимной аутентификации
document.addEventListener('DOMContentLoaded', function() {
    window.anonymousAuth = new AnonymousAuth();
    
    // Проверяем гостевой режим при загрузке
    setTimeout(() => {
        if (window.anonymousAuth.isCurrentUserGuest()) {
            window.anonymousAuth.addGuestBadgeToHeader();
            
            // Обновляем аватар в чате если открыт
            const chatAvatar = document.getElementById('chatAvatarInitial');
            if (chatAvatar) {
                chatAvatar.textContent = 'Г';
            }
        }
    }, 2000);
});

// Интеграция с существующей системой профиля
function patchExistingProfileSystem() {
    // Перехватываем сохранение профиля
    const originalSaveProfile = window.saveProfile;
    if (originalSaveProfile) {
        window.saveProfile = function() {
            if (window.anonymousAuth && window.anonymousAuth.isCurrentUserGuest()) {
                window.anonymousAuth.showNotification('Изменение профиля недоступно в гостевом режиме', 'error');
                return false;
            }
            return originalSaveProfile();
        };
    }
}

// Применяем патчи после загрузки
setTimeout(() => {
    patchExistingProfileSystem();
}, 3000);