// channel-comments-enhanced.js - Улучшенная система комментариев с настройками

// Обновляем функцию создания поста - добавляем настройку комментариев
function enhancePostCreationWithComments() {
    // Сохраняем оригинальную функцию создания поста
    const originalCreatePost = window.createPost;
    
    // Переопределяем функцию создания поста
    window.createPost = function(channelId) {
        const postInput = document.getElementById('postContentInput');
        const content = postInput.value.trim();
        const allowComments = document.getElementById('allowCommentsToggle') ? 
                            document.getElementById('allowCommentsToggle').checked : true;
        
        if (!content) {
            showNotification("Введите содержание поста");
            postInput.focus();
            return;
        }
        
        if (content.length > 1000) {
            showNotification("Пост не должен превышать 1000 символов");
            return;
        }
        
        const postId = database.ref('channelPosts').push().key;
        const timestamp = Date.now();
        
        const postData = {
            id: postId,
            content: content,
            authorId: userId,
            authorName: currentUser,
            authorRole: userRoleInCurrentChannel,
            channelId: channelId,
            timestamp: timestamp,
            reactions: {},
            type: 'post',
            allowComments: allowComments // ДОБАВЛЯЕМ НАСТРОЙКУ КОММЕНТАРИЕВ
        };
        
        // Блокируем кнопку
        const createBtn = document.getElementById('confirmCreatePostBtn');
        createBtn.disabled = true;
        createBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Публикация...';
        
        database.ref('channelPosts/' + postId).set(postData)
            .then(() => {
                showNotification("✅ Пост опубликован!");
                closeActiveModal();
                
                // Обновляем информацию о канале
                database.ref('channels/' + channelId).update({
                    lastMessage: "📝 Новый пост: " + (content.length > 50 ? content.substring(0, 47) + '...' : content),
                    lastMessageTime: timestamp
                });
            })
            .catch((error) => {
                console.error("❌ Ошибка создания поста:", error);
                showNotification("❌ Ошибка публикации поста");
                
                // Разблокируем кнопку
                createBtn.disabled = false;
                createBtn.innerHTML = '<i class="fas fa-edit"></i> Опубликовать пост';
            });
    };
}

// Добавляем настройку комментариев в модальное окно создания поста
function addCommentsSettingToPostModal() {
    // Перехватываем открытие модального окна создания поста
    const originalShowCreatePostModal = window.showCreatePostModal;
    
    window.showCreatePostModal = function(channelId) {
        originalShowCreatePostModal.call(this, channelId);
        
        // Даем время для создания DOM элементов модального окна
        setTimeout(() => {
            addCommentsToggleToModal();
        }, 100);
    };
}

// Добавляем переключатель комментариев в модальное окно
function addCommentsToggleToModal() {
    const modal = document.querySelector('.modal.active');
    if (!modal) return;
    
    // Ищем контейнер с настройками или создаем его
    let optionsContainer = modal.querySelector('.post-options');
    if (!optionsContainer) {
        // Создаем контейнер настроек
        const textarea = modal.querySelector('textarea');
        if (!textarea) return;
        
        optionsContainer = document.createElement('div');
        optionsContainer.className = 'post-options';
        optionsContainer.style.cssText = `
            margin: 15px 0;
            padding: 15px;
            background: var(--hover-color);
            border-radius: 10px;
        `;
        
        textarea.parentNode.insertBefore(optionsContainer, textarea.nextSibling);
    }
    
    // Добавляем настройку комментариев
    const commentsOption = document.createElement('label');
    commentsOption.className = 'post-option';
    commentsOption.style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        cursor: pointer;
        transition: background 0.2s ease;
        border-radius: 5px;
    `;
    
    commentsOption.innerHTML = `
        <input type="checkbox" id="allowCommentsToggle" checked style="width: 16px; height: 16px;">
        <i class="fas fa-comments" style="color: #4facfe;"></i>
        <span>Разрешить комментарии к посту</span>
    `;
    
    // Добавляем анимацию при наведении
    commentsOption.addEventListener('mouseenter', function() {
        this.style.background = 'var(--primary-bg)';
    });
    
    commentsOption.addEventListener('mouseleave', function() {
        this.style.background = '';
    });
    
    optionsContainer.appendChild(commentsOption);
}

// Обновляем функцию добавления кнопки комментариев к посту (ИСПРАВЛЕНО ДУБЛИРОВАНИЕ)
function addCommentButtonToPost(postElement, postData) {
    const postActions = postElement.querySelector('.post-reactions');
    if (!postActions) return;
    
    // УДАЛЯЕМ СУЩЕСТВУЮЩИЕ КНОПКИ КОММЕНТАРИЕВ ПЕРЕД ДОБАВЛЕНИЕМ НОВОЙ
    const existingCommentButtons = postActions.querySelectorAll('.comment-btn, .comment-btn-disabled');
    existingCommentButtons.forEach(btn => btn.remove());
    
    // ПРОВЕРЯЕМ РАЗРЕШЕНЫ ЛИ КОММЕНТАРИИ
    if (postData.allowComments === false) {
        // Если комментарии запрещены, показываем заблокированную иконку
        const disabledCommentButton = document.createElement('span');
        disabledCommentButton.className = 'comment-btn-disabled';
        disabledCommentButton.innerHTML = '<i class="fas fa-comment-slash"></i>';
        disabledCommentButton.style.cssText = `
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 12px;
            color: var(--text-color);
            opacity: 0.4;
            cursor: not-allowed;
            display: flex;
            align-items: center;
            gap: 4px;
        `;
        
        disabledCommentButton.title = "Комментарии к этому посту запрещены";
        postActions.appendChild(disabledCommentButton);
        return;
    }
    
    // Если комментарии разрешены - создаем обычную кнопку
    const commentButton = document.createElement('button');
    commentButton.className = 'comment-btn';
    commentButton.innerHTML = '<i class="fas fa-comment"></i>';
    commentButton.setAttribute('data-post-id', postData.id);
    commentButton.style.cssText = `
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
    `;
    
    // Загружаем количество комментариев
    loadCommentsCount(postData.id).then(count => {
        if (count > 0) {
            commentButton.innerHTML = `<i class="fas fa-comment"></i> ${count}`;
        }
    });
    
    // Анимация при наведении
    commentButton.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-1px)';
        this.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        this.style.borderColor = '#4facfe';
    });
    
    commentButton.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = 'none';
        this.style.borderColor = 'var(--border-color)';
    });
    
    // Обработчик клика
    commentButton.addEventListener('click', function() {
        const postId = this.getAttribute('data-post-id');
        showCommentsModal(postId, postData);
    });
    
    postActions.appendChild(commentButton);
}

// Обновляем функцию показа модального окна комментариев
function showCommentsModal(postId, postData) {
    // ПРОВЕРЯЕМ РАЗРЕШЕНЫ ЛИ КОММЕНТАРИИ
    if (postData.allowComments === false) {
        showNotification("❌ Комментарии к этому посту запрещены автором", "error");
        return;
    }
    
    closeActiveModal();
    currentPostForComments = postData;
    
    commentsModal = document.createElement('div');
    commentsModal.className = 'modal active';
    commentsModal.style.zIndex = '1002';
    commentsModal.innerHTML = `
        <div class="modal-content" style="max-width: 600px; max-height: 80vh; display: flex; flex-direction: column; animation: scaleIn 0.3s ease;">
            <div style="padding: 20px; border-bottom: 1px solid var(--border-color); flex-shrink: 0;">
                <h3 style="margin: 0; display: flex; align-items: center; justify-content: space-between;">
                    <span style="display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-comments" style="color: #4facfe;"></i>
                        Комментарии к посту
                    </span>
                    <button id="closeCommentsBtn" style="background: none; border: none; color: var(--text-color); cursor: pointer; padding: 5px; border-radius: 5px; transition: background 0.2s ease;">
                        <i class="fas fa-times"></i>
                    </button>
                </h3>
            </div>
            
            <!-- Оригинальный пост -->
            <div class="original-post-preview" style="padding: 15px; border-bottom: 1px solid var(--border-color); background: var(--hover-color); flex-shrink: 0;">
                <div style="display: flex; align-items: flex-start; gap: 10px;">
                    <div class="user-avatar" style="width: 32px; height: 32px; border-radius: 8px; background: #9b59b6; display: flex; align-items: center; justify-content: center; font-size: 12px; color: white;">
                        <i class="fas fa-edit"></i>
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: bold; font-size: 14px; margin-bottom: 5px;">
                            ${postData.authorName}
                            ${postData.authorRole === 'admin' ? '<span style="color: #ff6b6b; font-size: 10px; margin-left: 5px;">👑</span>' : ''}
                        </div>
                        <div style="font-size: 13px; line-height: 1.3; opacity: 0.9;">${postData.content}</div>
                        <div style="font-size: 11px; opacity: 0.6; margin-top: 5px;">
                            ${new Date(postData.timestamp).toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Список комментариев -->
            <div class="comments-list" id="commentsList" style="flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column; gap: 10px;">
                <div class="empty-comments" style="text-align: center; padding: 40px 20px; opacity: 0.7;">
                    <i class="fas fa-comments" style="font-size: 48px; margin-bottom: 15px; display: block; color: #4facfe;"></i>
                    <p>Пока нет комментариев</p>
                    <p style="font-size: 14px; margin-top: 10px;">Будьте первым, кто оставит комментарий!</p>
                </div>
            </div>
            
            <!-- Поле ввода комментария -->
            <div class="comment-input-area" style="padding: 15px; border-top: 1px solid var(--border-color); background: var(--header-bg); flex-shrink: 0;">
                <div style="display: flex; gap: 10px; align-items: flex-end;">
                    <div style="flex: 1; position: relative;">
                        <textarea id="commentInput" placeholder="Напишите комментарий..." style="width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 20px; background: var(--input-bg); color: var(--input-color); font-size: 14px; resize: none; height: 40px; min-height: 40px; max-height: 120px; transition: border-color 0.3s ease; font-family: inherit;"></textarea>
                        <div style="position: absolute; right: 10px; bottom: 10px; font-size: 11px; opacity: 0.6;">
                            <span id="commentCharCount">0</span>/500
                        </div>
                    </div>
                    <button id="sendCommentBtn" disabled style="background: linear-gradient(to right, #4facfe, #00f2fe); color: white; border: none; border-radius: 50%; width: 44px; height: 44px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease;">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(commentsModal);
    
    // Инициализация обработчиков для модального окна комментариев
    initCommentsModalHandlers(postId);
    
    // Загрузка комментариев
    loadComments(postId);
}

// Загрузка количества комментариев
function loadCommentsCount(postId) {
    return new Promise((resolve) => {
        database.ref('channelComments').orderByChild('postId').equalTo(postId).once('value')
            .then((snapshot) => {
                const count = snapshot.exists() ? Object.keys(snapshot.val()).length : 0;
                resolve(count);
            })
            .catch(() => {
                resolve(0);
            });
    });
}

// Инициализация обработчиков модального окна комментариев
function initCommentsModalHandlers(postId) {
    const closeBtn = document.getElementById('closeCommentsBtn');
    const commentInput = document.getElementById('commentInput');
    const sendBtn = document.getElementById('sendCommentBtn');
    const charCount = document.getElementById('commentCharCount');
    
    // Анимация для кнопки закрытия
    closeBtn.addEventListener('mouseenter', function() {
        this.style.background = 'var(--hover-color)';
    });
    closeBtn.addEventListener('mouseleave', function() {
        this.style.background = 'none';
    });
    
    closeBtn.addEventListener('click', closeCommentsModal);
    
    // Обработчик ввода комментария
    commentInput.addEventListener('input', function() {
        const text = this.value.trim();
        sendBtn.disabled = text.length === 0 || text.length > 500;
        
        // Обновление счетчика символов
        charCount.textContent = text.length;
        if (text.length > 450) {
            charCount.style.color = '#e74c3c';
        } else if (text.length > 400) {
            charCount.style.color = '#f39c12';
        } else {
            charCount.style.color = '';
        }
        
        // Автоматическое изменение высоты текстового поля
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });
    
    commentInput.addEventListener('focus', function() {
        this.style.borderColor = '#4facfe';
    });
    
    commentInput.addEventListener('blur', function() {
        this.style.borderColor = 'var(--border-color)';
    });
    
    // Отправка по Enter (Ctrl+Enter для новой строки)
    commentInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
            e.preventDefault();
            if (!sendBtn.disabled) {
                sendComment(postId);
            }
        }
    });
    
    // Обработчик отправки комментария
    sendBtn.addEventListener('click', function() {
        if (!this.disabled) {
            sendComment(postId);
        }
    });
    
    // Анимация кнопки отправки
    sendBtn.addEventListener('mouseenter', function() {
        if (!this.disabled) {
            this.style.transform = 'scale(1.1)';
        }
    });
    
    sendBtn.addEventListener('mouseleave', function() {
        if (!this.disabled) {
            this.style.transform = 'scale(1)';
        }
    });
    
    // Закрытие по клику вне модального окна
    commentsModal.addEventListener('click', function(e) {
        if (e.target === commentsModal) {
            closeCommentsModal();
        }
    });
    
    // Закрытие по ESC
    const closeOnEsc = (e) => {
        if (e.key === 'Escape') {
            closeCommentsModal();
        }
    };
    document.addEventListener('keydown', closeOnEsc);
    
    // Фокус на поле ввода
    setTimeout(() => {
        commentInput.focus();
    }, 100);
}

// Загрузка комментариев
function loadComments(postId) {
    const commentsList = document.getElementById('commentsList');
    
    // Удаляем предыдущий слушатель
    if (commentsListener) {
        database.ref('channelComments').off('value', commentsListener);
    }
    
    // Слушаем комментарии в реальном времени
    commentsListener = database.ref('channelComments').orderByChild('postId').equalTo(postId).on('value', (snapshot) => {
        commentsList.innerHTML = '';
        
        if (!snapshot.exists()) {
            commentsList.innerHTML = `
                <div class="empty-comments" style="text-align: center; padding: 40px 20px; opacity: 0.7;">
                    <i class="fas fa-comments" style="font-size: 48px; margin-bottom: 15px; display: block; color: #4facfe;"></i>
                    <p>Пока нет комментариев</p>
                    <p style="font-size: 14px; margin-top: 10px;">Будьте первым, кто оставит комментарий!</p>
                </div>
            `;
            return;
        }
        
        const comments = snapshot.val();
        const commentsArray = [];
        
        // Преобразуем в массив и сортируем по времени
        Object.keys(comments).forEach(commentId => {
            commentsArray.push(comments[commentId]);
        });
        
        commentsArray.sort((a, b) => a.timestamp - b.timestamp);
        
        // Отображаем комментарии
        commentsArray.forEach(comment => {
            addCommentToModal(comment, commentsList);
        });
        
        // Прокручиваем вниз
        setTimeout(() => {
            commentsList.scrollTop = commentsList.scrollHeight;
        }, 100);
    });
}

// Добавление комментария в модальное окно
function addCommentToModal(comment, container) {
    const commentElement = document.createElement('div');
    commentElement.className = 'comment-item';
    commentElement.style.cssText = `
        padding: 12px;
        border: 1px solid var(--border-color);
        border-radius: 10px;
        background: var(--hover-color);
        animation: fadeIn 0.3s ease;
    `;
    
    const date = new Date(comment.timestamp);
    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateString = date.toLocaleDateString();
    
    const roleBadge = comment.authorRole === 'admin' ? 
        '<span style="color: #ff6b6b; font-size: 10px; background: rgba(255, 107, 107, 0.1); padding: 2px 6px; border-radius: 8px; margin-left: 5px;">👑 Админ</span>' : '';
    
    commentElement.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 10px;">
            <div class="user-avatar" style="width: 32px; height: 32px; border-radius: 8px; background: ${generateUserColor(comment.authorName)}; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 12px; flex-shrink: 0;">
                ${comment.authorName ? comment.authorName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div style="flex: 1;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 5px;">
                    <div style="font-weight: bold; font-size: 13px;">${comment.authorName}</div>
                    ${roleBadge}
                    <div style="font-size: 11px; opacity: 0.6; margin-left: auto;">
                        ${timeString} • ${dateString}
                    </div>
                </div>
                <div style="font-size: 14px; line-height: 1.4; word-wrap: break-word; white-space: pre-wrap;">${comment.text}</div>
                
                <!-- Действия с комментарием -->
                <div style="display: flex; gap: 15px; margin-top: 8px;">
                    <button class="reply-comment-btn" data-comment-id="${comment.id}" style="background: none; border: none; color: var(--text-color); cursor: pointer; font-size: 12px; opacity: 0.7; transition: opacity 0.2s ease; display: flex; align-items: center; gap: 4px;">
                        <i class="fas fa-reply"></i> Ответить
                    </button>
                    ${comment.authorId === userId ? `
                    <button class="delete-comment-btn" data-comment-id="${comment.id}" style="background: none; border: none; color: #e74c3c; cursor: pointer; font-size: 12px; opacity: 0.7; transition: opacity 0.2s ease; display: flex; align-items: center; gap: 4px;">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
    
    container.appendChild(commentElement);
    
    // Обработчики для кнопок комментария
    const replyBtn = commentElement.querySelector('.reply-comment-btn');
    const deleteBtn = commentElement.querySelector('.delete-comment-btn');
    
    if (replyBtn) {
        replyBtn.addEventListener('mouseenter', function() {
            this.style.opacity = '1';
        });
        replyBtn.addEventListener('mouseleave', function() {
            this.style.opacity = '0.7';
        });
        replyBtn.addEventListener('click', function() {
            const commentId = this.getAttribute('data-comment-id');
            replyToComment(commentId, comment.authorName);
        });
    }
    
    if (deleteBtn) {
        deleteBtn.addEventListener('mouseenter', function() {
            this.style.opacity = '1';
        });
        deleteBtn.addEventListener('mouseleave', function() {
            this.style.opacity = '0.7';
        });
        deleteBtn.addEventListener('click', function() {
            const commentId = this.getAttribute('data-comment-id');
            deleteComment(commentId);
        });
    }
}

// Ответ на комментарий
function replyToComment(commentId, authorName) {
    const commentInput = document.getElementById('commentInput');
    commentInput.value = `@${authorName} `;
    commentInput.focus();
    
    // Обновляем состояние кнопки отправки
    const sendBtn = document.getElementById('sendCommentBtn');
    sendBtn.disabled = false;
    
    // Запускаем событие input для обновления счетчика
    const event = new Event('input');
    commentInput.dispatchEvent(event);
}

// Удаление комментария
function deleteComment(commentId) {
    if (confirm("Вы уверены, что хотите удалить этот комментарий?")) {
        database.ref('channelComments/' + commentId).remove()
            .then(() => {
                showNotification("✅ Комментарий удален");
            })
            .catch((error) => {
                console.error("❌ Ошибка удаления комментария:", error);
                showNotification("❌ Ошибка удаления комментария");
            });
    }
}

// Отправка комментария
function sendComment(postId) {
    const commentInput = document.getElementById('commentInput');
    const text = commentInput.value.trim();
    
    if (!text || text.length > 500) {
        return;
    }
    
    const commentId = database.ref('channelComments').push().key;
    const timestamp = Date.now();
    
    const commentData = {
        id: commentId,
        text: text,
        authorId: userId,
        authorName: currentUser,
        authorRole: userRoleInCurrentChannel,
        postId: postId,
        channelId: currentChannel,
        timestamp: timestamp,
        parentId: null
    };
    
    // Блокируем кнопку отправки
    const sendBtn = document.getElementById('sendCommentBtn');
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    
    database.ref('channelComments/' + commentId).set(commentData)
        .then(() => {
            // Очищаем поле ввода
            commentInput.value = '';
            commentInput.style.height = '40px';
            
            // Обновляем UI
            sendBtn.disabled = true;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
            
            // Обновляем счетчик символов
            document.getElementById('commentCharCount').textContent = '0';
            
            // Показываем уведомление
            showNotification("💬 Комментарий добавлен");
            
            // Обновляем количество комментариев в основном интерфейсе
            updateCommentsCountInUI(postId);
        })
        .catch((error) => {
            console.error("❌ Ошибка отправки комментария:", error);
            showNotification("❌ Ошибка отправки комментария");
            
            // Разблокируем кнопку
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
        });
}

// Обновление счетчика комментариев в UI
function updateCommentsCountInUI(postId) {
    // Обновляем кнопку комментариев в основном интерфейсе
    const commentButton = document.querySelector(`.comment-btn[data-post-id="${postId}"]`);
    if (commentButton) {
        loadCommentsCount(postId).then(count => {
            if (count > 0) {
                commentButton.innerHTML = `<i class="fas fa-comment"></i> ${count}`;
            } else {
                commentButton.innerHTML = `<i class="fas fa-comment"></i>`;
            }
        });
    }
}

// Закрытие модального окна комментариев
function closeCommentsModal() {
    if (commentsModal) {
        commentsModal.classList.remove('active');
        setTimeout(() => {
            if (commentsModal && commentsModal.parentNode) {
                commentsModal.parentNode.removeChild(commentsModal);
            }
            commentsModal = null;
            currentPostForComments = null;
        }, 300);
    }
    
    // Удаляем слушатель комментариев
    if (commentsListener) {
        database.ref('channelComments').off('value', commentsListener);
        commentsListener = null;
    }
    
    // Удаляем обработчик ESC
    document.removeEventListener('keydown', closeCommentsModal);
}

// Добавляем стили для заблокированных комментариев
function addEnhancedCommentsStyles() {
    if (document.getElementById('enhancedCommentsStyles')) return;
    
    const style = document.createElement('style');
    style.id = 'enhancedCommentsStyles';
    style.textContent = `
        /* Стили для улучшенной системы комментариев */
        .comment-btn-disabled {
            cursor: not-allowed !important;
            opacity: 0.4 !important;
        }
        
        .post-option {
            transition: all 0.2s ease;
        }
        
        .post-option:hover {
            background: var(--primary-bg);
        }
        
        /* Индикатор запрещенных комментариев в посте */
        .comments-disabled-indicator {
            color: #e74c3c;
            font-size: 10px;
            margin-left: 5px;
        }
        
        /* Адаптивность для настроек */
        @media (max-width: 768px) {
            .post-options {
                margin: 10px 0 !important;
                padding: 10px !important;
            }
        }
    `;
    
    document.head.appendChild(style);
}

// Функция для изменения настроек комментариев существующего поста
function togglePostComments(postId, allowComments) {
    database.ref('channelPosts/' + postId).update({
        allowComments: allowComments
    })
    .then(() => {
        showNotification(allowComments ? "✅ Комментарии разрешены" : "❌ Комментарии запрещены");
        
        // Обновляем UI
        const commentButton = document.querySelector(`.comment-btn[data-post-id="${postId}"]`);
        if (commentButton) {
            if (!allowComments) {
                // Заменяем кнопку на заблокированную
                const disabledSpan = document.createElement('span');
                disabledSpan.className = 'comment-btn-disabled';
                disabledSpan.innerHTML = '<i class="fas fa-comment-slash"></i>';
                disabledSpan.style.cssText = commentButton.style.cssText;
                disabledSpan.style.cursor = 'not-allowed';
                disabledSpan.style.opacity = '0.4';
                disabledSpan.title = "Комментарии к этому посту запрещены";
                
                commentButton.parentNode.replaceChild(disabledSpan, commentButton);
            }
        }
    })
    .catch((error) => {
        console.error("❌ Ошибка изменения настроек комментариев:", error);
        showNotification("❌ Ошибка изменения настроек");
    });
}

// Инициализация улучшенной системы комментариев
function initEnhancedCommentsSystem() {
    console.log("💬 Инициализация улучшенной системы комментариев...");
    
    // Добавляем стили
    addEnhancedCommentsStyles();
    
    // Добавляем настройку комментариев в модальное окно создания поста
    addCommentsSettingToPostModal();
    
    // Улучшаем функцию создания поста
    enhancePostCreationWithComments();
    
    console.log("✅ Улучшенная система комментариев инициализирована");
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log("💬 Enhanced Channel Comments System loading...");
    
    // Ждем инициализации системы каналов
    const initInterval = setInterval(() => {
        if (typeof addPostToChat !== 'undefined') {
            clearInterval(initInterval);
            
            // Переопределяем функцию addPostToChat для добавления кнопки комментариев
            const originalAddPostToChat = addPostToChat;
            window.addPostToChat = function(post, container) {
                const result = originalAddPostToChat(post, container);
                addCommentButtonToPost(container.lastChild, post);
                return result;
            };
            
            initEnhancedCommentsSystem();
        }
    }, 500);
});

// Глобальные функции для доступа из других модулей
window.EnhancedChannelComments = {
    showComments: showCommentsModal,
    closeComments: closeCommentsModal,
    toggleComments: togglePostComments,
    init: initEnhancedCommentsSystem
};

console.log("✅ Enhanced Channel Comments System loaded successfully!");