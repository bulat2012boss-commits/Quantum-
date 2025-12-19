// group-links.js - Простая система коротких ссылок для групп

// Инициализация системы коротких ссылок
function initGroupLinks() {
    console.log("Инициализация системы ссылок...");
    
    // Обрабатываем короткие ссылки при загрузке
    handleShortLinksOnLoad();
    
    // Делаем только сообщения кликабельными
    setInterval(makeMessagesClickable, 1000);
}

// Делаем ссылки кликабельными ТОЛЬКО в сообщениях
function makeMessagesClickable() {
    // Только элементы с сообщениями
    const messages = document.querySelectorAll('.message-content, .chat-item-last-message');
    
    messages.forEach(element => {
        if (element.textContent && element.textContent.includes('qu.me/') && !element.classList.contains('links-processed')) {
            const text = element.textContent;
            const linkRegex = /qu\.me\/[a-zA-Z0-9_-]+/g;
            const matches = text.match(linkRegex);
            
            if (matches) {
                let newHtml = text;
                
                matches.forEach(link => {
                    newHtml = newHtml.replace(link, 
                        `<span class="clickable-group-link" data-link="${link}" 
                              style="color: #4facfe; text-decoration: underline; cursor: pointer; font-weight: bold;">
                            ${link}
                        </span>`
                    );
                });
                
                // Сохраняем оригинальный HTML если это не текст сообщения
                if (element.classList.contains('message-content')) {
                    element.innerHTML = newHtml;
                } else {
                    element.innerHTML = newHtml;
                }
                
                element.classList.add('links-processed');
                
                // Добавляем обработчики клика
                element.querySelectorAll('.clickable-group-link').forEach(linkElement => {
                    linkElement.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        
                        const shortLink = linkElement.dataset.link;
                        const slug = shortLink.replace('qu.me/', '');
                        console.log("Клик по ссылке:", slug);
                        
                        handleShortLinkClick(slug);
                    });
                });
            }
        }
    });
}

// Обработка клика по короткой ссылке
function handleShortLinkClick(slug) {
    console.log("Обработка клика по ссылке:", slug);
    
    showNotification("Загрузка информации о группе...");
    
    database.ref('groupLinks/' + slug).once('value').then((snapshot) => {
        if (snapshot.exists()) {
            const linkData = snapshot.val();
            const groupId = linkData.groupId;
            
            database.ref('groups/' + groupId).once('value').then((groupSnapshot) => {
                if (groupSnapshot.exists()) {
                    const group = groupSnapshot.val();
                    
                    if (group.members && group.members[userId]) {
                        showNotification(`Вы уже в группе "${group.name}"`);
                        openGroupChat(groupId, group.name);
                    } else {
                        showSimpleJoinDialog(group, groupId);
                    }
                } else {
                    showNotification("Группа не найдена");
                }
            });
        } else {
            showNotification("Ссылка не работает");
        }
    }).catch((error) => {
        console.error("Ошибка:", error);
        showNotification("Ошибка загрузки");
    });
}

// Простой диалог вступления в группу
function showSimpleJoinDialog(group, groupId) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background: rgba(0,0,0,0.5); display: flex; align-items: center; 
        justify-content: center; z-index: 10000;
    `;
    
    modal.innerHTML = `
        <div style="background: var(--header-bg); padding: 20px; border-radius: 10px; max-width: 400px; width: 90%; color: var(--text-color);">
            <h3 style="margin: 0 0 15px 0; text-align: center;">Вступить в группу</h3>
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 48px; color: #ff7e5f; margin-bottom: 10px;">
                    <i class="fas fa-users"></i>
                </div>
                <div style="font-size: 18px; font-weight: bold; margin-bottom: 5px;">${group.name}</div>
                <div style="font-size: 14px; color: var(--text-color); opacity: 0.8; margin-bottom: 10px;">${group.description || ''}</div>
                <div style="font-size: 12px; color: var(--text-color); opacity: 0.6;">Участников: ${Object.keys(group.members || {}).length}</div>
            </div>
            <div style="display: flex; gap: 10px;">
                <button id="confirmJoinBtn" style="flex: 1; padding: 12px; background: #4caf50; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Вступить
                </button>
                <button id="cancelJoinBtn" style="flex: 1; padding: 12px; background: var(--border-color); color: var(--text-color); border: none; border-radius: 5px; cursor: pointer;">
                    Отмена
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('confirmJoinBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
        joinGroup(groupId, group.name);
    });
    
    document.getElementById('cancelJoinBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Вступление в группу
function joinGroup(groupId, groupName) {
    const memberData = {
        id: userId,
        name: currentUser,
        role: 'member',
        joinedAt: Date.now(),
        isOnline: true
    };
    
    database.ref(`groups/${groupId}/members/${userId}`).set(memberData)
        .then(() => {
            showNotification(`Вы вступили в группу "${groupName}"`);
            openGroupChat(groupId, groupName);
        })
        .catch((error) => {
            console.error("Ошибка:", error);
            showNotification("Ошибка вступления в группу");
        });
}

// Обработка коротких ссылок при загрузке страницы
function handleShortLinksOnLoad() {
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('q');
    
    if (slug) {
        window.history.replaceState({}, document.title, window.location.pathname);
        handleShortLinkClick(slug);
    }
}

// Перехватываем создание группы для автоматических ссылок
function enhanceGroupCreation() {
    const originalCreateGroup = window.createGroup;
    
    window.createGroup = function() {
        const groupName = document.getElementById('groupNameInput').value.trim();
        const groupDescription = document.getElementById('groupDescriptionInput').value.trim();
        
        if (!groupName) {
            showNotification("Введите название группы");
            return;
        }
        
        const groupId = 'group_' + generateUniqueId();
        const slug = generateSimpleSlug(groupName);
        
        const groupData = {
            id: groupId,
            name: groupName,
            description: groupDescription || '',
            avatar: groupAvatarUrl || '',
            creator: userId,
            creatorName: currentUser,
            createdAt: Date.now(),
            members: {
                [userId]: {
                    id: userId,
                    name: currentUser,
                    role: 'admin',
                    joinedAt: Date.now(),
                    isOnline: true
                }
            },
            inviteLink: `qu.me/${slug}`,
            settings: {
                public: document.getElementById('publicGroupToggle').checked,
                approvalRequired: document.getElementById('approvalRequiredToggle').checked,
                adminsOnly: document.getElementById('adminsOnlyToggle').checked,
                showTyping: document.getElementById('showTypingToggle').checked,
                allowReactions: document.getElementById('allowReactionsToggle').checked,
                maxMembers: 100
            },
            lastActivity: Date.now()
        };
        
        // Сохраняем группу
        database.ref('groups/' + groupId).set(groupData)
            .then(() => {
                // Сохраняем короткую ссылку
                const linkData = {
                    groupId: groupId,
                    groupName: groupName,
                    creatorId: userId,
                    createdAt: Date.now(),
                    slug: slug
                };
                
                return database.ref('groupLinks/' + slug).set(linkData);
            })
            .then(() => {
                showNotification(`Группа "${groupName}" создана!`);
                
                const modal = document.getElementById('createGroupModal');
                if (modal) document.body.removeChild(modal);
                
                showSimpleInviteModal(groupName, `qu.me/${slug}`, groupId);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                showNotification("Ошибка создания группы");
            });
    };
}

// Простое модальное окно с ссылкой
function showSimpleInviteModal(groupName, shortLink, groupId) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background: rgba(0,0,0,0.5); display: flex; align-items: center; 
        justify-content: center; z-index: 10000;
    `;
    
    modal.innerHTML = `
        <div style="background: var(--header-bg); padding: 20px; border-radius: 10px; max-width: 500px; width: 90%; color: var(--text-color);">
            <h3 style="margin: 0 0 15px 0; text-align: center;">Группа создана!</h3>
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 48px; color: #4caf50; margin-bottom: 10px;">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div style="font-size: 16px; margin-bottom: 15px;">Отправьте эту ссылку для приглашения:</div>
                <div style="display: flex; margin-bottom: 15px;">
                    <input type="text" id="linkInput" value="${shortLink}" readonly 
                           style="flex: 1; padding: 10px; border: 1px solid var(--border-color); border-radius: 5px 0 0 5px; background: var(--input-bg); color: var(--input-color); font-size: 14px;">
                    <button id="copyLinkBtn" 
                            style="padding: 10px 15px; background: #4facfe; color: white; border: none; border-radius: 0 5px 5px 0; cursor: pointer;">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
            </div>
            <div style="display: flex; gap: 10px;">
                <button id="openGroupBtn" style="flex: 1; padding: 12px; background: #4caf50; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Открыть группу
                </button>
                <button id="closeBtn" style="flex: 1; padding: 12px; background: var(--border-color); color: var(--text-color); border: none; border-radius: 5px; cursor: pointer;">
                    Закрыть
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('copyLinkBtn').addEventListener('click', () => {
        const input = document.getElementById('linkInput');
        input.select();
        document.execCommand('copy');
        showNotification("Ссылка скопирована!");
    });
    
    document.getElementById('openGroupBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
        openGroupChat(groupId, groupName);
    });
    
    document.getElementById('closeBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Простая генерация slug
function generateSimpleSlug(groupName) {
    return groupName
        .toLowerCase()
        .replace(/[^a-z0-9а-я]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .substring(0, 20) || 'group';
}

// Перехватываем отправку приглашений
function enhanceSharing() {
    const originalSendGroupInviteToUser = window.sendGroupInviteToUser;
    
    if (originalSendGroupInviteToUser) {
        window.sendGroupInviteToUser = function(otherUserId, otherUserName, inviteLink, groupName) {
            // Используем короткую ссылку
            const shortLink = `qu.me/${generateSimpleSlug(groupName)}`;
            
            const messageId = database.ref('messages').push().key;
            const timestamp = Date.now();
            
            const messageData = {
                id: messageId,
                text: `Присоединяйся к группе "${groupName}": ${shortLink}`,
                senderId: userId,
                senderName: currentUser,
                receiverId: otherUserId,
                receiverName: otherUserName,
                timestamp: timestamp,
                isGroupInvite: true,
                groupLink: shortLink,
                groupName: groupName
            };
            
            database.ref('messages/' + messageId).set(messageData)
                .then(() => {
                    showNotification(`Приглашение отправлено ${otherUserName}`);
                })
                .catch((error) => {
                    console.error("Ошибка:", error);
                    showNotification("Ошибка отправки");
                });
        };
    }
}

// Запускаем систему
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (typeof database !== 'undefined' && typeof userId !== 'undefined') {
            initGroupLinks();
            enhanceGroupCreation();
            enhanceSharing();
            console.log("✅ Система ссылок запущена!");
        }
    }, 2000);
});
