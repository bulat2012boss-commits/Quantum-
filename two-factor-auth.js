// profile-music.js v0.05 - Система музыкальных профилей с IndexedDB

class ProfileMusicSystem {
    constructor() {
        this.currentUser = null;
        this.userId = null;
        this.currentMusic = null;
        this.audioPlayer = null;
        this.isPlaying = false;
        this.maxFileSize = 10 * 1024 * 1024; // 10MB максимум
        this.previewMusicData = null;
        this.db = null;
        this.dbName = 'QuantumMusicDB';
        this.dbVersion = 1;
        this.init();
    }

    async init() {
        console.log('🎵 Система музыкальных профилей инициализирована');
        await this.initDatabase();
        this.createAudioPlayer();
        await this.loadUserMusic();
    }

    // Инициализация IndexedDB
    initDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => {
                console.error('❌ Ошибка открытия базы данных');
                reject(new Error('Не удалось открыть базу данных'));
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('🎵 База данных открыта');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('music')) {
                    db.createObjectStore('music', { keyPath: 'userId' });
                }
                console.log('🎵 База данных обновлена');
            };
        });
    }

    // Сохранение музыки в IndexedDB
    async saveMusicToDB(userId, musicData) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('База данных не инициализирована'));
                return;
            }

            const transaction = this.db.transaction(['music'], 'readwrite');
            const store = transaction.objectStore('music');
            
            const musicRecord = {
                userId: userId,
                music: musicData,
                savedAt: Date.now()
            };

            const request = store.put(musicRecord);

            request.onsuccess = () => {
                console.log('🎵 Музыка сохранена в базу данных');
                resolve();
            };

            request.onerror = () => {
                console.error('❌ Ошибка сохранения в базу данных');
                reject(new Error('Не удалось сохранить музыку'));
            };
        });
    }

    // Загрузка музыки из IndexedDB
    async loadMusicFromDB(userId) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('База данных не инициализирована'));
                return;
            }

            const transaction = this.db.transaction(['music'], 'readonly');
            const store = transaction.objectStore('music');
            const request = store.get(userId);

            request.onsuccess = () => {
                const result = request.result;
                if (result && result.music) {
                    console.log('🎵 Музыка загружена из базы данных');
                    resolve(result.music);
                } else {
                    resolve(null);
                }
            };

            request.onerror = () => {
                console.error('❌ Ошибка загрузки из базы данных');
                reject(new Error('Не удалось загрузить музыку'));
            };
        });
    }

    // Удаление музыки из IndexedDB
    async deleteMusicFromDB(userId) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('База данных не инициализирована'));
                return;
            }

            const transaction = this.db.transaction(['music'], 'readwrite');
            const store = transaction.objectStore('music');
            const request = store.delete(userId);

            request.onsuccess = () => {
                console.log('🎵 Музыка удалена из базы данных');
                resolve();
            };

            request.onerror = () => {
                console.error('❌ Ошибка удаления из базы данных');
                reject(new Error('Не удалось удалить музыку'));
            };
        });
    }

    // Создание аудиоплеера
    createAudioPlayer() {
        this.audioPlayer = document.createElement('audio');
        this.audioPlayer.id = 'profileMusicPlayer';
        this.audioPlayer.style.display = 'none';
        this.audioPlayer.preload = 'metadata';
        
        this.audioPlayer.addEventListener('ended', () => {
            this.isPlaying = false;
            this.updateMusicControls();
        });

        this.audioPlayer.addEventListener('pause', () => {
            this.isPlaying = false;
            this.updateMusicControls();
        });

        this.audioPlayer.addEventListener('play', () => {
            this.isPlaying = true;
            this.updateMusicControls();
        });

        document.body.appendChild(this.audioPlayer);
    }

    // Загрузка музыки пользователя
    async loadUserMusic() {
        const savedUserId = localStorage.getItem('quantumUserId');
        if (!savedUserId) return;

        try {
            const musicData = await this.loadMusicFromDB(savedUserId);
            if (musicData) {
                this.currentMusic = musicData;
                
                // Создаем Blob URL из ArrayBuffer
                if (musicData.audioData) {
                    const blob = new Blob([musicData.audioData], { type: musicData.type });
                    this.audioPlayer.src = URL.createObjectURL(blob);
                }
                
                this.updateMusicUI();
                console.log('🎵 Музыка профиля загружена:', musicData.name);
            }
        } catch (error) {
            console.error('Ошибка загрузки музыки:', error);
            await this.removeProfileMusic();
        }
    }

    // Сохранение музыки пользователя
    async saveUserMusic(musicData) {
        const userId = localStorage.getItem('quantumUserId');
        if (userId && musicData && musicData.file) {
            try {
                console.log('🎵 Начинаем сохранение музыки...');
                
                // Конвертируем файл в ArrayBuffer
                const audioData = await this.fileToArrayBuffer(musicData.file);
                
                // Создаем объект для сохранения
                const saveData = {
                    name: musicData.name,
                    duration: musicData.duration,
                    size: musicData.size,
                    type: musicData.type,
                    audioData: audioData,
                    uploadedAt: Date.now()
                };

                // Сохраняем в IndexedDB
                await this.saveMusicToDB(userId, saveData);
                
                // Обновляем текущую музыку
                this.currentMusic = saveData;
                
                // Создаем Blob URL для воспроизведения
                const blob = new Blob([saveData.audioData], { type: saveData.type });
                this.audioPlayer.src = URL.createObjectURL(blob);
                
                this.updateMusicUI();
                this.showNotification('Музыка профиля сохранена! 🎵');
                console.log('🎵 Музыка профиля успешно сохранена');
                
                return true;
                
            } catch (error) {
                console.error('❌ Ошибка сохранения музыки:', error);
                this.showNotification('Ошибка сохранения музыки: ' + error.message);
                return false;
            }
        } else {
            this.showNotification('Ошибка: нет данных для сохранения');
            return false;
        }
    }

    // Конвертация файла в ArrayBuffer
    fileToArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            console.log('🎵 Конвертация файла в ArrayBuffer...');
            
            const reader = new FileReader();
            
            reader.onload = () => {
                console.log('🎵 Файл успешно конвертирован в ArrayBuffer');
                resolve(reader.result);
            };
            
            reader.onerror = (error) => {
                console.error('❌ Ошибка чтения файла:', error);
                reject(new Error('Не удалось прочитать файл'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }

    // Удаление музыки профиля
    async removeProfileMusic() {
        const userId = localStorage.getItem('quantumUserId');
        if (userId) {
            try {
                await this.deleteMusicFromDB(userId);
                this.currentMusic = null;
                
                // Очищаем URL и останавливаем воспроизведение
                if (this.audioPlayer.src) {
                    URL.revokeObjectURL(this.audioPlayer.src);
                }
                this.audioPlayer.src = '';
                this.audioPlayer.pause();
                this.isPlaying = false;
                
                this.updateMusicUI();
                this.showNotification('Музыка профиля удалена');
                console.log('🎵 Музыка профиля удалена');
            } catch (error) {
                console.error('❌ Ошибка удаления музыки:', error);
                this.showNotification('Ошибка удаления музыки');
            }
        }
    }

    // Обновление интерфейса музыки
    updateMusicUI() {
        this.updateProfileModal();
        this.updateMusicControls();
    }

    // Обновление модального окна профиля
    updateProfileModal() {
        const musicSection = document.getElementById('profileMusicSection');
        if (!musicSection) {
            console.log('🎵 Секция музыки не найдена в DOM');
            return;
        }

        if (this.currentMusic) {
            musicSection.innerHTML = `
                <div class="profile-music-active">
                    <div class="music-info">
                        <i class="fas fa-music"></i>
                        <div class="music-details">
                            <div class="music-title">${this.currentMusic.name}</div>
                            <div class="music-duration">${this.formatDuration(this.currentMusic.duration)} • ${this.formatFileSize(this.currentMusic.size)}</div>
                        </div>
                    </div>
                    <div class="music-controls">
                        <button class="music-control-btn ${this.isPlaying ? 'playing' : ''}" id="toggleProfileMusic">
                            <i class="fas ${this.isPlaying ? 'fa-pause' : 'fa-play'}"></i>
                        </button>
                        <button class="music-control-btn remove" id="removeProfileMusic">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `;
        } else {
            musicSection.innerHTML = `
                <div class="profile-music-empty">
                    <i class="fas fa-music"></i>
                    <p>Музыка профиля не установлена</p>
                    <button class="music-upload-btn" id="uploadProfileMusic">
                        <i class="fas fa-upload"></i> Загрузить музыку
                    </button>
                </div>
            `;
        }

        this.attachMusicEventListeners();
    }

    // Обновление элементов управления музыкой
    updateMusicControls() {
        const toggleBtn = document.getElementById('toggleProfileMusic');
        if (toggleBtn) {
            const icon = toggleBtn.querySelector('i');
            if (this.isPlaying) {
                toggleBtn.classList.add('playing');
                icon.className = 'fas fa-pause';
            } else {
                toggleBtn.classList.remove('playing');
                icon.className = 'fas fa-play';
            }
        }
    }

    // Прикрепление обработчиков событий
    attachMusicEventListeners() {
        // Кнопка воспроизведения/паузы
        const toggleBtn = document.getElementById('toggleProfileMusic');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.toggleMusic());
        }

        // Кнопка удаления музыки
        const removeBtn = document.getElementById('removeProfileMusic');
        if (removeBtn) {
            removeBtn.addEventListener('click', () => {
                if (confirm('Удалить музыку профиля?')) {
                    this.removeProfileMusic();
                }
            });
        }

        // Кнопка загрузки музыки
        const uploadBtn = document.getElementById('uploadProfileMusic');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => this.showMusicUploadModal());
        }
    }

    // Воспроизведение/пауза музыки
    toggleMusic() {
        if (!this.currentMusic) return;

        if (this.isPlaying) {
            this.audioPlayer.pause();
        } else {
            this.audioPlayer.play().catch(error => {
                console.error('Ошибка воспроизведения:', error);
                this.showNotification('Ошибка воспроизведения музыки');
            });
        }
    }

    // Показ модального окна загрузки музыки
    showMusicUploadModal() {
        let modal = document.getElementById('musicUploadModal');
        if (!modal) {
            this.createMusicUploadModal();
            modal = document.getElementById('musicUploadModal');
        }
        modal.classList.add('active');
    }

    // Создание модального окна загрузки музыки
    createMusicUploadModal() {
        const modalHTML = `
            <div class="modal" id="musicUploadModal">
                <div class="modal-content">
                    <h3 style="margin-bottom: 15px; text-align: center;">
                        <i class="fas fa-music"></i> Загрузка музыки профиля
                    </h3>
                    
                    <div class="music-upload-area" id="musicUploadArea">
                        <div class="upload-placeholder">
                            <i class="fas fa-cloud-upload-alt"></i>
                            <p>Перетащите аудиофайл сюда или нажмите для выбора</p>
                            <span class="upload-hint">MP3, WAV, OGG (макс. 10MB)</span>
                        </div>
                        <input type="file" id="musicFileInput" accept="audio/*" style="display: none;">
                    </div>

                    <div class="upload-progress" id="uploadProgress" style="display: none;">
                        <div class="progress-bar">
                            <div class="progress-fill"></div>
                        </div>
                        <div class="progress-text">Обработка файла...</div>
                    </div>

                    <div class="music-preview" id="musicPreview" style="display: none;">
                        <div class="preview-info">
                            <i class="fas fa-music"></i>
                            <div>
                                <div class="preview-title" id="previewTitle"></div>
                                <div class="preview-duration" id="previewDuration"></div>
                                <div class="preview-size" id="previewSize"></div>
                            </div>
                        </div>
                        <button class="music-control-btn" id="previewPlayBtn">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>

                    <div class="modal-buttons" style="margin-top: 20px;">
                        <button class="modal-btn primary" id="saveMusicBtn" disabled>
                            <i class="fas fa-save"></i> Сохранить музыку
                        </button>
                        <button class="modal-btn secondary" id="closeMusicModal">
                            <i class="fas fa-times"></i> Отмена
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.attachUploadModalEvents();
    }

    // Прикрепление обработчиков событий модального окна загрузки
    attachUploadModalEvents() {
        const uploadArea = document.getElementById('musicUploadArea');
        const fileInput = document.getElementById('musicFileInput');
        const saveBtn = document.getElementById('saveMusicBtn');
        const closeBtn = document.getElementById('closeMusicModal');

        if (!uploadArea || !fileInput || !saveBtn || !closeBtn) {
            console.error('❌ Не найдены элементы модального окна загрузки');
            return;
        }

        // Обработка drag & drop
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleMusicFile(files[0]);
            }
        });

        // Обработка выбора файла
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleMusicFile(e.target.files[0]);
            }
        });

        // Кнопка сохранения
        saveBtn.addEventListener('click', async () => {
            console.log('🎵 Нажата кнопка сохранения, данные:', this.previewMusicData);
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Сохранение...';
            
            const success = await this.saveProfileMusic();
            
            if (success) {
                this.closeMusicModal();
            } else {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Сохранить музыку';
            }
        });

        // Кнопка закрытия
        closeBtn.addEventListener('click', () => {
            this.closeMusicModal();
        });

        // Кнопка предпросмотра
        const previewPlayBtn = document.getElementById('previewPlayBtn');
        if (previewPlayBtn) {
            previewPlayBtn.addEventListener('click', () => {
                this.previewMusic();
            });
        }
    }

    // Обработка музыкального файла
    async handleMusicFile(file) {
        console.log('🎵 Обработка файла:', file.name, file.type, file.size);

        // Проверка типа файла
        if (!file.type.startsWith('audio/')) {
            this.showNotification('Пожалуйста, выберите аудиофайл');
            return;
        }

        // Проверка размера файла
        if (file.size > this.maxFileSize) {
            this.showNotification(`Файл слишком большой (максимум ${this.formatFileSize(this.maxFileSize)})`);
            return;
        }

        this.showUploadProgress();

        try {
            // Получение длительности аудио
            const duration = await this.getAudioDuration(file);
            
            const musicData = {
                name: file.name.replace(/\.[^/.]+$/, ""),
                file: file,
                duration: duration,
                size: file.size,
                type: file.type
            };

            this.hideUploadProgress();
            this.showMusicPreview(musicData);
            
        } catch (error) {
            console.error('❌ Ошибка обработки файла:', error);
            this.hideUploadProgress();
            this.showNotification('Ошибка обработки аудиофайла: ' + error.message);
        }
    }

    // Получение длительности аудио
    getAudioDuration(file) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();
            const tempUrl = URL.createObjectURL(file);
            
            audio.src = tempUrl;
            
            const timeout = setTimeout(() => {
                reject(new Error('Таймаут загрузки аудио'));
            }, 10000);
            
            audio.addEventListener('loadedmetadata', () => {
                clearTimeout(timeout);
                resolve(audio.duration);
                URL.revokeObjectURL(tempUrl);
            });
            
            audio.addEventListener('error', (e) => {
                clearTimeout(timeout);
                reject(new Error('Не удалось загрузить аудио'));
                URL.revokeObjectURL(tempUrl);
            });
        });
    }

    // Показ прогресса загрузки
    showUploadProgress() {
        const uploadArea = document.getElementById('musicUploadArea');
        const progress = document.getElementById('uploadProgress');
        
        if (uploadArea && progress) {
            uploadArea.style.display = 'none';
            progress.style.display = 'block';
        }
    }

    // Скрытие прогресса загрузки
    hideUploadProgress() {
        const uploadArea = document.getElementById('musicUploadArea');
        const progress = document.getElementById('uploadProgress');
        
        if (uploadArea && progress) {
            uploadArea.style.display = 'block';
            progress.style.display = 'none';
        }
    }

    // Показ предпросмотра музыки
    showMusicPreview(musicData) {
        const uploadArea = document.getElementById('musicUploadArea');
        const preview = document.getElementById('musicPreview');
        const saveBtn = document.getElementById('saveMusicBtn');

        if (uploadArea && preview && saveBtn) {
            uploadArea.style.display = 'none';
            preview.style.display = 'flex';

            document.getElementById('previewTitle').textContent = musicData.name;
            document.getElementById('previewDuration').textContent = this.formatDuration(musicData.duration);
            document.getElementById('previewSize').textContent = this.formatFileSize(musicData.size);

            // Сохраняем данные для сохранения
            this.previewMusicData = musicData;
            saveBtn.disabled = false;
            
            console.log('🎵 Предпросмотр показан, данные сохранены:', this.previewMusicData);
        }
    }

    // Предпросмотр музыки
    previewMusic() {
        if (!this.previewMusicData) return;

        const tempUrl = URL.createObjectURL(this.previewMusicData.file);
        const previewAudio = new Audio(tempUrl);
        
        previewAudio.play().catch(error => {
            console.error('Ошибка предпросмотра:', error);
            this.showNotification('Ошибка воспроизведения');
        });

        previewAudio.addEventListener('ended', () => {
            URL.revokeObjectURL(tempUrl);
        });
    }

    // Сохранение музыки профиля
    async saveProfileMusic() {
        console.log('🎵 Сохранение музыки, данные:', this.previewMusicData);
        
        if (!this.previewMusicData) {
            console.error('❌ Нет данных для сохранения');
            this.showNotification('Ошибка: нет данных для сохранения');
            return false;
        }

        try {
            const success = await this.saveUserMusic(this.previewMusicData);
            this.previewMusicData = null;
            return success;
        } catch (error) {
            console.error('❌ Ошибка сохранения:', error);
            this.showNotification('Ошибка сохранения музыки: ' + error.message);
            return false;
        }
    }

    // Закрытие модального окна музыки
    closeMusicModal() {
        const modal = document.getElementById('musicUploadModal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        }

        // Очищаем временные данные
        this.previewMusicData = null;
        
        // Сбрасываем input file
        const fileInput = document.getElementById('musicFileInput');
        if (fileInput) {
            fileInput.value = '';
        }
    }

    // Форматирование длительности
    formatDuration(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Форматирование размера файла
    formatFileSize(bytes) {
        if (!bytes || isNaN(bytes)) return '0 B';
        if (bytes < 1024) return bytes + ' B';
        else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        else return (bytes / 1048576).toFixed(1) + ' MB';
    }

    // Показ уведомления
    showNotification(message) {
        if (typeof showNotification === 'function') {
            showNotification(message);
        } else {
            console.log('🔔 ' + message);
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #4facfe;
                color: white;
                padding: 12px 18px;
                border-radius: 8px;
                z-index: 10000;
                font-size: 14px;
                font-weight: 500;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                max-width: 300px;
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 4000);
        }
    }
}

// Инициализация системы при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎵 DOM загружен, инициализируем систему музыки...');
    window.profileMusicSystem = new ProfileMusicSystem();
});

// Добавление секции музыки в модальное окно профиля
function enhanceProfileModalWithMusic() {
    const profileInfo = document.querySelector('.profile-info');
    if (profileInfo && !document.getElementById('profileMusicSection')) {
        const musicSectionHTML = `
            <div class="profile-info-item" style="border-top: 1px solid var(--border-color); padding-top: 15px;">
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                    <span class="profile-info-label">
                        <i class="fas fa-music"></i> Музыка профиля
                    </span>
                    <div id="profileMusicSection" style="flex: 1; margin-left: 15px;">
                        <!-- Динамически заполняется системой музыки -->
                    </div>
                </div>
            </div>
        `;
        profileInfo.insertAdjacentHTML('beforeend', musicSectionHTML);
        
        if (window.profileMusicSystem) {
            setTimeout(() => {
                window.profileMusicSystem.updateMusicUI();
            }, 100);
        }
    }
}

// Перехват открытия модального окна профиля для добавления музыки
const originalShowProfile = window.showProfile;
window.showProfile = function() {
    if (originalShowProfile) originalShowProfile();
    setTimeout(enhanceProfileModalWithMusic, 100);
};

console.log('🎵 Profile Music System v0.05 с IndexedDB загружен');