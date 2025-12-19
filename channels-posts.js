// user-profiles.js

// Система просмотра профилей пользователей с био-информацией, каналами и музыкой
let userProfilesInitialized = false;
let currentAudioPlayer = null;
let currentAudio = null;

// Инициализация системы профилей
function initUserProfilesSystem() {
    if (userProfilesInitialized) return;
    
    console.log("Инициализация системы просмотра профилей...");
    
    // Создаем модальное окно для просмотра профиля
    createUserProfileModal();
    
    // Добавляем обработчики для аватаров в списке пользователей
    setupUserListAvatars();
    
    // Добавляем обработчики для аватаров в списке чатов
    setupChatListAvatars();
    
    userProfilesInitialized = true;
    console.log("Система просмотра профилей инициализирована");
}

// Создание модального окна профиля
function createUserProfileModal() {
    const modalHTML = `
        <div class="modal" id="userProfileModal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="profile-modal-content">
                    <div class="profile-avatar" id="userProfileAvatar">
                        <span id="userProfileAvatarInitial">U</span>
                    </div>
                    <div class="profile-name" id="userProfileName">Пользователь</div>
                    <div class="profile-status" id="userProfileStatus" style="font-size: 14px; opacity: 0.7; margin-bottom: 15px;">
                        <i class="fas fa-circle" style="font-size: 10px; margin-right: 5px;"></i>Онлайн
                    </div>
                    
                    <!-- Блок с информацией "О себе" -->
                    <div class="profile-bio-section" id="userProfileBioSection" style="display: none;">
                        <div class="profile-bio-label" style="font-size: 12px; opacity: 0.7; margin-bottom: 5px;">О себе:</div>
                        <div class="profile-bio-text" id="userProfileBioText" style="
                            padding: 10px;
                            background: rgba(255,255,255,0.1);
                            border-radius: 8px;
                            font-size: 14px;
                            line-height: 1.4;
                            margin-bottom: 15px;
                            border-left: 3px solid #4facfe;
                        "></div>
                    </div>
                    
                    <!-- Блок с музыкой профиля -->
                    <div class="profile-music-section" id="userProfileMusicSection" style="display: none;">
                        <div class="profile-music-header" style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                            <i class="fas fa-music" style="color: #e74c3c;"></i>
                            <span style="font-weight: 500;">Музыка в профиле</span>
                        </div>
                        <div class="profile-music-player" id="userProfileMusicPlayer">
                            <div class="no-music">
                                <i class="fas fa-music"></i>
                                <p style="margin: 0; font-size: 13px;">Музыка не установлена</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Блок с каналами пользователя -->
                    <div class="profile-channels-section" id="userProfileChannelsSection" style="display: none;">
                        <div class="profile-channels-header" style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                            <i class="fas fa-broadcast-tower" style="color: #9b59b6;"></i>
                            <span style="font-weight: 500;">Каналы в профиле</span>
                        </div>
                        <div class="profile-channels-list" id="userProfileChannelsList" style="
                            display: flex;
                            flex-direction: column;
                            gap: 8px;
                            max-height: 200px;
                            overflow-y: auto;
                            margin-bottom: 15px;
                        "></div>
                    </div>
                    
                    <div class="profile-info">
                        <div class="profile-info-item">
                            <span class="profile-info-label">Юзернейм:</span>
                            <span class="profile-info-value" id="userProfileUsername">user123</span>
                        </div>
                        <div class="profile-info-item">
                            <span class="profile-info-label">ID:</span>
                            <span class="profile-info-value" id="userProfileId">user-123</span>
                        </div>
                        <div class="profile-info-item">
                            <span class="profile-info-label">Зарегистрирован:</span>
                            <span class="profile-info-value" id="userProfileRegistered">Неизвестно</span>
                        </div>
                        <div class="profile-info-item">
                            <span class="profile-info-label">Последний онлайн:</span>
                            <span class="profile-info-value" id="userProfileLastOnline">Сейчас</span>
                        </div>
                    </div>
                    
                    <div class="profile-actions" id="userProfileActions">
                        <button class="profile-action-btn primary" id="startChatWithUserBtn">
                            <i class="fas fa-comments"></i> Написать сообщение
                        </button>
                        <button class="profile-action-btn secondary" id="blockUserProfileBtn">
                            <i class="fas fa-ban"></i> Заблокировать
                        </button>
                        <button class="profile-action-btn secondary" id="closeUserProfileBtn">
                            Закрыть
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Добавляем обработчики для модального окна
    document.getElementById('closeUserProfileBtn').addEventListener('click', closeUserProfile);
    document.getElementById('startChatWithUserBtn').addEventListener('click', startChatWithUser);
    document.getElementById('blockUserProfileBtn').addEventListener('click', blockUserFromProfile);
    
    // Закрытие при клике вне модального окна
    document.getElementById('userProfileModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeUserProfile();
        }
    });
}

// Настройка аватаров в списке пользователей
function setupUserListAvatars() {
    // Обработчик для делегирования событий на списке пользователей
    const usersList = document.getElementById('usersList');
    if (usersList) {
        usersList.addEventListener('click', function(e) {
            const avatar = e.target.closest('.user-item-avatar');
            if (avatar) {
                e.preventDefault();
                e.stopPropagation();
                
                const userItem = avatar.closest('.user-item');
                const userId = userItem.dataset.userId;
                showUserProfile(userId);
            }
        });
    }
}

// Настройка аватаров в списке чатов
function setupChatListAvatars() {
    // Обработчик для делегирования событий на списке чатов
    const chatsList = document.getElementById('chatsList');
    if (chatsList) {
        chatsList.addEventListener('click', function(e) {
            const avatar = e.target.closest('.chat-item-avatar');
            if (avatar) {
                e.preventDefault();
                e.stopPropagation();
                
                const chatItem = avatar.closest('.chat-item');
                const chatId = chatItem.dataset.chatId;
                
                // Получаем ID пользователя из чата
                if (typeof database !== 'undefined') {
                    database.ref('chats/' + chatId).once('value').then((snapshot) => {
                        if (snapshot.exists()) {
                            const chatData = snapshot.val();
                            let otherUserId = null;
                            
                            Object.keys(chatData.participants).forEach(participantId => {
                                if (participantId !== userId) {
                                    otherUserId = participantId;
                                }
                            });
                            
                            if (otherUserId) {
                                showUserProfile(otherUserId);
                            }
                        }
                    });
                }
            }
        });
    }
    
    // Также настраиваем аватар в заголовке активного чата
    const chatUserAvatar = document.getElementById('chatUserAvatar');
    if (chatUserAvatar) {
        // Сохраняем оригинальный обработчик если есть
        const originalOnClick = chatUserAvatar.onclick;
        
        chatUserAvatar.addEventListener('click', function(e) {
            if (currentChatWith) {
                e.preventDefault();
                e.stopPropagation();
                showUserProfile(currentChatWith);
            } else if (originalOnClick) {
                originalOnClick(e);
            }
        });
    }
}

// Показ профиля пользователя
function showUserProfile(targetUserId) {
    if (!targetUserId || targetUserId === userId) {
        console.log("Нельзя просмотреть свой профиль через эту функцию");
        return;
    }
    
    console.log("Загрузка профиля пользователя:", targetUserId);
    
    // Останавливаем текущую музыку если играет
    stopCurrentMusic();
    
    // Показываем загрузку
    const modal = document.getElementById('userProfileModal');
    const content = modal.querySelector('.profile-modal-content');
    const originalContent = content.innerHTML;
    
    content.innerHTML = `
        <div style="text-align: center; padding: 40px 20px;">
            <div class="loading-dots">
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
            </div>
            <p>Загрузка профиля...</p>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Загружаем данные пользователя из Firebase
    if (typeof database !== 'undefined') {
        database.ref('profiles/' + targetUserId).once('value').then((snapshot) => {
            if (snapshot.exists()) {
                const userData = snapshot.val();
                // Загружаем музыку и каналы пользователя
                loadUserProfileMusic(targetUserId, userData);
            } else {
                content.innerHTML = `
                    <div style="text-align: center; padding: 40px 20px;">
                        <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 20px; opacity: 0.5;"></i>
                        <p>Профиль пользователя не найден</p>
                        <button class="modal-btn secondary" onclick="closeUserProfile()" style="margin-top: 20px;">Закрыть</button>
                    </div>
                `;
            }
        }).catch((error) => {
            console.error("Ошибка загрузки профиля:", error);
            content.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 20px; opacity: 0.5;"></i>
                    <p>Ошибка загрузки профиля</p>
                    <button class="modal-btn secondary" onclick="closeUserProfile()" style="margin-top: 20px;">Закрыть</button>
                </div>
            `;
        });
    }
}

// Загрузка музыки пользователя для профиля
function loadUserProfileMusic(targetUserId, userData) {
    database.ref('userProfileMusic/' + targetUserId).once('value').then((musicSnapshot) => {
        const userMusic = musicSnapshot.exists() ? musicSnapshot.val() : null;
        
        // Загружаем каналы пользователя
        loadUserProfileChannels(targetUserId, userData, userMusic);
    }).catch((error) => {
        console.error("Ошибка загрузки музыки пользователя:", error);
        // Продолжаем без музыки
        loadUserProfileChannels(targetUserId, userData, null);
    });
}

// Загрузка каналов пользователя для профиля
function loadUserProfileChannels(targetUserId, userData, userMusic) {
    database.ref('userProfileChannels/' + targetUserId).once('value').then((channelsSnapshot) => {
        const userChannels = [];
        
        if (channelsSnapshot.exists()) {
            const channelsData = channelsSnapshot.val();
            Object.keys(channelsData).forEach(channelId => {
                userChannels.push({
                    id: channelId,
                    ...channelsData[channelId]
                });
            });
        }
        
        // Отображаем профиль с музыкой и каналами
        displayUserProfile(userData, targetUserId, userChannels, userMusic);
    }).catch((error) => {
        console.error("Ошибка загрузки каналов пользователя:", error);
        // Все равно показываем профиль без каналов
        displayUserProfile(userData, targetUserId, [], userMusic);
    });
}

// Отображение данных профиля с музыкой и каналами
function displayUserProfile(userData, targetUserId, userChannels, userMusic) {
    const modal = document.getElementById('userProfileModal');
    const content = modal.querySelector('.profile-modal-content');
    
    // Основная информация
    const displayName = userData.username || userData.name || 'Пользователь';
    const userInitial = displayName.charAt(0).toUpperCase();
    const status = userData.status || 'online';
    const isOnline = userData.isOnline || false;
    
    // Загружаем био пользователя
    const userBio = userData.bio || '';
    
    // Форматируем даты
    const registeredDate = userData.registeredAt ? 
        new Date(userData.registeredAt).toLocaleDateString() : 'Неизвестно';
    
    const lastOnline = userData.lastOnline ? 
        (userData.isOnline ? 'Сейчас онлайн' : 
         `Был в сети ${formatLastSeen(userData.lastOnline)}`) : 'Неизвестно';
    
    // Статус текстом
    let statusText = 'Не в сети';
    let statusClass = 'offline';
    
    if (isOnline) {
        statusClass = status;
        switch(status) {
            case 'online':
                statusText = 'Онлайн';
                break;
            case 'away':
                statusText = 'Отошёл';
                break;
            case 'busy':
                statusText = 'Занят';
                break;
            default:
                statusText = 'Онлайн';
        }
    }
    
    // Собираем HTML для музыки
    let musicHTML = '';
    if (userMusic) {
        musicHTML = `
            <div class="profile-music-player" id="userProfileMusicPlayer" data-music-url="${userMusic.url}" data-music-title="${userMusic.title}" data-music-artist="${userMusic.artist}">
                <div class="profile-music-info">
                    <div class="profile-music-title">${userMusic.title}</div>
                    <div class="profile-music-artist">${userMusic.artist}</div>
                </div>
                <div class="music-controls">
                    <div class="music-progress-container" id="musicProgressContainer">
                        <div class="music-progress-bar" id="musicProgressBar"></div>
                    </div>
                    <div class="profile-music-controls">
                        <button class="music-control-btn" id="playPauseBtn">
                            <i class="fas fa-play" id="playPauseIcon"></i>
                        </button>
                        <div class="music-time" id="currentTime">0:00</div>
                        <div class="music-time">/</div>
                        <div class="music-time" id="durationTime">0:00</div>
                        <button class="music-control-btn" id="volumeBtn">
                            <i class="fas fa-volume-up" id="volumeIcon"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else {
        musicHTML = `
            <div class="profile-music-player" id="userProfileMusicPlayer">
                <div class="no-music">
                    <i class="fas fa-music"></i>
                    <p style="margin: 0; font-size: 13px;">Музыка не установлена</p>
                </div>
            </div>
        `;
    }
    
    // Собираем HTML для каналов
    let channelsHTML = '';
    if (userChannels.length > 0) {
        userChannels.forEach(channel => {
            channelsHTML += `
                <div class="profile-channel-item" data-channel-id="${channel.id}" style="
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 10px;
                    background: var(--hover-color);
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: 1px solid transparent;
                ">
                    <div class="profile-channel-avatar" style="width: 32px; height: 32px; border-radius: 8px; background: #9b59b6; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; flex-shrink: 0;">
                        <i class="fas fa-broadcast-tower"></i>
                    </div>
                    <div class="profile-channel-info" style="flex: 1; min-width: 0;">
                        <div class="profile-channel-name" style="font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${channel.name}</div>
                        <div class="profile-channel-members" style="font-size: 11px; opacity: 0.7;">Участников: ${channel.membersCount || 0}</div>
                    </div>
                    <button class="join-channel-from-profile-btn" data-channel-id="${channel.id}" style="
                        padding: 6px 12px;
                        background: linear-gradient(to right, #4facfe, #00f2fe);
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 11px;
                        transition: all 0.3s ease;
                    ">
                        Присоединиться
                    </button>
                </div>
            `;
        });
    } else {
        channelsHTML = `
            <div style="text-align: center; padding: 20px; opacity: 0.7;">
                <i class="fas fa-broadcast-tower" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
                <p style="margin: 0; font-size: 13px;">Пользователь не добавил каналы в профиль</p>
            </div>
        `;
    }
    
    // Собираем полный HTML
    content.innerHTML = `
        <div class="profile-avatar" id="userProfileAvatar">
            ${userData.avatar ? 
                `<img src="${userData.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" alt="Аватар">` : 
                `<span id="userProfileAvatarInitial">${userInitial}</span>`
            }
        </div>
        <div class="profile-name" id="userProfileName">${displayName}</div>
        <div class="profile-status ${statusClass}" id="userProfileStatus" style="font-size: 14px; margin-bottom: 15px;">
            <i class="fas fa-circle" style="font-size: 10px; margin-right: 5px;"></i>${statusText}
        </div>
        
        <!-- Блок с информацией "О себе" -->
        ${userBio ? `
        <div class="profile-bio-section" id="userProfileBioSection">
            <div class="profile-bio-label" style="font-size: 12px; opacity: 0.7; margin-bottom: 5px;">О себе:</div>
            <div class="profile-bio-text" id="userProfileBioText" style="
                padding: 10px;
                background: rgba(255,255,255,0.1);
                border-radius: 8px;
                font-size: 14px;
                line-height: 1.4;
                margin-bottom: 15px;
                border-left: 3px solid #4facfe;
            ">${userBio}</div>
        </div>
        ` : ''}
        
        <!-- Блок с музыкой профиля -->
        <div class="profile-music-section" id="userProfileMusicSection" style="display: ${userMusic ? 'block' : 'none'};">
            <div class="profile-music-header" style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                <i class="fas fa-music" style="color: #e74c3c;"></i>
                <span style="font-weight: 500;">Музыка в профиле</span>
            </div>
            ${musicHTML}
        </div>
        
        <!-- Блок с каналами пользователя -->
        <div class="profile-channels-section" id="userProfileChannelsSection" style="display: ${userChannels.length > 0 ? 'block' : 'none'};">
            <div class="profile-channels-header" style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                <i class="fas fa-broadcast-tower" style="color: #9b59b6;"></i>
                <span style="font-weight: 500;">Каналы в профиле</span>
            </div>
            <div class="profile-channels-list" id="userProfileChannelsList" style="
                display: flex;
                flex-direction: column;
                gap: 8px;
                max-height: 200px;
                overflow-y: auto;
                margin-bottom: 15px;
            ">${channelsHTML}</div>
        </div>
        
        <div class="profile-info">
            <div class="profile-info-item">
                <span class="profile-info-label">Юзернейм:</span>
                <span class="profile-info-value" id="userProfileUsername">${displayName}</span>
            </div>
            <div class="profile-info-item">
                <span class="profile-info-label">ID:</span>
                <span class="profile-info-value" id="userProfileId">${targetUserId}</span>
            </div>
            <div class="profile-info-item">
                <span class="profile-info-label">Зарегистрирован:</span>
                <span class="profile-info-value" id="userProfileRegistered">${registeredDate}</span>
            </div>
            <div class="profile-info-item">
                <span class="profile-info-label">Последний онлайн:</span>
                <span class="profile-info-value" id="userProfileLastOnline">${lastOnline}</span>
            </div>
        </div>
        
        <div class="profile-actions" id="userProfileActions">
            <button class="profile-action-btn primary" id="startChatWithUserBtn" data-user-id="${targetUserId}">
                <i class="fas fa-comments"></i> Написать сообщение
            </button>
            <button class="profile-action-btn secondary" id="blockUserProfileBtn" data-user-id="${targetUserId}">
                <i class="fas fa-ban"></i> Заблокировать
            </button>
            <button class="profile-action-btn secondary" id="closeUserProfileBtn">
                Закрыть
            </button>
        </div>
    `;
    
    // Инициализируем музыкальный плеер если есть музыка
    if (userMusic) {
        initMusicPlayer();
    }
    
    // Добавляем обработчики для каналов
    setupProfileChannelsInteractions(targetUserId, displayName);
    
    // Обновляем обработчики кнопок
    document.getElementById('startChatWithUserBtn').addEventListener('click', startChatWithUser);
    document.getElementById('blockUserProfileBtn').addEventListener('click', blockUserFromProfile);
    document.getElementById('closeUserProfileBtn').addEventListener('click', closeUserProfile);
    
    // Сохраняем текущего пользователя для чата
    window.currentProfileUserId = targetUserId;
    window.currentProfileUserName = displayName;
}

// Инициализация музыкального плеера
function initMusicPlayer() {
    const musicPlayer = document.getElementById('userProfileMusicPlayer');
    if (!musicPlayer || !musicPlayer.dataset.musicUrl) return;
    
    const musicUrl = musicPlayer.dataset.musicUrl;
    const musicTitle = musicPlayer.dataset.musicTitle;
    const musicArtist = musicPlayer.dataset.musicArtist;
    
    // Создаем аудио элемент
    currentAudio = new Audio(musicUrl);
    currentAudioPlayer = musicPlayer;
    
    // Элементы управления
    const playPauseBtn = document.getElementById('playPauseBtn');
    const playPauseIcon = document.getElementById('playPauseIcon');
    const volumeBtn = document.getElementById('volumeBtn');
    const volumeIcon = document.getElementById('volumeIcon');
    const progressBar = document.getElementById('musicProgressBar');
    const progressContainer = document.getElementById('musicProgressContainer');
    const currentTimeEl = document.getElementById('currentTime');
    const durationTimeEl = document.getElementById('durationTime');
    
    let isPlaying = false;
    let isMuted = false;
    
    // Обновление времени
    function updateTime() {
        const currentTime = formatTime(currentAudio.currentTime);
        const duration = formatTime(currentAudio.duration);
        
        currentTimeEl.textContent = currentTime;
        durationTimeEl.textContent = duration;
        
        // Обновление прогресс-бара
        if (currentAudio.duration) {
            const progressPercent = (currentAudio.currentTime / currentAudio.duration) * 100;
            progressBar.style.width = `${progressPercent}%`;
        }
    }
    
    // Форматирование времени
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    
    // Обработчики событий аудио
    currentAudio.addEventListener('loadedmetadata', function() {
        durationTimeEl.textContent = formatTime(currentAudio.duration);
    });
    
    currentAudio.addEventListener('timeupdate', updateTime);
    
    currentAudio.addEventListener('ended', function() {
        isPlaying = false;
        playPauseIcon.className = 'fas fa-play';
        currentAudio.currentTime = 0;
        progressBar.style.width = '0%';
        currentTimeEl.textContent = '0:00';
        musicPlayer.classList.remove('music-playing');
    });
    
    // Кнопка воспроизведения/паузы
    playPauseBtn.addEventListener('click', function() {
        if (isPlaying) {
            currentAudio.pause();
            playPauseIcon.className = 'fas fa-play';
            musicPlayer.classList.remove('music-playing');
        } else {
            currentAudio.play().catch(error => {
                console.error("Ошибка воспроизведения:", error);
                showNotification("Ошибка воспроизведения музыки");
            });
            playPauseIcon.className = 'fas fa-pause';
            musicPlayer.classList.add('music-playing');
        }
        isPlaying = !isPlaying;
    });
    
    // Кнопка громкости
    volumeBtn.addEventListener('click', function() {
        if (isMuted) {
            currentAudio.volume = 1;
            volumeIcon.className = 'fas fa-volume-up';
        } else {
            currentAudio.volume = 0;
            volumeIcon.className = 'fas fa-volume-mute';
        }
        isMuted = !isMuted;
    });
    
    // Прогресс-бар
    progressContainer.addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        currentAudio.currentTime = percent * currentAudio.duration;
    });
    
    // Автоматическая пауза при закрытии профиля
    const modal = document.getElementById('userProfileModal');
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                if (!modal.classList.contains('active') && currentAudio) {
                    currentAudio.pause();
                    isPlaying = false;
                    playPauseIcon.className = 'fas fa-play';
                    musicPlayer.classList.remove('music-playing');
                }
            }
        });
    });
    
    observer.observe(modal, { attributes: true });
}

// Остановка текущей музыки
function stopCurrentMusic() {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
        currentAudioPlayer = null;
    }
}

// Настройка взаимодействий с каналами в профиле
function setupProfileChannelsInteractions(targetUserId, targetUserName) {
    const channelItems = document.querySelectorAll('.profile-channel-item');
    const joinButtons = document.querySelectorAll('.join-channel-from-profile-btn');
    
    // Обработчики для клика по каналу
    channelItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // Если клик не по кнопке присоединения
            if (!e.target.closest('.join-channel-from-profile-btn')) {
                const channelId = this.dataset.channelId;
                const channelName = this.querySelector('.profile-channel-name').textContent;
                openChannelFromUserProfile(channelId, channelName);
            }
        });
        
        // Анимация при наведении
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(5px)';
            this.style.background = 'var(--other-msg-bg)';
            this.style.borderColor = '#4facfe';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
            this.style.background = 'var(--hover-color)';
            this.style.borderColor = 'transparent';
        });
    });
    
    // Обработчики для кнопок присоединения
    joinButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const channelId = this.dataset.channelId;
            const channelElement = this.closest('.profile-channel-item');
            const channelName = channelElement.querySelector('.profile-channel-name').textContent;
            joinChannelFromUserProfile(channelId, channelName);
        });
        
        // Анимация кнопки
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// Открытие канала из профиля пользователя
function openChannelFromUserProfile(channelId, channelName) {
    closeUserProfile();
    
    // Проверяем, является ли пользователь участником канала
    database.ref('channels/' + channelId + '/participants/' + userId).once('value').then((snapshot) => {
        if (snapshot.exists()) {
            // Пользователь уже участник - открываем канал
            if (typeof openChannel === 'function') {
                openChannel(channelId, channelName);
            } else {
                showNotification("Функция открытия канала недоступна");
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

// Присоединение к каналу из профиля пользователя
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
        
        // Закрываем модальное окно профиля
        closeUserProfile();
        
        // Открываем канал
        if (typeof openChannel === 'function') {
            setTimeout(() => {
                openChannel(channelId, channelName);
            }, 500);
        }
    }).catch((error) => {
        console.error("❌ Ошибка присоединения к каналу:", error);
        showNotification("❌ Ошибка присоединения к каналу");
        resetJoinButtons();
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

// Показ информации о канале (для неподписанных пользователей)
function showChannelInfoModal(channelId, channelName) {
    closeUserProfile();
    
    database.ref('channels/' + channelId).once('value').then((snapshot) => {
        if (!snapshot.exists()) return;
        
        const channel = snapshot.val();
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.zIndex = '1000';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px; animation: scaleIn 0.3s ease;">
                <h3 style="margin-bottom: 15px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 10px;">
                    <i class="fas fa-info-circle" style="color: #4facfe;"></i>
                    Информация о канале
                </h3>
                <div style="text-align: center; margin-bottom: 20px;">
                    <div class="user-avatar" style="width: 60px; height: 60px; margin: 0 auto 10px; background: #9b59b6; border-radius: 15px; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-broadcast-tower" style="font-size: 24px;"></i>
                    </div>
                    <div class="profile-name" style="font-size: 18px; font-weight: bold; margin-bottom: 5px;">${channel.name}</div>
                    <div style="font-size: 14px; opacity: 0.7; display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;">
                        ${channel.isPublic ? '<span style="color: #4facfe;"><i class="fas fa-globe"></i> Публичный канал</span>' : '<span style="color: #e74c3c;"><i class="fas fa-lock"></i> Приватный канал</span>'}
                        <span style="color: #9b59b6;"><i class="fas fa-users"></i> ${channel.participants ? Object.keys(channel.participants).length : 0} участников</span>
                    </div>
                </div>
                <div class="profile-info" style="background: var(--hover-color); padding: 15px; border-radius: 10px;">
                    <div class="profile-info-item" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                        <span class="profile-info-label" style="font-weight: 500;">Описание:</span>
                        <span class="profile-info-value" style="text-align: right;">${channel.description || 'Нет описания'}</span>
                    </div>
                    <div class="profile-info-item" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                        <span class="profile-info-label" style="font-weight: 500;">Создатель:</span>
                        <span class="profile-info-value">${channel.creatorName}</span>
                    </div>
                    <div class="profile-info-item" style="display: flex; justify-content: space-between; padding: 8px 0;">
                        <span class="profile-info-label" style="font-weight: 500;">Создан:</span>
                        <span class="profile-info-value">${new Date(channel.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="modal-buttons" style="margin-top: 20px;">
                    ${channel.isPublic ? `
                    <button class="modal-btn primary" id="joinChannelFromInfoBtn" style="transition: all 0.3s ease;">Присоединиться к каналу</button>
                    ` : ''}
                    <button class="modal-btn secondary" id="closeChannelInfoModalBtn" style="transition: all 0.3s ease;">Закрыть</button>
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

// Запуск чата с пользователем
function startChatWithUser() {
    const targetUserId = window.currentProfileUserId;
    const targetUserName = window.currentProfileUserName;
    
    if (targetUserId && targetUserName) {
        closeUserProfile();
        
        // Если мы уже в чате, возвращаемся к списку
        if (chatWindow.style.display === 'flex') {
            backToChats();
        }
        
        // Открываем чат с пользователем
        setTimeout(() => {
            openChat(targetUserId, targetUserName);
        }, 300);
    }
}

// Блокировка пользователя из профиля
function blockUserFromProfile() {
    const targetUserId = window.currentProfileUserId;
    const targetUserName = window.currentProfileUserName;
    
    if (targetUserId && targetUserName) {
        if (confirm(`Вы уверены, что хотите заблокировать пользователя ${targetUserName}?`)) {
            // Здесь должна быть логика блокировки пользователя
            showNotification(`Пользователь ${targetUserName} заблокирован`);
            closeUserProfile();
            
            // TODO: Реализовать логику блокировки в базе данных
            console.log("Блокировка пользователя:", targetUserId);
        }
    }
}

// Закрытие профиля пользователя
function closeUserProfile() {
    // Останавливаем музыку при закрытии
    stopCurrentMusic();
    
    const modal = document.getElementById('userProfileModal');
    modal.classList.remove('active');
    window.currentProfileUserId = null;
    window.currentProfileUserName = null;
}

// Форматирование времени последнего посещения
function formatLastSeen(timestamp) {
    const now = new Date();
    const lastSeen = new Date(timestamp);
    const diff = now - lastSeen;
    
    if (diff < 60000) { // Меньше минуты
        return 'только что';
    } else if (diff < 3600000) { // Меньше часа
        const minutes = Math.floor(diff / 60000);
        return `${minutes} ${minutes === 1 ? 'минуту' : minutes < 5 ? 'минуты' : 'минут'} назад`;
    } else if (diff < 86400000) { // Меньше суток
        const hours = Math.floor(diff / 3600000);
        return `${hours} ${hours === 1 ? 'час' : hours < 5 ? 'часа' : 'часов'} назад`;
    } else if (diff < 604800000) { // Меньше недели
        const days = Math.floor(diff / 86400000);
        return `${days} ${days === 1 ? 'день' : days < 5 ? 'дня' : 'дней'} назад`;
    } else {
        return lastSeen.toLocaleDateString();
    }
}

// Добавляем CSS стили для системы профилей с музыкой
function addUserProfileStyles() {
    if (document.getElementById('user-profile-styles')) return;

    const styles = `
    <style id="user-profile-styles">
    .profile-status.online { color: #4CAF50; }
    .profile-status.away { color: #FF9800; }
    .profile-status.busy { color: #F44336; }
    .profile-status.offline { color: #9E9E9E; }

    .profile-status i {
        font-size: 10px;
        margin-right: 5px;
    }

    .profile-bio-section {
        animation: fadeIn 0.3s ease;
    }

    .profile-bio-text {
        word-wrap: break-word;
        white-space: pre-wrap;
    }

    .profile-music-section {
        animation: fadeIn 0.4s ease;
    }

    .profile-music-player {
        background: rgba(255,255,255,0.05);
        border-radius: 12px;
        padding: 15px;
        border: 1px solid var(--border-color);
        position: relative;
        overflow: hidden;
    }

    .profile-music-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 12px;
        color: #e74c3c;
    }

    .profile-music-info {
        flex: 1;
        min-width: 0;
    }

    .profile-music-title {
        font-weight: 600;
        font-size: 14px;
        margin-bottom: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .profile-music-artist {
        font-size: 12px;
        opacity: 0.8;
        margin-bottom: 4px;
    }

    .profile-music-controls {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
    }

    .music-controls {
        margin-top: 10px;
    }

    .music-control-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: none;
        background: var(--message-bg);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }

    .music-control-btn:hover {
        transform: scale(1.1);
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }

    .music-control-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
    }

    .music-progress-container {
        flex: 1;
        height: 4px;
        background: rgba(255,255,255,0.2);
        border-radius: 2px;
        cursor: pointer;
        position: relative;
        margin-bottom: 8px;
    }

    .music-progress-bar {
        height: 100%;
        background: linear-gradient(to right, #e74c3c, #ff7675);
        border-radius: 2px;
        width: 0%;
        transition: width 0.1s linear;
    }

    .music-time {
        font-size: 11px;
        opacity: 0.7;
        min-width: 40px;
        text-align: center;
    }

    .no-music {
        text-align: center;
        padding: 20px;
        opacity: 0.7;
    }

    .no-music i {
        font-size: 24px;
        margin-bottom: 8px;
        display: block;
    }

    /* Анимация для активного воспроизведения */
    .music-playing .profile-music-header i {
        animation: pulse 2s infinite;
    }

    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }

    .profile-channels-section {
        animation: slideInUp 0.4s ease;
    }

    .profile-channel-item {
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
    }

    .profile-channel-item::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
        transition: left 0.5s;
    }

    .profile-channel-item:hover::before {
        left: 100%;
    }

    .light-theme .profile-bio-text {
        background: rgba(0, 0, 0, 0.05) !important;
    }

    .light-theme .profile-music-player {
        background: rgba(0, 0, 0, 0.05) !important;
    }

    .light-theme .profile-channel-item {
        background: rgba(0, 0, 0, 0.05) !important;
    }

    .light-theme .profile-channel-item:hover {
        background: rgba(0, 0, 0, 0.08) !important;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }

    /* Адаптивность для мобильных */
    @media (max-width: 480px) {
        .profile-bio-text {
            font-size: 13px !important;
            padding: 8px !important;
        }
        
        .profile-bio-label {
            font-size: 11px !important;
        }
        
        .profile-music-player {
            padding: 12px !important;
        }
        
        .profile-music-title {
            font-size: 13px !important;
        }
        
        .profile-music-artist {
            font-size: 11px !important;
        }
        
        .music-control-btn {
            width: 32px !important;
            height: 32px !important;
        }
        
        .music-time {
            font-size: 10px !important;
        }
        
        .profile-channel-item {
            padding: 8px !important;
        }
        
        .profile-channel-avatar {
            width: 28px !important;
            height: 28px !important;
            font-size: 12px !important;
        }
        
        .profile-channel-name {
            font-size: 12px !important;
        }
        
        .profile-channel-members {
            font-size: 10px !important;
        }
        
        .join-channel-from-profile-btn {
            padding: 4px 8px !important;
            font-size: 10px !important;
        }
    }

    /* Полоса прокрутки для списка каналов */
    .profile-channels-list::-webkit-scrollbar {
        width: 6px;
    }

    .profile-channels-list::-webkit-scrollbar-track {
        background: var(--input-bg);
        border-radius: 3px;
    }

    .profile-channels-list::-webkit-scrollbar-thumb {
        background: var(--border-color);
        border-radius: 3px;
    }

    .profile-channels-list::-webkit-scrollbar-thumb:hover {
        background: var(--message-bg);
    }
    </style>
    `;

    document.head.insertAdjacentHTML('beforeend', styles);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM загружен, инициализируем систему профилей...");
    
    // Добавляем стили
    addUserProfileStyles();
    
    // Ждем полной загрузки страницы
    setTimeout(() => {
        initUserProfilesSystem();
    }, 2000);
});

// Также инициализируем когда пользователь входит в систему
const originalEnterChat = window.enterChat;
window.enterChat = function() {
    if (originalEnterChat) originalEnterChat();
    setTimeout(initUserProfilesSystem, 1000);
};

// Функция показа уведомления (если не существует)
if (typeof showNotification === 'undefined') {
    window.showNotification = function(message) {
        console.log("Уведомление:", message);
        // Создаем простое уведомление
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4facfe;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    };
}

console.log("User profiles system with music and channels loaded");