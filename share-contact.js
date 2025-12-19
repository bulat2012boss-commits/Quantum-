// profile-channels.js - Система прикрепления каналов к профилю

// Элементы DOM
let profileChannelsSection = null;
let profileChannelsList = null;
let addChannelToProfileBtn = null;

// Переменные состояния
let userProfileChannels = [];
let profileChannelsListener = null;

// Инициализация системы каналов профиля
function initProfileChannelsSystem() {
    console.log("Инициализация системы каналов профиля...");
    
    // Ждем инициализации системы каналов
    if (typeof initChannelsSystem === 'undefined') {
        console.log("Система каналов еще не загружена, повторная попытка через 1 секунду...");
        setTimeout(initProfileChannelsSystem, 1000);
        return;
    }
    
    // Создаем секцию каналов в профиле
    createProfileChannelsSection();
    
    // Загружаем каналы пользователя для профиля
    loadProfileChannels();
    
    console.log("✅ Система каналов профиля инициализирована");
}

// Создание секции каналов в профиле
function createProfileChannelsSection() {
    // Находим модальное окно профиля
    const profileModal = document.getElementById('profileModal');
    if (!profileModal) {
        console.error("❌ Модальное окно профиля не найдено");
        setTimeout(createProfileChannelsSection, 500);
        return;
    }
    
    // Проверяем, не создана ли уже секция
    if (document.getElementById('profileChannelsSection')) {
        console.log("✅ Секция каналов профиля уже существует");
        profileChannelsSection = document.getElementById('profileChannelsSection');
        profileChannelsList = document.getElementById('profileChannelsList');
        addChannelToProfileBtn = document.getElementById('addChannelToProfileBtn');
        return;
    }
    
    // Находим контейнер информации профиля
    const profileInfo = profileModal.querySelector('.profile-info');
    if (!profileInfo) {
        console.error("❌ Контейнер информации профиля не найден");
        return;
    }
    
    // Создаем секцию каналов
    const channelsSection = document.createElement('div');
    channelsSection.id = 'profileChannelsSection';
    channelsSection.className = 'profile-channels-section';
    channelsSection.style.cssText = `
        margin-top: 20px;
        padding-top: 15px;
        border-top: 1px solid var(--border-color);
    `;
    
    channelsSection.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h4 style="margin: 0; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-broadcast-tower" style="color: #9b59b6;"></i>
                Мои каналы в профиле
            </h4>
            <button id="addChannelToProfileBtn" style="padding: 6px 12px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-size: 12px; transition: all 0.3s ease;">
                <i class="fas fa-plus"></i> Добавить
            </button>
        </div>
        <div id="profileChannelsList" class="profile-channels-list" style="display: flex; flex-direction: column; gap: 8px; max-height: 200px; overflow-y: auto;">
            <div class="empty-profile-channels" style="text-align: center; padding: 20px; opacity: 0.7;">
                <i class="fas fa-broadcast-tower" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
                <p style="margin: 0; font-size: 13px;">Каналы не добавлены в профиль</p>
            </div>
        </div>
    `;
    
    // Добавляем секцию после информации профиля
    profileInfo.parentNode.insertBefore(channelsSection, profileInfo.nextSibling);
    
    // Инициализируем элементы
    profileChannelsSection = channelsSection;
    profileChannelsList = document.getElementById('profileChannelsList');
    addChannelToProfileBtn = document.getElementById('addChannelToProfileBtn');
    
    // Добавляем обработчики событий
    if (addChannelToProfileBtn) {
        addChannelToProfileBtn.addEventListener('click', showAddChannelToProfileModal);
        
        // Анимация при наведении
        addChannelToProfileBtn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-1px)';
            this.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
        });
        
        addChannelToProfileBtn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
        });
    }
    
    console.log("✅ Секция каналов профиля создана");
}

// Загрузка каналов профиля
function loadProfileChannels() {
    if (!userId) {
        console.log("⚠️ User ID не установлен");
        return;
    }
    
    // Удаляем предыдущий слушатель, если он есть
    if (profileChannelsListener) {
        database.ref('userProfileChannels').off('value', profileChannelsListener);
    }
    
    // Слушаем изменения в каналах профиля пользователя
    profileChannelsListener = database.ref('userProfileChannels/' + userId).on('value', (snapshot) => {
        if (!profileChannelsList) return;
        
        userProfileChannels = [];
        profileChannelsList.innerHTML = '';
        
        if (!snapshot.exists()) {
            profileChannelsList.innerHTML = `
                <div class="empty-profile-channels" style="text-align: center; padding: 20px; opacity: 0.7;">
                    <i class="fas fa-broadcast-tower" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
                    <p style="margin: 0; font-size: 13px;">Каналы не добавлены в профиль</p>
                </div>
            `;
            return;
        }
        
        const profileChannelsData = snapshot.val();
        let hasChannels = false;
        
        // Собираем данные о каналах профиля
        Object.keys(profileChannelsData).forEach(channelId => {
            const channelInfo = profileChannelsData[channelId];
            userProfileChannels.push({
                id: channelId,
                ...channelInfo
            });
            hasChannels = true;
        });
        
        // Сортируем по порядку отображения
        userProfileChannels.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        
        // Отображаем каналы
        userProfileChannels.forEach(channelData => {
            addChannelToProfileList(channelData);
        });
        
        if (!hasChannels) {
            profileChannelsList.innerHTML = `
                <div class="empty-profile-channels" style="text-align: center; padding: 20px; opacity: 0.7;">
                    <i class="fas fa-broadcast-tower" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
                    <p style="margin: 0; font-size: 13px;">Каналы не добавлены в профиль</p>
                </div>
            `;
        }
    }, (error) => {
        console.error("❌ Ошибка загрузки каналов профиля:", error);
        profileChannelsList.innerHTML = `
            <div class="empty-profile-channels" style="text-align: center; padding: 20px; opacity: 0.7;">
                <i class="fas fa-exclamation-triangle" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
                <p style="margin: 0; font-size: 13px;">Ошибка загрузки каналов</p>
            </div>
        `;
    });
}

// Добавление канала в список профиля
function addChannelToProfileList(channelData) {
    const channelElement = document.createElement('div');
    channelElement.className = 'profile-channel-item';
    channelElement.dataset.channelId = channelData.id;
    channelElement.style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        background: var(--hover-color);
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
    `;
    
    channelElement.innerHTML = `
        <div class="profile-channel-avatar" style="width: 32px; height: 32px; border-radius: 8px; background: #9b59b6; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; flex-shrink: 0;">
            <i class="fas fa-broadcast-tower"></i>
        </div>
        <div class="profile-channel-info" style="flex: 1; min-width: 0;">
            <div class="profile-channel-name" style="font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${channelData.name}</div>
            <div class="profile-channel-members" style="font-size: 11px; opacity: 0.7;">Участников: ${channelData.membersCount || 0}</div>
        </div>
        <button class="remove-channel-from-profile-btn" data-channel-id="${channelData.id}" style="background: none; border: none; color: #e74c3c; cursor: pointer; padding: 4px; border-radius: 4px; opacity: 0; transition: all 0.2s ease;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Анимация при наведении
    channelElement.addEventListener('mouseenter', function() {
        this.style.transform = 'translateX(5px)';
        this.style.background = 'var(--other-msg-bg)';
        const removeBtn = this.querySelector('.remove-channel-from-profile-btn');
        if (removeBtn) {
            removeBtn.style.opacity = '1';
        }
    });
    
    channelElement.addEventListener('mouseleave', function() {
        this.style.transform = 'translateX(0)';
        this.style.background = 'var(--hover-color)';
        const removeBtn = this.querySelector('.remove-channel-from-profile-btn');
        if (removeBtn) {
            removeBtn.style.opacity = '0';
        }
    });
    
    // Обработчик клика для открытия канала
    channelElement.addEventListener('click', (e) => {
        // Если клик не по кнопке удаления
        if (!e.target.closest('.remove-channel-from-profile-btn')) {
            openChannelFromProfile(channelData.id, channelData.name);
        }
    });
    
    // Обработчик для кнопки удаления
    const removeBtn = channelElement.querySelector('.remove-channel-from-profile-btn');
    if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeChannelFromProfile(channelData.id);
        });
        
        // Анимация кнопки удаления
        removeBtn.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(231, 76, 60, 0.1)';
            this.style.transform = 'scale(1.1)';
        });
        
        removeBtn.addEventListener('mouseleave', function() {
            this.style.background = 'none';
            this.style.transform = 'scale(1)';
        });
    }
    
    profileChannelsList.appendChild(channelElement);
}

// Показ модального окна добавления канала в профиль
function showAddChannelToProfileModal() {
    // Сначала закрываем профиль, чтобы модальное окно выбора каналов было поверх
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
        profileModal.style.display = 'none';
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.zIndex = '1001'; // Выше чем профиль
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; animation: scaleIn 0.3s ease; background: var(--primary-bg); color: var(--text-color); border: 1px solid var(--border-color);">
            <h3 style="margin-bottom: 15px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--text-color);">
                <i class="fas fa-plus" style="color: #9b59b6;"></i>
                Добавить канал в профиль
            </h3>
            <div style="margin-bottom: 15px;">
                <p style="margin-bottom: 15px; font-size: 14px; opacity: 0.8; text-align: center; color: var(--text-color);">
                    Выберите канал из списка ваших каналов для отображения в профиле
                </p>
                <div id="availableChannelsList" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 8px; padding: 10px; background: var(--input-bg);">
                    <div class="loading-dots" style="display: flex; justify-content: center; gap: 4px; padding: 20px;">
                        <div class="loading-dot"></div>
                        <div class="loading-dot"></div>
                        <div class="loading-dot"></div>
                    </div>
                    <p style="text-align: center; margin-top: 10px; opacity: 0.7; color: var(--text-color);">Загрузка каналов...</p>
                </div>
            </div>
            <div class="modal-buttons">
                <button class="modal-btn secondary" id="closeAddChannelModalBtn" style="transition: all 0.3s ease; background: var(--action-btn-bg); color: var(--action-btn-color);">Закрыть</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    activeModal = modal;
    
    // Загружаем доступные каналы
    loadAvailableChannelsForProfile();
    
    // Обработчики для модального окна
    document.getElementById('closeAddChannelModalBtn').addEventListener('click', () => {
        closeAddChannelModal();
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeAddChannelModal();
        }
    });
    
    // Закрытие по ESC
    const closeOnEsc = (e) => {
        if (e.key === 'Escape') {
            closeAddChannelModal();
            document.removeEventListener('keydown', closeOnEsc);
        }
    };
    document.addEventListener('keydown', closeOnEsc);
}

// Закрытие модального окна добавления канала
function closeAddChannelModal() {
    if (activeModal) {
        activeModal.remove();
        activeModal = null;
    }
    
    // Восстанавливаем отображение профиля
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
        profileModal.style.display = 'flex';
    }
}

// Загрузка доступных каналов для добавления в профиль
function loadAvailableChannelsForProfile() {
    const availableChannelsList = document.getElementById('availableChannelsList');
    if (!availableChannelsList) return;
    
    // Получаем каналы пользователя
    database.ref('channels').orderByChild('lastMessageTime').once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            availableChannelsList.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-broadcast-tower" style="font-size: 48px; opacity: 0.5; margin-bottom: 15px; display: block; color: var(--text-color);"></i>
                    <p style="opacity: 0.7; color: var(--text-color);">У вас нет каналов для добавления</p>
                </div>
            `;
            return;
        }
        
        const channels = snapshot.val();
        let availableChannels = [];
        
        // Собираем каналы, где пользователь является участником
        Object.keys(channels).forEach(channelId => {
            const channel = channels[channelId];
            
            // Проверяем, является ли пользователь участником канала
            if (channel.participants && channel.participants[userId]) {
                // Проверяем, не добавлен ли уже канал в профиль
                const isAlreadyAdded = userProfileChannels.some(profileChannel => 
                    profileChannel.id === channelId
                );
                
                if (!isAlreadyAdded) {
                    availableChannels.push({
                        id: channelId,
                        ...channel
                    });
                }
            }
        });
        
        // Сортируем по времени последнего сообщения
        availableChannels.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
        
        // Отображаем доступные каналы
        availableChannelsList.innerHTML = '';
        
        if (availableChannels.length === 0) {
            availableChannelsList.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-check-circle" style="font-size: 48px; color: #2ecc71; margin-bottom: 15px; display: block;"></i>
                    <p style="opacity: 0.7; color: var(--text-color);">Все ваши каналы уже добавлены в профиль</p>
                </div>
            `;
            return;
        }
        
        availableChannels.forEach(channel => {
            const channelElement = document.createElement('div');
            channelElement.className = 'available-channel-item';
            channelElement.dataset.channelId = channel.id;
            channelElement.style.cssText = `
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border: 1px solid var(--border-color);
                border-radius: 8px;
                margin-bottom: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                background: var(--input-bg);
                color: var(--text-color);
            `;
            
            const membersCount = channel.participants ? Object.keys(channel.participants).length : 0;
            const roleBadge = channel.participants[userId]?.role === 'admin' ? 
                '<span style="color: #ff6b6b; font-size: 10px; margin-left: 5px;">👑</span>' : '';
            
            channelElement.innerHTML = `
                <div class="channel-avatar" style="width: 40px; height: 40px; border-radius: 10px; background: #9b59b6; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; flex-shrink: 0;">
                    <i class="fas fa-broadcast-tower"></i>
                </div>
                <div class="channel-info" style="flex: 1;">
                    <div class="channel-name" style="font-size: 14px; font-weight: 500; display: flex; align-items: center; color: var(--text-color);">
                        ${channel.name} ${roleBadge}
                    </div>
                    <div class="channel-meta" style="font-size: 12px; opacity: 0.7; display: flex; gap: 15px; margin-top: 2px; color: var(--text-color);">
                        <span class="members-count"><i class="fas fa-users"></i> ${membersCount}</span>
                        <span class="channel-description">${channel.description || 'Нет описания'}</span>
                    </div>
                </div>
                <button class="add-channel-to-profile-btn" data-channel-id="${channel.id}" style="padding: 8px 15px; background: linear-gradient(to right, #4facfe, #00f2fe); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 12px; transition: all 0.3s ease;">
                    Добавить
                </button>
            `;
            
            // Анимация при наведении
            channelElement.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
                this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                this.style.borderColor = '#4facfe';
                this.style.background = 'var(--hover-color)';
            });
            
            channelElement.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = 'none';
                this.style.borderColor = 'var(--border-color)';
                this.style.background = 'var(--input-bg)';
            });
            
            // Обработчик клика по самому элементу
            channelElement.addEventListener('click', (e) => {
                if (!e.target.closest('.add-channel-to-profile-btn')) {
                    const addBtn = this.querySelector('.add-channel-to-profile-btn');
                    if (addBtn) {
                        addChannelToProfile(channel.id, channel.name, membersCount);
                    }
                }
            });
            
            // Обработчик для кнопки добавления
            const addBtn = channelElement.querySelector('.add-channel-to-profile-btn');
            if (addBtn) {
                addBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    addChannelToProfile(channel.id, channel.name, membersCount);
                });
                
                // Анимация кнопки
                addBtn.addEventListener('mouseenter', function() {
                    this.style.transform = 'scale(1.05)';
                });
                
                addBtn.addEventListener('mouseleave', function() {
                    this.style.transform = 'scale(1)';
                });
            }
            
            availableChannelsList.appendChild(channelElement);
        });
    }).catch((error) => {
        console.error("❌ Ошибка загрузки доступных каналов:", error);
        availableChannelsList.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #e74c3c; margin-bottom: 15px; display: block;"></i>
                <p style="opacity: 0.7; color: var(--text-color);">Ошибка загрузки каналов</p>
            </div>
        `;
    });
}

// Добавление канала в профиль
function addChannelToProfile(channelId, channelName, membersCount) {
    // Блокируем все кнопки добавления
    document.querySelectorAll('.add-channel-to-profile-btn').forEach(btn => {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        btn.style.opacity = '0.7';
    });
    
    const channelData = {
        id: channelId,
        name: channelName,
        membersCount: membersCount,
        addedAt: Date.now(),
        displayOrder: userProfileChannels.length
    };
    
    // Сохраняем канал в профиле пользователя
    database.ref('userProfileChannels/' + userId + '/' + channelId).set(channelData)
        .then(() => {
            showNotification("✅ Канал добавлен в профиль!");
            
            // Закрываем модальное окно выбора каналов
            closeAddChannelModal();
            
            // Обновляем список каналов профиля
            loadProfileChannels();
        })
        .catch((error) => {
            console.error("❌ Ошибка добавления канала в профиль:", error);
            showNotification("❌ Ошибка добавления канала в профиль");
            
            // Разблокируем кнопки
            document.querySelectorAll('.add-channel-to-profile-btn').forEach(btn => {
                btn.disabled = false;
                btn.innerHTML = 'Добавить';
                btn.style.opacity = '1';
            });
        });
}

// Удаление канала из профиля
function removeChannelFromProfile(channelId) {
    if (confirm("Удалить этот канал из профиля?")) {
        database.ref('userProfileChannels/' + userId + '/' + channelId).remove()
            .then(() => {
                showNotification("✅ Канал удален из профиля");
                
                // Обновляем список каналов профиля
                loadProfileChannels();
            })
            .catch((error) => {
                console.error("❌ Ошибка удаления канала из профиля:", error);
                showNotification("❌ Ошибка удаления канала из профиля");
            });
    }
}

// Открытие канала из профиля
function openChannelFromProfile(channelId, channelName) {
    // Закрываем модальное окно профиля
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
        profileModal.classList.remove('active');
    }
    
    // Открываем канал
    if (typeof openChannel === 'function') {
        openChannel(channelId, channelName);
    } else {
        // Если функция openChannel недоступна, используем альтернативный метод
        showNotification("Открытие канала...");
        setTimeout(() => {
            // Переключаемся на вкладку каналов и открываем канал
            if (typeof switchToChannelsTab === 'function') {
                switchToChannelsTab();
                setTimeout(() => {
                    if (typeof openChannel === 'function') {
                        openChannel(channelId, channelName);
                    }
                }, 500);
            }
        }, 300);
    }
}

// Показ каналов в профиле другого пользователя
function showUserProfileChannels(userId, userName) {
    closeActiveModal();
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.zIndex = '1000';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; animation: scaleIn 0.3s ease; background: var(--primary-bg); color: var(--text-color); border: 1px solid var(--border-color);">
            <h3 style="margin-bottom: 15px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--text-color);">
                <i class="fas fa-broadcast-tower" style="color: #9b59b6;"></i>
                Каналы пользователя
            </h3>
            <div style="text-align: center; margin-bottom: 15px;">
                <div class="user-avatar" style="width: 60px; height: 60px; margin: 0 auto 10px; background: ${generateUserColor(userName)}; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: bold; color: white;">
                    ${userName ? userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div class="profile-name" style="font-size: 18px; font-weight: bold; color: var(--text-color);">${userName}</div>
            </div>
            <div id="userProfileChannelsList" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 8px; padding: 10px; background: var(--input-bg);">
                <div class="loading-dots" style="display: flex; justify-content: center; gap: 4px; padding: 20px;">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
                <p style="text-align: center; margin-top: 10px; opacity: 0.7; color: var(--text-color);">Загрузка каналов...</p>
            </div>
            <div class="modal-buttons" style="margin-top: 15px;">
                <button class="modal-btn secondary" id="closeUserChannelsModalBtn" style="transition: all 0.3s ease; background: var(--action-btn-bg); color: var(--action-btn-color);">Закрыть</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    activeModal = modal;
    
    // Загружаем каналы пользователя
    loadUserProfileChannels(userId, userName);
    
    // Обработчики для модального окна
    document.getElementById('closeUserChannelsModalBtn').addEventListener('click', () => {
        closeActiveModal();
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeActiveModal();
        }
    });
    
    // Закрытие по ESC
    const closeOnEsc = (e) => {
        if (e.key === 'Escape') {
            closeActiveModal();
            document.removeEventListener('keydown', closeOnEsc);
        }
    };
    document.addEventListener('keydown', closeOnEsc);
}

// Загрузка каналов профиля другого пользователя
function loadUserProfileChannels(targetUserId, userName) {
    const userChannelsList = document.getElementById('userProfileChannelsList');
    if (!userChannelsList) return;
    
    database.ref('userProfileChannels/' + targetUserId).once('value').then((snapshot) => {
        userChannelsList.innerHTML = '';
        
        if (!snapshot.exists()) {
            userChannelsList.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-broadcast-tower" style="font-size: 48px; opacity: 0.5; margin-bottom: 15px; display: block; color: var(--text-color);"></i>
                    <p style="opacity: 0.7; color: var(--text-color);">${userName} не добавил(а) каналы в профиль</p>
                </div>
            `;
            return;
        }
        
        const userChannels = snapshot.val();
        let hasChannels = false;
        
        Object.keys(userChannels).forEach(channelId => {
            const channel = userChannels[channelId];
            hasChannels = true;
            
            const channelElement = document.createElement('div');
            channelElement.className = 'user-channel-item';
            channelElement.dataset.channelId = channelId;
            channelElement.style.cssText = `
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border: 1px solid var(--border-color);
                border-radius: 8px;
                margin-bottom: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                background: var(--input-bg);
                color: var(--text-color);
            `;
            
            channelElement.innerHTML = `
                <div class="channel-avatar" style="width: 40px; height: 40px; border-radius: 10px; background: #9b59b6; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; flex-shrink: 0;">
                    <i class="fas fa-broadcast-tower"></i>
                </div>
                <div class="channel-info" style="flex: 1;">
                    <div class="channel-name" style="font-size: 14px; font-weight: 500; color: var(--text-color);">${channel.name}</div>
                    <div class="channel-meta" style="font-size: 12px; opacity: 0.7; display: flex; gap: 15px; margin-top: 2px; color: var(--text-color);">
                        <span class="members-count"><i class="fas fa-users"></i> ${channel.membersCount || 0}</span>
                    </div>
                </div>
                <button class="join-channel-from-profile-btn" data-channel-id="${channelId}" style="padding: 8px 15px; background: linear-gradient(to right, #4facfe, #00f2fe); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 12px; transition: all 0.3s ease;">
                    Присоединиться
                </button>
            `;
            
            // Анимация при наведении
            channelElement.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
                this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                this.style.borderColor = '#4facfe';
                this.style.background = 'var(--hover-color)';
            });
            
            channelElement.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = 'none';
                this.style.borderColor = 'var(--border-color)';
                this.style.background = 'var(--input-bg)';
            });
            
            // Обработчик клика по каналу
            channelElement.addEventListener('click', (e) => {
                if (!e.target.closest('.join-channel-from-profile-btn')) {
                    openChannelFromUserProfile(channelId, channel.name);
                }
            });
            
            // Обработчик для кнопки присоединения
            const joinBtn = channelElement.querySelector('.join-channel-from-profile-btn');
            if (joinBtn) {
                joinBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    joinChannelFromUserProfile(channelId, channel.name);
                });
                
                // Анимация кнопки
                joinBtn.addEventListener('mouseenter', function() {
                    this.style.transform = 'scale(1.05)';
                });
                
                joinBtn.addEventListener('mouseleave', function() {
                    this.style.transform = 'scale(1)';
                });
            }
            
            userChannelsList.appendChild(channelElement);
        });
        
        if (!hasChannels) {
            userChannelsList.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-broadcast-tower" style="font-size: 48px; opacity: 0.5; margin-bottom: 15px; display: block; color: var(--text-color);"></i>
                    <p style="opacity: 0.7; color: var(--text-color);">${userName} не добавил(а) каналы в профиль</p>
                </div>
            `;
        }
    }).catch((error) => {
        console.error("❌ Ошибка загрузки каналов пользователя:", error);
        userChannelsList.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #e74c3c; margin-bottom: 15px; display: block;"></i>
                <p style="opacity: 0.7; color: var(--text-color);">Ошибка загрузки каналов</p>
            </div>
        `;
    });
}

// Открытие канала из профиля другого пользователя
function openChannelFromUserProfile(channelId, channelName) {
    closeActiveModal();
    
    // Проверяем, является ли пользователь участником канала
    database.ref('channels/' + channelId + '/participants/' + userId).once('value').then((snapshot) => {
        if (snapshot.exists()) {
            // Пользователь уже участник - открываем канал
            if (typeof openChannel === 'function') {
                openChannel(channelId, channelName);
            }
        } else {
            // Пользователь не участник - показываем информацию о канале
            showChannelInfoModal(channelId, channelName);
        }
    }).catch((error) => {
        console.error("❌ Ошибка проверки участия в канале:", error);
        showChannelInfoModal(channelId, channelName);
    });
}

// Присоединение к каналу из профиля другого пользователя
function joinChannelFromUserProfile(channelId, channelName) {
    // Блокируем все кнопки присоединения
    document.querySelectorAll('.join-channel-from-profile-btn').forEach(btn => {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        btn.style.opacity = '0.7';
    });
    
    // Проверяем, публичный ли канал
    database.ref('channels/' + channelId).once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            showNotification("❌ Канал не найден");
            resetJoinButtons();
            return;
        }
        
        const channel = snapshot.val();
        
        // Проверяем, является ли пользователь уже участником
        if (channel.participants && channel.participants[userId]) {
            showNotification("⚠️ Вы уже являетесь участником этого канала");
            resetJoinButtons();
            return;
        }
        
        // Проверяем, приватный ли канал
        if (!channel.isPublic) {
            showNotification("🔒 Это приватный канал. Требуется приглашение.");
            resetJoinButtons();
            return;
        }
        
        // Добавляем пользователя в участники
        const updates = {};
        updates[`channels/${channelId}/participants/${userId}`] = {
            id: userId,
            name: currentUser,
            joinedAt: Date.now(),
            role: 'member'
        };
        
        return database.ref().update(updates);
    }).then(() => {
        showNotification("✅ Вы успешно присоединились к каналу!");
        
        // Закрываем модальное окно
        closeActiveModal();
        
        // Открываем канал
        if (typeof openChannel === 'function') {
            setTimeout(() => {
                openChannel(channelId, channelName);
            }, 500);
        }
    }).catch((error) => {
        console.error("❌ Ошибка присоединения к каналу:", error);
        showNotification("❌ Ошибка присоединения к каналу");
        
        // Разблокируем кнопки
        document.querySelectorAll('.join-channel-from-profile-btn').forEach(btn => {
            btn.disabled = false;
            btn.innerHTML = 'Присоединиться';
            btn.style.opacity = '1';
        });
    });
}

// Показ информации о канале (для неподписанных пользователей)
function showChannelInfoModal(channelId, channelName) {
    closeActiveModal();
    
    database.ref('channels/' + channelId).once('value').then((snapshot) => {
        if (!snapshot.exists()) return;
        
        const channel = snapshot.val();
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.zIndex = '1000';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px; animation: scaleIn 0.3s ease; background: var(--primary-bg); color: var(--text-color); border: 1px solid var(--border-color);">
                <h3 style="margin-bottom: 15px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--text-color);">
                    <i class="fas fa-info-circle" style="color: #4facfe;"></i>
                    Информация о канале
                </h3>
                <div style="text-align: center; margin-bottom: 20px;">
                    <div class="user-avatar" style="width: 60px; height: 60px; margin: 0 auto 10px; background: #9b59b6; border-radius: 15px; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-broadcast-tower" style="font-size: 24px;"></i>
                    </div>
                    <div class="profile-name" style="font-size: 18px; font-weight: bold; margin-bottom: 5px; color: var(--text-color);">${channel.name}</div>
                    <div style="font-size: 14px; opacity: 0.7; display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; color: var(--text-color);">
                        ${channel.isPublic ? '<span style="color: #4facfe;"><i class="fas fa-globe"></i> Публичный канал</span>' : '<span style="color: #e74c3c;"><i class="fas fa-lock"></i> Приватный канал</span>'}
                        <span style="color: #9b59b6;"><i class="fas fa-users"></i> ${channel.participants ? Object.keys(channel.participants).length : 0} участников</span>
                    </div>
                </div>
                <div class="profile-info" style="background: var(--hover-color); padding: 15px; border-radius: 10px;">
                    <div class="profile-info-item" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                        <span class="profile-info-label" style="font-weight: 500; color: var(--text-color);">Описание:</span>
                        <span class="profile-info-value" style="text-align: right; color: var(--text-color);">${channel.description || 'Нет описания'}</span>
                    </div>
                    <div class="profile-info-item" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                        <span class="profile-info-label" style="font-weight: 500; color: var(--text-color);">Создатель:</span>
                        <span class="profile-info-value" style="color: var(--text-color);">${channel.creatorName}</span>
                    </div>
                    <div class="profile-info-item" style="display: flex; justify-content: space-between; padding: 8px 0;">
                        <span class="profile-info-label" style="font-weight: 500; color: var(--text-color);">Создан:</span>
                        <span class="profile-info-value" style="color: var(--text-color);">${new Date(channel.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="modal-buttons" style="margin-top: 20px;">
                    ${channel.isPublic ? `
                    <button class="modal-btn primary" id="joinChannelFromInfoBtn" style="transition: all 0.3s ease;">Присоединиться к каналу</button>
                    ` : ''}
                    <button class="modal-btn secondary" id="closeChannelInfoModalBtn" style="transition: all 0.3s ease; background: var(--action-btn-bg); color: var(--action-btn-color);">Закрыть</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Обработчики для модального окна
        if (channel.isPublic) {
            document.getElementById('joinChannelFromInfoBtn').addEventListener('click', () => {
                joinChannelFromUserProfile(channelId, channelName);
                modal.remove();
            });
        }
        
        document.getElementById('closeChannelInfoModalBtn').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        // Закрытие по ESC
        const closeOnEsc = (e) => {
            if (e.key === 'Escape') {
                modal.remove();
                document.removeEventListener('keydown', closeOnEsc);
            }
        };
        document.addEventListener('keydown', closeOnEsc);
    });
}

// Сброс состояния кнопок присоединения
function resetJoinButtons() {
    document.querySelectorAll('.join-channel-from-profile-btn').forEach(btn => {
        btn.disabled = false;
        btn.innerHTML = 'Присоединиться';
        btn.style.opacity = '1';
    });
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log("🚀 Система каналов профиля загружается...");
    
    // Ждем инициализации Firebase и пользователя
    const initInterval = setInterval(() => {
        if (typeof database !== 'undefined' && userId) {
            clearInterval(initInterval);
            setTimeout(initProfileChannelsSystem, 2000);
        }
    }, 500);
    
    // Резервная инициализация через 5 секунд
    setTimeout(() => {
        if (!profileChannelsSection) {
            console.log("🔄 Резервная инициализация системы каналов профиля...");
            initProfileChannelsSystem();
        }
    }, 5000);
});

// Экспортируем функции для глобального доступа
window.ProfileChannelsSystem = {
    init: initProfileChannelsSystem,
    showUserChannels: showUserProfileChannels,
    addChannel: showAddChannelToProfileModal,
    version: '1.0'
};

console.log("✅ Profile Channels System v1.0 loaded successfully!");