// bookmarks.js - Система закладок для Quantum Messenger v3.5

// Переменные состояния закладок
let userBookmarks = [];
let bookmarksListener = null;
let bookmarksTab = null;
let bookmarksContainer = null;

// Инициализация системы закладок
function initBookmarksSystem() {
    console.log("Инициализация системы закладок...");
    
    // Ждем полной загрузки DOM
    if (!document.querySelector('.tabs')) {
        console.log("DOM еще не готов, повторная попытка через 500мс...");
        setTimeout(initBookmarksSystem, 500);
        return;
    }
    
    // Создаем вкладку для закладок
    createBookmarksTab();
    
    // Загружаем закладки пользователя
    loadUserBookmarks();
    
    console.log("✅ Система закладок инициализирована");
}

// Создание вкладки закладок
function createBookmarksTab() {
    // Находим контейнер вкладок
    const tabsContainer = document.querySelector('.tabs');
    const tabContentsContainer = document.querySelector('.main-container .chat-wrapper');
    
    if (!tabsContainer || !tabContentsContainer) {
        console.error("❌ Не найден контейнер вкладок");
        setTimeout(createBookmarksTab, 100);
        return;
    }
    
    // Проверяем, не создана ли уже вкладка
    if (document.querySelector('.tab[data-tab="bookmarks"]')) {
        console.log("✅ Вкладка закладок уже существует");
        bookmarksTab = document.querySelector('.tab[data-tab="bookmarks"]');
        bookmarksContainer = document.getElementById('tab-bookmarks');
        return;
    }
    
    // Создаем вкладку "Закладки"
    bookmarksTab = document.createElement('div');
    bookmarksTab.className = 'tab';
    bookmarksTab.setAttribute('data-tab', 'bookmarks');
    bookmarksTab.innerHTML = '<i class="fas fa-bookmark"></i> Закладки';
    
    // Добавляем вкладку в контейнер
    tabsContainer.appendChild(bookmarksTab);
    
    // Создаем контент для вкладки закладок
    bookmarksContainer = document.createElement('div');
    bookmarksContainer.className = 'tab-content';
    bookmarksContainer.id = 'tab-bookmarks';
    
    bookmarksContainer.innerHTML = `
        <div class="bookmarks-header" style="padding: 15px; border-bottom: 1px solid var(--border-color);">
            <h3 style="margin: 0; display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-bookmark" style="color: #f39c12;"></i>
                Мои сохраненные посты
            </h3>
            <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.7;">Здесь хранятся все посты, которые вы сохранили</p>
        </div>
        <div class="bookmarks-list" id="bookmarksList" style="flex: 1; overflow-y: auto; padding: 10px;">
            <div class="empty-chat">
                <i class="fas fa-bookmark" style="font-size: 48px; color: #f39c12; margin-bottom: 15px;"></i>
                <p>У вас пока нет сохраненных постов</p>
                <p style="font-size: 14px; margin-top: 10px; opacity: 0.7;">Нажимайте на значок закладки в постах, чтобы сохранять их здесь</p>
            </div>
        </div>
        <div class="bookmarks-footer" style="padding: 10px 15px; border-top: 1px solid var(--border-color); text-align: center;">
            <span style="font-size: 12px; opacity: 0.7;">Сохраненные посты доступны только вам</span>
        </div>
    `;
    
    // Добавляем контент в контейнер
    tabContentsContainer.appendChild(bookmarksContainer);
    
    // Настраиваем обработчики событий
    setupBookmarksEventListeners();
    
    console.log("✅ Вкладка закладок создана успешно");
}

// Настройка обработчиков событий для закладок
function setupBookmarksEventListeners() {
    // Обработчик переключения на вкладку закладок
    if (bookmarksTab) {
        bookmarksTab.addEventListener('click', function() {
            switchToBookmarksTab();
        });
    }
    
    // Глобальный обработчик переключения вкладок
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('tab')) {
            const tabType = e.target.getAttribute('data-tab');
            
            // Скрываем вкладку закладок при переключении на другие вкладки
            if (tabType !== 'bookmarks' && bookmarksContainer) {
                bookmarksContainer.classList.remove('active');
                bookmarksTab.classList.remove('active');
            }
        }
    });
}

// Переключение на вкладку закладок
function switchToBookmarksTab() {
    // Убираем активный класс у всех вкладок и контента
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    // Добавляем активный класс к выбранной вкладке и контенту
    if (bookmarksTab) bookmarksTab.classList.add('active');
    if (bookmarksContainer) bookmarksContainer.classList.add('active');
    
    // Загружаем закладки
    loadUserBookmarks();
    
    console.log("✅ Переключено на вкладку закладок");
}

// Загрузка закладок пользователя
function loadUserBookmarks() {
    if (!userId) {
        console.log("⚠️ User ID не установлен");
        const bookmarksList = document.getElementById('bookmarksList');
        if (bookmarksList) {
            bookmarksList.innerHTML = `
                <div class="empty-chat">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Требуется авторизация</p>
                    <p style="font-size: 14px; margin-top: 10px;">Войдите в систему для доступа к закладкам</p>
                </div>
            `;
        }
        return;
    }
    
    const bookmarksList = document.getElementById('bookmarksList');
    if (!bookmarksList) return;
    
    bookmarksList.innerHTML = `
        <div class="empty-chat">
            <div class="loading-dots">
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
            </div>
            <p>Загрузка закладок...</p>
        </div>
    `;
    
    // Удаляем предыдущий слушатель, если он есть
    if (bookmarksListener) {
        database.ref('userBookmarks/' + userId).off('value', bookmarksListener);
    }
    
    // Слушаем изменения в закладках пользователя
    bookmarksListener = database.ref('userBookmarks/' + userId).on('value', (snapshot) => {
        if (!bookmarksList) return;
        
        bookmarksList.innerHTML = '';
        userBookmarks = [];
        
        if (!snapshot.exists()) {
            bookmarksList.innerHTML = `
                <div class="empty-chat">
                    <i class="fas fa-bookmark"></i>
                    <p>У вас пока нет сохраненных постов</p>
                    <p style="font-size: 14px; margin-top: 10px;">Нажимайте на значок закладки в постах, чтобы сохранять их здесь</p>
                </div>
            `;
            return;
        }
        
        const bookmarks = snapshot.val();
        let hasBookmarks = false;
        
        // Собираем все закладки
        Object.keys(bookmarks).forEach(bookmarkId => {
            const bookmark = bookmarks[bookmarkId];
            hasBookmarks = true;
            userBookmarks.push({
                id: bookmarkId,
                ...bookmark
            });
        });
        
        // Сортируем закладки по времени сохранения (новые сверху)
        userBookmarks.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
        
        // Отображаем закладки
        userBookmarks.forEach(bookmarkData => {
            addBookmarkToList(bookmarkData);
        });
        
        if (!hasBookmarks) {
            bookmarksList.innerHTML = `
                <div class="empty-chat">
                    <i class="fas fa-bookmark"></i>
                    <p>У вас пока нет сохраненных постов</p>
                    <p style="font-size: 14px; margin-top: 10px;">Нажимайте на значок закладки в постах, чтобы сохранять их здесь</p>
                </div>
            `;
        }
    }, (error) => {
        console.error("❌ Ошибка загрузки закладок:", error);
        bookmarksList.innerHTML = `
            <div class="empty-chat">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Ошибка загрузки закладок</p>
                <p style="font-size: 14px; margin-top: 10px;">Попробуйте обновить страницу</p>
            </div>
        `;
    });
}

// Добавление закладки в список
function addBookmarkToList(bookmarkData) {
    const bookmarkItem = document.createElement('div');
    bookmarkItem.classList.add('chat-item');
    bookmarkItem.dataset.bookmarkId = bookmarkData.id;
    bookmarkItem.style.cssText = `
        cursor: pointer;
        transition: all 0.3s ease;
        border-radius: 10px;
        margin-bottom: 10px;
        border: 1px solid var(--border-color);
        background: var(--hover-color);
    `;
    
    const savedTime = bookmarkData.savedAt ? new Date(bookmarkData.savedAt) : new Date();
    const timeString = formatBookmarkTime(savedTime);
    
    // Обрезаем длинный текст для превью
    const contentPreview = bookmarkData.content && bookmarkData.content.length > 150 
        ? bookmarkData.content.substring(0, 147) + '...' 
        : bookmarkData.content || 'Нет содержания';
    
    bookmarkItem.innerHTML = `
        <div style="padding: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px;">
                <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
                    <div class="bookmark-avatar" style="background: #f39c12; width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-bookmark" style="color: white;"></i>
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: bold; margin-bottom: 5px; display: flex; align-items: center; gap: 8px;">
                            <span>${bookmarkData.authorName || 'Неизвестный автор'}</span>
                            ${bookmarkData.authorRole === 'admin' ? '<span style="color: #ff6b6b; font-size: 12px;">👑</span>' : ''}
                        </div>
                        <div style="font-size: 12px; opacity: 0.7;">
                            Из канала: ${bookmarkData.channelName || 'Неизвестно'}
                        </div>
                    </div>
                </div>
                <button class="remove-bookmark-btn" data-bookmark-id="${bookmarkData.id}" style="background: none; border: none; color: #e74c3c; cursor: pointer; padding: 5px; border-radius: 5px; transition: background 0.2s ease;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            
            <div class="bookmark-content" style="background: var(--primary-bg); padding: 12px; border-radius: 8px; margin-bottom: 10px; border-left: 3px solid #f39c12;">
                <div style="white-space: pre-wrap; line-height: 1.4; font-size: 14px;">${contentPreview}</div>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; opacity: 0.7;">
                <span>Сохранено: ${timeString}</span>
                <span>Оригинал: ${bookmarkData.originalTimestamp ? new Date(bookmarkData.originalTimestamp).toLocaleDateString() : 'Неизвестно'}</span>
            </div>
        </div>
    `;
    
    const bookmarksList = document.getElementById('bookmarksList');
    if (bookmarksList) {
        bookmarksList.appendChild(bookmarkItem);
    }
    
    // Анимация при наведении
    bookmarkItem.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    });
    
    bookmarkItem.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = 'none';
    });
    
    // Обработчик клика для просмотра полного поста
    bookmarkItem.addEventListener('click', (e) => {
        // Не открываем пост если кликнули на кнопку удаления
        if (!e.target.closest('.remove-bookmark-btn')) {
            showBookmarkDetails(bookmarkData);
        }
    });
    
    // Обработчик удаления закладки
    const removeBtn = bookmarkItem.querySelector('.remove-bookmark-btn');
    if (removeBtn) {
        removeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const bookmarkId = this.getAttribute('data-bookmark-id');
            removeBookmark(bookmarkId);
        });
        
        // Анимация кнопки удаления
        removeBtn.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(231, 76, 60, 0.1)';
        });
        removeBtn.addEventListener('mouseleave', function() {
            this.style.background = 'none';
        });
    }
}

// Показ деталей закладки
function showBookmarkDetails(bookmarkData) {
    closeActiveModal();
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.zIndex = '1000';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; max-height: 80vh; overflow-y: auto; animation: scaleIn 0.3s ease;">
            <div style="padding: 20px; border-bottom: 1px solid var(--border-color);">
                <h3 style="margin: 0 0 10px 0; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-bookmark" style="color: #f39c12;"></i>
                    Сохраненный пост
                </h3>
                <div style="display: flex; align-items: center; gap: 10px; font-size: 14px; opacity: 0.8;">
                    <span>Из канала: <strong>${bookmarkData.channelName || 'Неизвестно'}</strong></span>
                </div>
            </div>
            
            <div style="padding: 20px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid var(--border-color);">
                    <div class="user-avatar" style="background: ${generateUserColor(bookmarkData.authorName)}; width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white;">
                        ${bookmarkData.authorName ? bookmarkData.authorName.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div>
                        <div style="font-weight: bold; display: flex; align-items: center; gap: 5px;">
                            ${bookmarkData.authorName || 'Неизвестный автор'}
                            ${bookmarkData.authorRole === 'admin' ? '<span style="color: #ff6b6b; font-size: 12px;">👑</span>' : ''}
                        </div>
                        <div style="font-size: 12px; opacity: 0.7;">
                            Опубликовано: ${bookmarkData.originalTimestamp ? new Date(bookmarkData.originalTimestamp).toLocaleString() : 'Неизвестно'}
                        </div>
                    </div>
                </div>
                
                <div class="post-content-full" style="background: var(--hover-color); padding: 15px; border-radius: 10px; margin-bottom: 15px; border-left: 4px solid #f39c12;">
                    <div style="white-space: pre-wrap; line-height: 1.5; font-size: 15px;">${bookmarkData.content || 'Нет содержания'}</div>
                </div>
                
                <div style="font-size: 12px; opacity: 0.7; text-align: center;">
                    Сохранено: ${bookmarkData.savedAt ? new Date(bookmarkData.savedAt).toLocaleString() : 'Неизвестно'}
                </div>
            </div>
            
            <div class="modal-buttons" style="padding: 15px 20px; border-top: 1px solid var(--border-color); display: flex; gap: 10px;">
                <button class="modal-btn secondary" id="closeBookmarkDetailsBtn" style="flex: 1; transition: all 0.3s ease;">Закрыть</button>
                <button class="modal-btn danger" id="removeThisBookmarkBtn" style="transition: all 0.3s ease;">
                    <i class="fas fa-trash"></i> Удалить
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    activeModal = modal;
    
    // Обработчики для модального окна
    document.getElementById('closeBookmarkDetailsBtn').addEventListener('click', () => {
        closeActiveModal();
    });
    
    document.getElementById('removeThisBookmarkBtn').addEventListener('click', () => {
        removeBookmark(bookmarkData.id);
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

// Удаление закладки
function removeBookmark(bookmarkId) {
    if (confirm("Удалить эту закладку?")) {
        database.ref('userBookmarks/' + userId + '/' + bookmarkId).remove()
            .then(() => {
                showNotification("✅ Закладка удалена");
            })
            .catch((error) => {
                console.error("❌ Ошибка удаления закладки:", error);
                showNotification("❌ Ошибка удаления закладки");
            });
    }
}

// Добавление кнопки закладки в посты
function addBookmarkButtonToPost(postElement, postData) {
    // Проверяем, не добавлена ли уже кнопка
    if (postElement.querySelector('.bookmark-post-btn')) {
        return;
    }
    
    const actionsContainer = postElement.querySelector('.post-reactions');
    if (!actionsContainer) return;
    
    // Проверяем, есть ли уже этот пост в закладках
    const isBookmarked = userBookmarks.some(bookmark => bookmark.postId === postData.id);
    
    const bookmarkBtn = document.createElement('button');
    bookmarkBtn.className = 'bookmark-post-btn';
    bookmarkBtn.setAttribute('data-post-id', postData.id);
    bookmarkBtn.style.cssText = `
        background: none;
        border: 1px dashed var(--border-color);
        padding: 4px 8px;
        border-radius: 12px;
        cursor: pointer;
        font-size: 12px;
        color: ${isBookmarked ? '#f39c12' : 'var(--text-color)'};
        border-color: ${isBookmarked ? '#f39c12' : 'var(--border-color)'};
        background: ${isBookmarked ? 'rgba(243, 156, 18, 0.1)' : 'none'};
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 4px;
    `;
    
    bookmarkBtn.innerHTML = `
        <i class="fas fa-bookmark"></i>
        ${isBookmarked ? 'Сохранено' : 'Сохранить'}
    `;
    
    // Вставляем кнопку перед кнопкой добавления реакции
    const addReactionBtn = actionsContainer.querySelector('.add-reaction-btn');
    if (addReactionBtn) {
        actionsContainer.insertBefore(bookmarkBtn, addReactionBtn);
    } else {
        actionsContainer.appendChild(bookmarkBtn);
    }
    
    // Анимация при наведении
    bookmarkBtn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-1px)';
        this.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        if (!isBookmarked) {
            this.style.background = 'rgba(243, 156, 18, 0.1)';
            this.style.borderColor = '#f39c12';
            this.style.color = '#f39c12';
        }
    });
    
    bookmarkBtn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = 'none';
        if (!isBookmarked) {
            this.style.background = 'none';
            this.style.borderColor = 'var(--border-color)';
            this.style.color = 'var(--text-color)';
        }
    });
    
    // Обработчик клика
    bookmarkBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleBookmark(postData);
    });
}

// Переключение состояния закладки
function toggleBookmark(postData) {
    if (!userId) {
        showNotification("⚠️ Войдите в систему для сохранения постов");
        return;
    }
    
    const bookmarkId = 'bookmark_' + postData.id + '_' + userId + '_' + Date.now();
    
    // Проверяем, есть ли уже закладка для этого поста
    const existingBookmark = userBookmarks.find(bookmark => bookmark.postId === postData.id);
    
    if (existingBookmark) {
        // Удаляем закладку
        database.ref('userBookmarks/' + userId + '/' + existingBookmark.id).remove()
            .then(() => {
                showNotification("📌 Пост удален из закладок");
                updateBookmarkButton(postData.id, false);
                // Обновляем список закладок
                loadUserBookmarks();
            })
            .catch((error) => {
                console.error("❌ Ошибка удаления закладки:", error);
                showNotification("❌ Ошибка удаления закладки");
            });
    } else {
        // Получаем название канала
        let channelName = 'Неизвестный канал';
        if (postData.channelId) {
            const channel = userChannels.find(ch => ch.id === postData.channelId);
            if (channel) {
                channelName = channel.name;
            }
        }
        
        // Добавляем закладку
        const bookmarkData = {
            postId: postData.id,
            content: postData.content,
            authorId: postData.authorId,
            authorName: postData.authorName,
            authorRole: postData.authorRole,
            channelId: postData.channelId,
            channelName: channelName,
            originalTimestamp: postData.timestamp,
            savedAt: Date.now()
        };
        
        database.ref('userBookmarks/' + userId + '/' + bookmarkId).set(bookmarkData)
            .then(() => {
                showNotification("✅ Пост сохранен в закладки!");
                updateBookmarkButton(postData.id, true);
                // Обновляем список закладок
                loadUserBookmarks();
            })
            .catch((error) => {
                console.error("❌ Ошибка сохранения закладки:", error);
                showNotification("❌ Ошибка сохранения закладки");
            });
    }
}

// Обновление кнопки закладки
function updateBookmarkButton(postId, isBookmarked) {
    const bookmarkBtn = document.querySelector(`.bookmark-post-btn[data-post-id="${postId}"]`);
    if (bookmarkBtn) {
        bookmarkBtn.innerHTML = `
            <i class="fas fa-bookmark"></i>
            ${isBookmarked ? 'Сохранено' : 'Сохранить'}
        `;
        bookmarkBtn.style.color = isBookmarked ? '#f39c12' : 'var(--text-color)';
        bookmarkBtn.style.borderColor = isBookmarked ? '#f39c12' : 'var(--border-color)';
        bookmarkBtn.style.background = isBookmarked ? 'rgba(243, 156, 18, 0.1)' : 'none';
        
        // Анимация при сохранении
        if (isBookmarked) {
            bookmarkBtn.style.animation = 'bookmarkPulse 0.5s ease';
            setTimeout(() => {
                bookmarkBtn.style.animation = '';
            }, 500);
        }
    }
}

// Модификация функции addPostToChat для добавления кнопки закладки
function setupBookmarksInPosts() {
    // Перехватываем создание постов и добавляем кнопки закладок
    const originalAddPostToChat = window.addPostToChat;
    
    if (originalAddPostToChat) {
        window.addPostToChat = function(post, container) {
            // Вызываем оригинальную функцию
            const result = originalAddPostToChat(post, container);
            
            // Находим созданный элемент поста
            let postElement;
            setTimeout(() => {
                postElement = container.querySelector('.post-message:last-child');
                if (postElement && !postElement.querySelector('.bookmark-post-btn')) {
                    // Добавляем data-attribute для идентификации
                    postElement.setAttribute('data-post-id', post.id);
                    
                    // Добавляем кнопку закладки
                    addBookmarkButtonToPost(postElement, post);
                }
            }, 100);
            
            return result;
        };
    }
    
    // Также обрабатываем существующие посты при загрузке
    setTimeout(() => {
        const existingPosts = document.querySelectorAll('.post-message');
        existingPosts.forEach(postElement => {
            const postId = postElement.getAttribute('data-post-id');
            if (postId && !postElement.querySelector('.bookmark-post-btn')) {
                // Находим данные поста
                const postContent = postElement.querySelector('.post-content');
                const senderElement = postElement.querySelector('.sender');
                
                if (postContent && senderElement) {
                    const authorText = senderElement.textContent.replace('опубликовал(а) пост', '').trim();
                    const postData = {
                        id: postId,
                        content: postContent.textContent,
                        authorName: authorText,
                        authorRole: senderElement.innerHTML.includes('👑') ? 'admin' : 'member',
                        channelId: currentChannel,
                        timestamp: Date.now()
                    };
                    
                    addBookmarkButtonToPost(postElement, postData);
                }
            }
        });
    }, 2000);
}

// Форматирование времени для закладок
function formatBookmarkTime(date) {
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) {
        return 'только что';
    } else if (diff < 3600000) {
        return Math.floor(diff / 60000) + ' мин назад';
    } else if (diff < 86400000) {
        return Math.floor(diff / 3600000) + ' ч назад';
    } else if (diff < 604800000) {
        return Math.floor(diff / 86400000) + ' дн назад';
    } else {
        return date.toLocaleDateString();
    }
}

// Генерация цвета для пользователя (вспомогательная функция)
function generateUserColor(name = '') {
    const colors = ['#4facfe', '#00f2fe', '#a0d2eb', '#7fdbda', '#6a9bd8', '#9b59b6', '#e74c3c', '#2ecc71', '#f39c12', '#1abc9c'];
    
    if (name) {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    }
    
    return colors[Math.floor(Math.random() * colors.length)];
}

// Показ уведомления
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--header-bg);
        color: var(--text-color);
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: var(--shadow);
        z-index: 10000;
        max-width: 300px;
        border-left: 4px solid ${type === 'error' ? '#e74c3c' : type === 'success' ? '#2ecc71' : '#3498db'};
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${type === 'error' ? 'fa-exclamation-triangle' : type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Закрытие активного модального окна
function closeActiveModal() {
    if (activeModal) {
        activeModal.classList.remove('active');
        setTimeout(() => {
            if (activeModal && activeModal.parentNode) {
                activeModal.parentNode.removeChild(activeModal);
            }
            activeModal = null;
        }, 300);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log("📚 Система закладок загружается...");
    
    // Добавляем стили для закладок
    addBookmarksStyles();
    
    // Ждем инициализации Firebase и пользователя
    const initInterval = setInterval(() => {
        if (typeof database !== 'undefined' && userId) {
            clearInterval(initInterval);
            setTimeout(() => {
                initBookmarksSystem();
                setupBookmarksInPosts();
            }, 1500);
        }
    }, 500);
    
    // Резервная инициализация через 5 секунд
    setTimeout(() => {
        if (!bookmarksTab) {
            console.log("🔄 Резервная инициализация системы закладок...");
            initBookmarksSystem();
            setupBookmarksInPosts();
        }
    }, 5000);
});

// Добавляем CSS стили для закладок
function addBookmarksStyles() {
    if (document.getElementById('bookmarksStyles')) return;
    
    const style = document.createElement('style');
    style.id = 'bookmarksStyles';
    style.textContent = `
        /* Стили для закладок */
        .bookmark-post-btn {
            background: none;
            border: 1px dashed var(--border-color);
            padding: 4px 8px;
            border-radius: 12px;
            cursor: pointer;
            font-size: 12px;
            color: var(--text-color);
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            gap: 4px;
        }
        
        .bookmark-post-btn:hover {
            background: rgba(243, 156, 18, 0.1);
            border-color: #f39c12;
            color: #f39c12;
        }
        
        .bookmark-post-btn.saved {
            color: #f39c12;
            border-color: #f39c12;
            background: rgba(243, 156, 18, 0.1);
        }
        
        /* Анимации для закладок */
        @keyframes bookmarkPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        /* Адаптивность для мобильных устройств */
        @media (max-width: 768px) {
            .bookmarks-header {
                padding: 10px 15px !important;
            }
            
            .bookmarks-list {
                padding: 5px !important;
            }
            
            .chat-item {
                margin-bottom: 8px !important;
            }
            
            .bookmark-content {
                padding: 10px !important;
                font-size: 13px !important;
            }
            
            .modal-content {
                width: 95% !important;
                margin: 10px !important;
            }
            
            .bookmark-post-btn {
                font-size: 11px !important;
                padding: 3px 6px !important;
            }
        }
        
        /* Улучшенные стили для списка закладок */
        .bookmarks-list .chat-item {
            transition: all 0.3s ease !important;
        }
        
        .bookmarks-list .chat-item:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
        }
        
        /* Стили для пустого состояния */
        .empty-chat i.fa-bookmark {
            color: #f39c12 !important;
        }
        
        /* Улучшенные стили для модального окна закладок */
        .modal-content .post-content-full {
            background: var(--hover-color) !important;
            border-left: 4px solid #f39c12 !important;
        }
        
        /* Исправление проблемы с вкладками */
        .tab-content {
            display: none;
        }
        
        .tab-content.active {
            display: flex;
            flex-direction: column;
        }
        
        /* Стили для активной вкладки */
        .tab.active {
            background: var(--hover-color);
            border-bottom: 2px solid var(--primary-color, #4facfe);
        }
    `;
    
    document.head.appendChild(style);
}

// Экспортируем функции для глобального доступа
window.BookmarksSystem = {
    init: initBookmarksSystem,
    toggleBookmark: toggleBookmark,
    showBookmarks: switchToBookmarksTab,
    version: '1.0'
};

console.log("✅ Bookmarks System v1.0 loaded successfully!");