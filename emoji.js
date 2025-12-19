// Quantum Messenger - Совместные плейлисты (простая версия)
console.log('Загрузка системы совместных плейлистов...');

// Ждем полной загрузки страницы
window.addEventListener('load', function() {
    console.log('Страница загружена, запускаем систему плейлистов...');
    
    // Ждем немного, чтобы все элементы загрузились
    setTimeout(initPlaylistSystem, 1500);
});

function initPlaylistSystem() {
    console.log('Инициализация системы плейлистов...');
    
    // Проверяем, определен ли userId
    if (!window.userId) {
        console.log('userId не определен, ждем...');
        setTimeout(initPlaylistSystem, 1000);
        return;
    }
    
    console.log('userId найден:', window.userId);
    
    // Добавляем пункт в меню чата
    addPlaylistMenuItem();
    
    // Следим за открытием/закрытием чата
    setupChatListeners();
}

function addPlaylistMenuItem() {
    console.log('Добавление пункта в меню чата...');
    
    const chatMenuContent = document.getElementById('chatMenuContent');
    if (!chatMenuContent) {
        console.log('chatMenuContent не найден, повторная попытка через 1 секунду...');
        setTimeout(addPlaylistMenuItem, 1000);
        return;
    }
    
    // Проверяем, не добавлен ли уже пункт
    if (document.getElementById('playlistMenuItem')) {
        console.log('Пункт уже добавлен');
        return;
    }
    
    // Создаем пункт меню
    const menuItem = document.createElement('div');
    menuItem.id = 'playlistMenuItem';
    menuItem.className = 'chat-menu-item';
    menuItem.innerHTML = '<i class="fas fa-music"></i> Совместный плейлист';
    menuItem.style.cursor = 'pointer';
    
    // Добавляем обработчик
    menuItem.addEventListener('click', function() {
        console.log('Клик по "Совместный плейлист"');
        showPlaylistModal();
    });
    
    // Вставляем в меню (после "Информация о чате")
    const chatInfoBtn = document.getElementById('chatInfoBtn');
    if (chatInfoBtn) {
        chatMenuContent.insertBefore(menuItem, chatInfoBtn.nextSibling);
    } else {
        // Если не нашли, добавляем в конец
        chatMenuContent.appendChild(menuItem);
    }
    
    console.log('Пункт меню добавлен успешно!');
}

function setupChatListeners() {
    // Следим за открытием чата через кнопку "Назад к чатам"
    const backBtn = document.getElementById('backToChatsBtn');
    if (backBtn) {
        // Сохраняем оригинальный обработчик
        const originalOnClick = backBtn.onclick;
        
        backBtn.onclick = function(e) {
            // Вызываем оригинальный обработчик
            if (originalOnClick) originalOnClick(e);
            
            // Скрываем модальное окно плейлиста, если открыто
            const modal = document.getElementById('playlistModal');
            if (modal) {
                modal.remove();
            }
        };
    }
    
    // Также следим за закрытием меню при клике вне его
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('playlistModal');
        if (modal && !modal.contains(e.target) && !document.getElementById('playlistMenuItem').contains(e.target)) {
            modal.remove();
        }
    });
}

function showPlaylistModal() {
    console.log('Показать модальное окно плейлиста');
    
    // Закрываем меню чата
    const chatMenu = document.getElementById('chatMenuContent');
    if (chatMenu) {
        chatMenu.classList.remove('active');
    }
    
    // Получаем информацию о собеседнике
    const chatUserName = document.getElementById('chatUserName')?.textContent || 'собеседником';
    const currentChatId = window.currentChatId || 'default_chat';
    
    console.log('Текущий чат ID:', currentChatId);
    console.log('Собеседник:', chatUserName);
    
    // Проверяем, есть ли уже плейлист
    const existingPlaylist = localStorage.getItem(`playlist_${currentChatId}`);
    const hasPlaylist = existingPlaylist !== null;
    
    // Создаем модальное окно
    const modal = document.createElement('div');
    modal.id = 'playlistModal';
    modal.className = 'modal active';
    modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 2000;';
    
    modal.innerHTML = `
        <div class="modal-content" style="background: var(--primary-bg); padding: 20px; border-radius: 12px; width: 90%; max-width: 500px; max-height: 80vh; overflow-y: auto; box-shadow: 0 10px 30px rgba(0,0,0,0.3); border: 1px solid var(--border-color);">
            <h3 style="margin-bottom: 15px; display: flex; align-items: center; gap: 10px; color: #4facfe;">
                <i class="fas fa-music"></i> Совместный плейлист с ${chatUserName}
            </h3>
            
            ${hasPlaylist ? `
                <!-- Если плейлист уже существует -->
                <div id="existingPlaylistView">
                    ${renderPlaylistInfo(existingPlaylist)}
                </div>
            ` : `
                <!-- Если плейлиста нет -->
                <div id="createPlaylistView" style="text-align: center; padding: 20px 0;">
                    <div style="font-size: 48px; margin-bottom: 15px; color: #4facfe;">
                        <i class="fas fa-music"></i>
                    </div>
                    <p style="margin-bottom: 20px; opacity: 0.8;">Создайте совместный плейлист с ${chatUserName}</p>
                    
                    <div style="margin-bottom: 20px;">
                        <input type="text" id="playlistNameInput" placeholder="Название плейлиста" 
                               style="width: 100%; padding: 12px; margin-bottom: 15px; border-radius: 8px; background: var(--input-bg); color: var(--input-color); border: 1px solid var(--border-color); font-size: 16px;">
                    </div>
                    
                    <div style="display: flex; gap: 10px;">
                        <button id="createPlaylistBtn" style="flex: 1; padding: 12px; background: linear-gradient(to right, #4facfe, #00f2fe); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
                            <i class="fas fa-plus"></i> Создать
                        </button>
                        <button id="cancelPlaylistBtn" style="flex: 1; padding: 12px; background: rgba(255,255,255,0.1); color: var(--text-color); border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
                            <i class="fas fa-times"></i> Отмена
                        </button>
                    </div>
                </div>
            `}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Добавляем обработчики событий
    if (hasPlaylist) {
        initExistingPlaylistEvents(currentChatId, existingPlaylist);
    } else {
        initCreatePlaylistEvents(currentChatId, chatUserName);
    }
    
    // Обработчик закрытия по клику на фон
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function renderPlaylistInfo(playlistDataStr) {
    try {
        const playlist = JSON.parse(playlistDataStr);
        const songCount = playlist.songs ? playlist.songs.length : 0;
        
        return `
            <div style="margin-bottom: 20px;">
                <div style="background: rgba(79,172,254,0.1); padding: 15px; border-radius: 10px; margin-bottom: 15px; border-left: 4px solid #4facfe;">
                    <div style="font-weight: bold; font-size: 20px; margin-bottom: 5px;">${playlist.name}</div>
                    <div style="font-size: 14px; opacity: 0.8;">
                        ${songCount} ${getSongWord(songCount)} • Создан ${new Date(playlist.createdAt).toLocaleDateString()}
                    </div>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h4 style="margin-bottom: 10px; color: #4facfe;">
                        <i class="fas fa-list-music"></i> Песни в плейлисте
                    </h4>
                    
                    ${songCount > 0 ? renderSongsList(playlist.songs) : `
                        <div style="text-align: center; padding: 30px 20px; background: rgba(255,255,255,0.05); border-radius: 8px; border: 2px dashed var(--border-color);">
                            <i class="fas fa-music" style="font-size: 32px; margin-bottom: 10px; color: var(--border-color); display: block;"></i>
                            <p style="opacity: 0.7;">Пока нет песен в плейлисте</p>
                            <button id="addFirstSongBtn" style="margin-top: 15px; padding: 10px 20px; background: rgba(79,172,254,0.2); color: #4facfe; border: none; border-radius: 6px; cursor: pointer;">
                                <i class="fas fa-plus"></i> Добавить первую песню
                            </button>
                        </div>
                    `}
                </div>
                
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button id="addSongBtn" style="flex: 1; padding: 12px; background: rgba(79,172,254,0.2); color: #4facfe; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        <i class="fas fa-plus"></i> Добавить песню
                    </button>
                    <button id="deletePlaylistBtn" style="flex: 1; padding: 12px; background: rgba(255,107,107,0.2); color: #ff6b6b; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        <i class="fas fa-trash"></i> Удалить плейлист
                    </button>
                </div>
            </div>
        `;
    } catch (e) {
        console.error('Ошибка парсинга плейлиста:', e);
        return '<p style="color: #ff6b6b;">Ошибка загрузки плейлиста</p>';
    }
}

function renderSongsList(songs) {
    return `
        <div id="songsContainer" style="max-height: 250px; overflow-y: auto; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 8px;">
            ${songs.map((song, index) => `
                <div class="song-item" data-index="${index}" style="padding: 12px; margin-bottom: 8px; background: rgba(255,255,255,0.05); border-radius: 8px; border: 1px solid var(--border-color); display: flex; align-items: center; gap: 12px; transition: all 0.3s ease;">
                    <div style="flex-shrink: 0; width: 40px; height: 40px; background: linear-gradient(to right, #4facfe, #00f2fe); border-radius: 6px; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">
                        <i class="fas fa-music"></i>
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: bold; font-size: 14px;">${song.title}</div>
                        <div style="font-size: 12px; opacity: 0.7;">${song.artist}</div>
                        <div style="font-size: 10px; opacity: 0.5; margin-top: 2px;">
                            Добавлено: ${new Date(song.addedAt).toLocaleDateString()}
                        </div>
                    </div>
                    <div style="display: flex; gap: 5px;">
                        ${song.url ? `
                            <button class="play-song-btn" data-url="${song.url}" style="padding: 6px 10px; background: rgba(0,255,0,0.1); color: #00b894; border: none; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-play"></i>
                            </button>
                        ` : ''}
                        <button class="remove-song-btn" data-index="${index}" style="padding: 6px 10px; background: rgba(255,107,107,0.1); color: #ff6b6b; border: none; border-radius: 4px; cursor: pointer;">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function initCreatePlaylistEvents(chatId, friendName) {
    // Кнопка создания плейлиста
    const createBtn = document.getElementById('createPlaylistBtn');
    if (createBtn) {
        createBtn.addEventListener('click', function() {
            const nameInput = document.getElementById('playlistNameInput');
            const name = nameInput?.value.trim();
            
            if (!name) {
                alert('Введите название плейлиста');
                return;
            }
            
            createNewPlaylist(chatId, name, friendName);
        });
    }
    
    // Кнопка отмены
    const cancelBtn = document.getElementById('cancelPlaylistBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            document.getElementById('playlistModal').remove();
        });
    }
}

function initExistingPlaylistEvents(chatId, playlistDataStr) {
    // Кнопка добавления песни
    const addSongBtn = document.getElementById('addSongBtn');
    if (addSongBtn) {
        addSongBtn.addEventListener('click', function() {
            addSongToPlaylist(chatId);
        });
    }
    
    // Кнопка "Добавить первую песню"
    const addFirstBtn = document.getElementById('addFirstSongBtn');
    if (addFirstBtn) {
        addFirstBtn.addEventListener('click', function() {
            addSongToPlaylist(chatId);
        });
    }
    
    // Кнопка удаления плейлиста
    const deleteBtn = document.getElementById('deletePlaylistBtn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', function() {
            if (confirm('Вы уверены, что хотите удалить этот плейлист?')) {
                localStorage.removeItem(`playlist_${chatId}`);
                alert('Плейлист удален');
                document.getElementById('playlistModal').remove();
                showPlaylistModal(); // Показываем снова для создания нового
            }
        });
    }
    
    // Обработчики для песен (делегирование)
    const songsContainer = document.getElementById('songsContainer');
    if (songsContainer) {
        songsContainer.addEventListener('click', function(e) {
            // Воспроизведение песни
            if (e.target.closest('.play-song-btn')) {
                const url = e.target.closest('.play-song-btn').dataset.url;
                if (url) {
                    window.open(url, '_blank');
                } else {
                    alert('У этой песни нет ссылки для воспроизведения');
                }
            }
            
            // Удаление песни
            if (e.target.closest('.remove-song-btn')) {
                const index = parseInt(e.target.closest('.remove-song-btn').dataset.index);
                removeSongFromPlaylist(chatId, index);
            }
        });
    }
}

function createNewPlaylist(chatId, name, friendName) {
    const playlistData = {
        id: `playlist_${Date.now()}`,
        chatId: chatId,
        name: name,
        createdBy: window.userId,
        createdAt: Date.now(),
        songs: []
    };
    
    // Сохраняем в localStorage
    localStorage.setItem(`playlist_${chatId}`, JSON.stringify(playlistData));
    
    // Закрываем модальное окно и открываем заново для отображения созданного плейлиста
    document.getElementById('playlistModal').remove();
    
    // Показываем уведомление
    if (typeof showNotification === 'function') {
        showNotification(`Плейлист "${name}" создан!`);
    } else {
        alert(`Плейлист "${name}" создан!`);
    }
    
    // Открываем модальное окно с созданным плейлистом
    setTimeout(showPlaylistModal, 100);
}

function addSongToPlaylist(chatId) {
    // Простая форма для добавления песни
    const title = prompt('Введите название песни:');
    if (!title) return;
    
    const artist = prompt('Введите исполнителя (необязательно):') || 'Неизвестный исполнитель';
    const url = prompt('Введите ссылку на песню (YouTube, Spotify и т.д.):');
    
    const newSong = {
        id: `song_${Date.now()}`,
        title: title,
        artist: artist,
        url: url || '',
        addedBy: window.userId,
        addedAt: Date.now()
    };
    
    // Загружаем текущий плейлист
    const playlistDataStr = localStorage.getItem(`playlist_${chatId}`);
    if (!playlistDataStr) {
        alert('Ошибка: плейлист не найден');
        return;
    }
    
    try {
        const playlist = JSON.parse(playlistDataStr);
        playlist.songs = playlist.songs || [];
        playlist.songs.push(newSong);
        
        // Сохраняем обновленный плейлист
        localStorage.setItem(`playlist_${chatId}`, JSON.stringify(playlist));
        
        // Обновляем модальное окно
        document.getElementById('playlistModal').remove();
        setTimeout(showPlaylistModal, 100);
        
        // Уведомление
        if (typeof showNotification === 'function') {
            showNotification(`Песня "${title}" добавлена в плейлист!`);
        }
    } catch (e) {
        console.error('Ошибка при добавлении песни:', e);
        alert('Ошибка при добавлении песни');
    }
}

function removeSongFromPlaylist(chatId, index) {
    if (!confirm('Удалить эту песню из плейлиста?')) return;
    
    const playlistDataStr = localStorage.getItem(`playlist_${chatId}`);
    if (!playlistDataStr) return;
    
    try {
        const playlist = JSON.parse(playlistDataStr);
        if (playlist.songs && playlist.songs[index]) {
            playlist.songs.splice(index, 1);
            localStorage.setItem(`playlist_${chatId}`, JSON.stringify(playlist));
            
            // Обновляем модальное окно
            document.getElementById('playlistModal').remove();
            setTimeout(showPlaylistModal, 100);
        }
    } catch (e) {
        console.error('Ошибка при удалении песни:', e);
        alert('Ошибка при удалении песни');
    }
}

function getSongWord(count) {
    if (count % 10 === 1 && count % 100 !== 11) return 'песня';
    if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 10 || count % 100 >= 20)) return 'песни';
    return 'песен';
}

// Добавляем стили для улучшения внешнего вида
function addPlaylistStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .song-item:hover {
            background: rgba(255,255,255,0.08) !important;
            border-color: #4facfe !important;
            transform: translateX(5px);
        }
        
        .play-song-btn:hover {
            background: rgba(0,255,0,0.2) !important;
            transform: scale(1.1);
        }
        
        .remove-song-btn:hover {
            background: rgba(255,107,107,0.2) !important;
            transform: scale(1.1);
        }
        
        #addSongBtn:hover, #addFirstSongBtn:hover, #createPlaylistBtn:hover {
            opacity: 0.9;
            transform: translateY(-2px);
        }
        
        #playlistModal .modal-content {
            animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
}

// Добавляем стили при загрузке
addPlaylistStyles();

console.log('Система совместных плейлистов загружена и готова к работе!');