// dynamic-permissions.js v0.01 - Исправленная версия

// Глобальные переменные для системы прав
let currentGroupPermissions = {};
let permissionListeners = {};

// Инициализация системы прав доступа
function initDynamicPermissions() {
    console.log("Инициализация системы динамических прав доступа v0.01");
    
    // Добавляем стили для системы прав
    addPermissionStyles();
    
    // Интегрируем с существующей системой групп
    integrateWithGroups();
}

// Интеграция с системой групп
function integrateWithGroups() {
    // Перехватываем создание интерфейса группового чата
    const originalCreateGroupChatInterface = window.createGroupChatInterface;
    window.createGroupChatInterface = function(group) {
        originalCreateGroupChatInterface.call(this, group);
        // Добавляем кнопку прав в меню группы
        addPermissionsToGroupMenu();
        // Запускаем мониторинг прав
        startPermissionMonitoring();
    };
    
    // Перехватываем отправку сообщений для проверки прав
    const originalSendGroupMessage = window.sendGroupMessage;
    window.sendGroupMessage = function() {
        checkSendPermissions().then(canSend => {
            if (!canSend) {
                showNotification("У вас нет прав для отправки сообщений в этой группе");
                return;
            }
            originalSendGroupMessage.call(this);
        });
    };
}

// Добавление пункта прав в меню группы
function addPermissionsToGroupMenu() {
    if (currentGroupRole !== 'admin') return;
    
    const groupMenuContent = document.getElementById('groupMenuContent');
    if (!groupMenuContent) return;
    
    // Проверяем, не добавлен ли уже пункт
    if (document.getElementById('groupPermissionsBtn')) return;
    
    // Создаем пункт меню для управления правами
    const permissionsMenuItem = document.createElement('div');
    permissionsMenuItem.className = 'chat-menu-item';
    permissionsMenuItem.id = 'groupPermissionsBtn';
    permissionsMenuItem.innerHTML = '<i class="fas fa-user-lock"></i> Управление правами доступа';
    
    // Вставляем перед пунктом "Очистить историю"
    const clearChatBtn = document.getElementById('clearGroupChatBtn');
    if (clearChatBtn) {
        groupMenuContent.insertBefore(permissionsMenuItem, clearChatBtn);
    } else {
        groupMenuContent.appendChild(permissionsMenuItem);
    }
    
    // Добавляем обработчик
    permissionsMenuItem.addEventListener('click', () => {
        document.getElementById('groupMenuContent').classList.remove('active');
        showPermissionsManagement();
    });
}

// Показ управления правами доступа
function showPermissionsManagement() {
    if (!currentGroupId || currentGroupRole !== 'admin') return;
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'permissionsManagementModal';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <h3 style="margin-bottom: 15px; text-align: center;">
                <i class="fas fa-user-lock"></i> Управление правами доступа
            </h3>
            <p style="text-align: center; margin-bottom: 20px; color: var(--text-color); opacity: 0.8;">
                Управление правами отправки сообщений для участников группы
            </p>
            
            <div class="search-container" style="margin-bottom: 15px;">
                <input type="text" id="searchMemberInput" placeholder="Поиск участника..." style="flex: 1;">
                <button id="searchMemberBtn"><i class="fas fa-search"></i></button>
            </div>
            
            <div id="membersPermissionsList" style="max-height: 400px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 8px; padding: 10px;">
                <div class="loading-dots">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
                <p style="text-align: center;">Загрузка участников...</p>
            </div>
            
            <div style="margin-top: 15px; padding: 15px; background: var(--other-msg-bg); border-radius: 8px;">
                <h4 style="margin-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-info-circle"></i> Быстрые действия
                </h4>
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button class="modal-btn" id="allowAllBtn" style="background: linear-gradient(to right, #4facfe, #00f2fe);">
                        <i class="fas fa-check-circle"></i> Разрешить всем
                    </button>
                    <button class="modal-btn" id="restrictAllBtn" style="background: linear-gradient(to right, #ff7e5f, #feb47b);">
                        <i class="fas fa-ban"></i> Запретить всем
                    </button>
                </div>
            </div>
            
            <div class="modal-buttons">
                <button class="modal-btn secondary" id="closePermissionsBtn">Закрыть</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Загрузка списка участников
    loadMembersPermissionsList();
    
    // Обработчики событий
    document.getElementById('searchMemberBtn').addEventListener('click', searchMembersForPermissions);
    document.getElementById('searchMemberInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchMembersForPermissions();
    });
    
    document.getElementById('allowAllBtn').addEventListener('click', allowAllMembers);
    document.getElementById('restrictAllBtn').addEventListener('click', restrictAllMembers);
    
    document.getElementById('closePermissionsBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Загрузка списка участников для управления правами
function loadMembersPermissionsList() {
    const container = document.getElementById('membersPermissionsList');
    
    database.ref('groups/' + currentGroupId).once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            container.innerHTML = '<div class="empty-chat"><p>Группа не найдена</p></div>';
            return;
        }
        
        const group = snapshot.val();
        const members = group.members || {};
        
        container.innerHTML = '';
        
        let hasMembers = false;
        
        Object.keys(members).forEach(memberId => {
            const member = members[memberId];
            // Показываем всех участников, включая админов
            addMemberToPermissionsList(memberId, member);
            hasMembers = true;
        });
        
        if (!hasMembers) {
            container.innerHTML = '<div class="empty-chat"><p>Нет участников</p></div>';
        }
    }).catch((error) => {
        console.error("Ошибка загрузки участников:", error);
        container.innerHTML = '<div class="empty-chat"><p>Ошибка загрузки</p></div>';
    });
}

// Добавление участника в список управления правами
function addMemberToPermissionsList(memberId, member) {
    const container = document.getElementById('membersPermissionsList');
    
    // Загружаем текущие права участника
    database.ref(`groupPermissions/${currentGroupId}/${memberId}`).once('value').then((snapshot) => {
        const permissions = snapshot.val() || getDefaultPermissions();
        
        const memberItem = document.createElement('div');
        memberItem.className = 'user-item permission-item';
        memberItem.dataset.memberId = memberId;
        
        const canSendMessages = permissions.canSendMessages;
        const isBlocked = permissions.isBlocked;
        const restrictionType = permissions.restrictionType || 'none';
        
        // Определяем иконку статуса
        let statusIcon = '✅';
        if (isBlocked) {
            statusIcon = '🔴';
        } else if (!canSendMessages) {
            statusIcon = '🚫';
        } else if (restrictionType !== 'none') {
            statusIcon = '🕒';
        }
        
        memberItem.innerHTML = `
            <div class="user-item-avatar" style="background: ${generateUserColor()}">
                ${member.name.charAt(0).toUpperCase()}
            </div>
            <div class="user-item-info" style="flex: 1;">
                <div class="user-item-name">${member.name} 
                    ${member.role === 'admin' ? ' <i class="fas fa-crown" style="color: gold; font-size: 12px;"></i>' : ''}
                </div>
                <div class="user-item-status" id="permissionStatus_${memberId}">
                    ${statusIcon} ${getPermissionStatusText(permissions)}
                </div>
            </div>
            <div class="permission-controls">
                ${member.role !== 'admin' ? `
                    <button class="permission-btn ${canSendMessages && !isBlocked ? 'active' : 'inactive'}" 
                            data-action="toggle-send" 
                            data-member-id="${memberId}"
                            title="${canSendMessages && !isBlocked ? 'Запретить отправку' : 'Разрешить отправку'}">
                        <i class="fas fa-comment${canSendMessages && !isBlocked ? '' : '-slash'}"></i>
                    </button>
                    <button class="permission-btn" data-action="restrict" data-member-id="${memberId}" title="Настроить ограничения">
                        <i class="fas fa-clock"></i>
                    </button>
                    <button class="permission-btn danger" data-action="block" data-member-id="${memberId}" title="${isBlocked ? 'Разблокировать' : 'Заблокировать'}">
                        <i class="fas fa-${isBlocked ? 'lock-open' : 'ban'}"></i>
                    </button>
                ` : `
                    <span style="padding: 8px; color: var(--text-color); opacity: 0.7; font-size: 12px;">Администратор</span>
                `}
            </div>
        `;
        
        container.appendChild(memberItem);
        
        // Обработчики для кнопок прав (только для не-админов)
        if (member.role !== 'admin') {
            initPermissionButtons(memberId, member.name);
        }
    });
}

// Инициализация кнопок управления правами
function initPermissionButtons(memberId, memberName) {
    const buttons = document.querySelectorAll(`[data-member-id="${memberId}"]`);
    
    buttons.forEach(btn => {
        const action = btn.dataset.action;
        
        btn.addEventListener('click', () => {
            switch (action) {
                case 'toggle-send':
                    toggleSendPermissions(memberId, memberName);
                    break;
                case 'restrict':
                    showRestrictionModal(memberId, memberName);
                    break;
                case 'block':
                    toggleBlockMember(memberId, memberName);
                    break;
            }
        });
    });
}

// Переключение прав отправки сообщений
function toggleSendPermissions(memberId, memberName) {
    database.ref(`groupPermissions/${currentGroupId}/${memberId}`).once('value').then((snapshot) => {
        const currentPermissions = snapshot.val() || getDefaultPermissions();
        const newCanSend = !currentPermissions.canSendMessages;
        
        const updates = {
            canSendMessages: newCanSend,
            isBlocked: false, // Снимаем блокировку при разрешении
            lastUpdated: Date.now(),
            updatedBy: userId,
            updatedByName: currentUser
        };
        
        database.ref(`groupPermissions/${currentGroupId}/${memberId}`).update(updates)
            .then(() => {
                showNotification(`Права отправки сообщений для ${memberName} ${newCanSend ? 'разрешены' : 'запрещены'}`);
                updatePermissionStatus(memberId);
                
                // Немедленно применяем ограничения
                enforceSendPermissions(memberId);
            })
            .catch((error) => {
                console.error("Ошибка обновления прав:", error);
                showNotification("Ошибка обновления прав");
            });
    });
}

// Переключение блокировки участника
function toggleBlockMember(memberId, memberName) {
    database.ref(`groupPermissions/${currentGroupId}/${memberId}`).once('value').then((snapshot) => {
        const currentPermissions = snapshot.val() || getDefaultPermissions();
        const newBlocked = !currentPermissions.isBlocked;
        
        const action = newBlocked ? 'заблокирован' : 'разблокирован';
        
        if (newBlocked && !confirm(`Заблокировать участника "${memberName}"? Он не сможет писать сообщения.`)) {
            return;
        }
        
        const updates = {
            isBlocked: newBlocked,
            canSendMessages: !newBlocked, // При блокировке запрещаем отправку
            blockedAt: newBlocked ? Date.now() : null,
            blockedBy: newBlocked ? userId : null,
            blockedByName: newBlocked ? currentUser : null,
            lastUpdated: Date.now()
        };
        
        database.ref(`groupPermissions/${currentGroupId}/${memberId}`).update(updates)
            .then(() => {
                showNotification(`Участник "${memberName}" ${action}`);
                updatePermissionStatus(memberId);
                enforceSendPermissions(memberId);
            })
            .catch((error) => {
                console.error("Ошибка блокировки участника:", error);
                showNotification("Ошибка блокировки участника");
            });
    });
}

// Показ модального окна ограничений
function showRestrictionModal(memberId, memberName) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'restrictionModal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <h3 style="margin-bottom: 15px; text-align: center;">
                <i class="fas fa-clock"></i> Ограничения для ${memberName}
            </h3>
            
            <div class="restriction-options">
                <div class="restriction-option">
                    <input type="radio" id="restrictNone" name="restrictionType" value="none">
                    <label for="restrictNone">✅ Без ограничений</label>
                </div>
                
                <div class="restriction-option">
                    <input type="radio" id="restrictTime" name="restrictionType" value="time">
                    <label for="restrictTime">🕒 Ограничение по времени</label>
                    <div class="restriction-details" id="timeRestrictionDetails" style="display: none; margin-left: 20px; margin-top: 10px;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                            <div>
                                <label style="font-size: 12px; display: block; margin-bottom: 5px;">С:</label>
                                <input type="time" id="restrictTimeFrom" style="width: 100%; padding: 5px;">
                            </div>
                            <div>
                                <label style="font-size: 12px; display: block; margin-bottom: 5px;">До:</label>
                                <input type="time" id="restrictTimeTo" style="width: 100%; padding: 5px;">
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="restriction-option">
                    <input type="radio" id="restrictDays" name="restrictionType" value="days">
                    <label for="restrictDays">📅 Ограничение по дням недели</label>
                    <div class="restriction-details" id="daysRestrictionDetails" style="display: none; margin-left: 20px; margin-top: 10px;">
                        <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;">
                            <label class="day-checkbox">
                                <input type="checkbox" value="1"> Пн
                            </label>
                            <label class="day-checkbox">
                                <input type="checkbox" value="2"> Вт
                            </label>
                            <label class="day-checkbox">
                                <input type="checkbox" value="3"> Ср
                            </label>
                            <label class="day-checkbox">
                                <input type="checkbox" value="4"> Чт
                            </label>
                            <label class="day-checkbox">
                                <input type="checkbox" value="5"> Пт
                            </label>
                            <label class="day-checkbox">
                                <input type="checkbox" value="6"> Сб
                            </label>
                            <label class="day-checkbox">
                                <input type="checkbox" value="0"> Вс
                            </label>
                        </div>
                    </div>
                </div>
                
                <div class="restriction-option">
                    <input type="radio" id="restrictResponse" name="restrictionType" value="response">
                    <label for="restrictResponse">↩️ Только ответы на сообщения админов</label>
                </div>
            </div>
            
            <div class="modal-buttons">
                <button class="modal-btn primary" id="saveRestrictionBtn">Сохранить</button>
                <button class="modal-btn secondary" id="cancelRestrictionBtn">Отмена</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Обработчики для переключения типов ограничений
    document.querySelectorAll('input[name="restrictionType"]').forEach(radio => {
        radio.addEventListener('change', toggleRestrictionDetails);
    });
    
    // Загрузка текущих ограничений
    loadCurrentRestrictions(memberId);
    
    // Обработчики сохранения
    document.getElementById('saveRestrictionBtn').addEventListener('click', () => {
        saveRestrictions(memberId, memberName);
    });
    
    document.getElementById('cancelRestrictionBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Переключение отображения деталей ограничений
function toggleRestrictionDetails() {
    const timeDetails = document.getElementById('timeRestrictionDetails');
    const daysDetails = document.getElementById('daysRestrictionDetails');
    
    timeDetails.style.display = 'none';
    daysDetails.style.display = 'none';
    
    const selectedType = document.querySelector('input[name="restrictionType"]:checked').value;
    
    if (selectedType === 'time') {
        timeDetails.style.display = 'block';
    } else if (selectedType === 'days') {
        daysDetails.style.display = 'block';
    }
}

// Загрузка текущих ограничений
function loadCurrentRestrictions(memberId) {
    database.ref(`groupPermissions/${currentGroupId}/${memberId}`).once('value').then((snapshot) => {
        const permissions = snapshot.val();
        
        if (!permissions) {
            document.getElementById('restrictNone').checked = true;
            return;
        }
        
        // Устанавливаем тип ограничения
        const restrictionType = permissions.restrictionType || 'none';
        document.querySelector(`input[value="${restrictionType}"]`).checked = true;
        
        // Загружаем детали ограничений
        if (restrictionType === 'time' && permissions.timeRestriction) {
            document.getElementById('restrictTimeFrom').value = permissions.timeRestriction.from || '';
            document.getElementById('restrictTimeTo').value = permissions.timeRestriction.to || '';
        } else if (restrictionType === 'days' && permissions.allowedDays) {
            permissions.allowedDays.forEach(day => {
                const checkbox = document.querySelector(`.day-checkbox input[value="${day}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
        
        // Показываем соответствующие детали
        toggleRestrictionDetails();
    });
}

// Сохранение ограничений
function saveRestrictions(memberId, memberName) {
    const restrictionType = document.querySelector('input[name="restrictionType"]:checked').value;
    
    const restrictionData = {
        restrictionType: restrictionType,
        canSendMessages: true, // При установке ограничений разрешаем отправку
        isBlocked: false, // Снимаем блокировку
        lastUpdated: Date.now(),
        updatedBy: userId,
        updatedByName: currentUser
    };
    
    // Добавляем детали в зависимости от типа ограничения
    if (restrictionType === 'time') {
        const fromTime = document.getElementById('restrictTimeFrom').value;
        const toTime = document.getElementById('restrictTimeTo').value;
        
        if (!fromTime || !toTime) {
            showNotification("Заполните время начала и окончания");
            return;
        }
        
        restrictionData.timeRestriction = {
            from: fromTime,
            to: toTime
        };
        
    } else if (restrictionType === 'days') {
        const selectedDays = [];
        document.querySelectorAll('.day-checkbox input:checked').forEach(checkbox => {
            selectedDays.push(parseInt(checkbox.value));
        });
        
        if (selectedDays.length === 0) {
            showNotification("Выберите хотя бы один день");
            return;
        }
        
        restrictionData.allowedDays = selectedDays;
    }
    
    // Сохраняем ограничения
    database.ref(`groupPermissions/${currentGroupId}/${memberId}`).update(restrictionData)
        .then(() => {
            showNotification(`Ограничения для ${memberName} сохранены`);
            document.body.removeChild(document.getElementById('restrictionModal'));
            updatePermissionStatus(memberId);
            enforceSendPermissions(memberId);
        })
        .catch((error) => {
            console.error("Ошибка сохранения ограничений:", error);
            showNotification("Ошибка сохранения ограничений");
        });
}

// Разрешить отправку всем участникам
function allowAllMembers() {
    if (!confirm("Разрешить отправку сообщений всем участникам группы?")) return;
    
    database.ref('groups/' + currentGroupId).once('value').then((snapshot) => {
        const group = snapshot.val();
        const members = group.members || {};
        
        const updates = {};
        Object.keys(members).forEach(memberId => {
            if (members[memberId].role !== 'admin') {
                updates[`groupPermissions/${currentGroupId}/${memberId}`] = {
                    canSendMessages: true,
                    isBlocked: false,
                    restrictionType: 'none',
                    lastUpdated: Date.now(),
                    updatedBy: userId,
                    updatedByName: currentUser
                };
            }
        });
        
        database.ref().update(updates)
            .then(() => {
                showNotification("Всем участникам разрешена отправка сообщений");
                loadMembersPermissionsList(); // Перезагружаем список
            })
            .catch((error) => {
                console.error("Ошибка обновления прав:", error);
                showNotification("Ошибка обновления прав");
            });
    });
}

// Запретить отправку всем участникам
function restrictAllMembers() {
    if (!confirm("Запретить отправку сообщений всем участникам группы?")) return;
    
    database.ref('groups/' + currentGroupId).once('value').then((snapshot) => {
        const group = snapshot.val();
        const members = group.members || {};
        
        const updates = {};
        Object.keys(members).forEach(memberId => {
            if (members[memberId].role !== 'admin') {
                updates[`groupPermissions/${currentGroupId}/${memberId}`] = {
                    canSendMessages: false,
                    isBlocked: false,
                    restrictionType: 'none',
                    lastUpdated: Date.now(),
                    updatedBy: userId,
                    updatedByName: currentUser
                };
            }
        });
        
        database.ref().update(updates)
            .then(() => {
                showNotification("Всем участникам запрещена отправка сообщений");
                loadMembersPermissionsList(); // Перезагружаем список
            })
            .catch((error) => {
                console.error("Ошибка обновления прав:", error);
                showNotification("Ошибка обновления прав");
            });
    });
}

// Поиск участников для управления правами
function searchMembersForPermissions() {
    const searchTerm = document.getElementById('searchMemberInput').value.trim().toLowerCase();
    const memberItems = document.querySelectorAll('.permission-item');
    
    let foundAny = false;
    
    memberItems.forEach(item => {
        const memberName = item.querySelector('.user-item-name').textContent.toLowerCase();
        if (memberName.includes(searchTerm)) {
            item.style.display = 'flex';
            foundAny = true;
        } else {
            item.style.display = 'none';
        }
    });
    
    if (!foundAny && searchTerm) {
        document.getElementById('membersPermissionsList').innerHTML = 
            '<div class="empty-chat"><p>Участники не найдены</p></div>';
    }
}

// Проверка прав отправки сообщений
function checkSendPermissions() {
    return new Promise((resolve) => {
        if (!currentGroupId) {
            resolve(true);
            return;
        }
        
        // Админы всегда могут писать
        if (currentGroupRole === 'admin') {
            resolve(true);
            return;
        }
        
        // Проверяем права пользователя
        checkUserSendPermissions(userId).then(canSend => {
            resolve(canSend);
        });
    });
}

// Проверка прав конкретного пользователя
function checkUserSendPermissions(userId) {
    return new Promise((resolve) => {
        database.ref(`groupPermissions/${currentGroupId}/${userId}`).once('value').then((snapshot) => {
            const permissions = snapshot.val();
            
            if (!permissions) {
                resolve(true); // По умолчанию разрешено
                return;
            }
            
            // Проверяем блокировку
            if (permissions.isBlocked) {
                resolve(false);
                return;
            }
            
            // Проверяем общее разрешение
            if (!permissions.canSendMessages) {
                resolve(false);
                return;
            }
            
            // Проверяем ограничения по времени
            if (permissions.restrictionType === 'time' && permissions.timeRestriction) {
                const now = new Date();
                const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                                  now.getMinutes().toString().padStart(2, '0');
                
                const fromTime = permissions.timeRestriction.from;
                const toTime = permissions.timeRestriction.to;
                
                if (currentTime < fromTime || currentTime > toTime) {
                    resolve(false);
                    return;
                }
            }
            
            // Проверяем ограничения по дням недели
            if (permissions.restrictionType === 'days' && permissions.allowedDays) {
                const currentDay = new Date().getDay(); // 0 - воскресенье, 1 - понедельник, etc.
                
                if (!permissions.allowedDays.includes(currentDay)) {
                    resolve(false);
                    return;
                }
            }
            
            resolve(true);
        }).catch(() => {
            resolve(true); // В случае ошибки разрешаем отправку
        });
    });
}

// Применение ограничений прав отправки
function enforceSendPermissions(memberId) {
    if (memberId === userId) {
        // Блокируем интерфейс для текущего пользователя
        const messageInput = document.getElementById('groupMessageInput');
        const sendButton = document.getElementById('sendGroupMessageBtn');
        
        if (messageInput && sendButton) {
            checkUserSendPermissions(userId).then(canSend => {
                if (!canSend) {
                    messageInput.disabled = true;
                    messageInput.placeholder = "❌ Вы не можете писать сообщения в этой группе";
                    sendButton.disabled = true;
                    sendButton.innerHTML = '<i class="fas fa-ban"></i> <span>Заблокировано</span>';
                } else {
                    messageInput.disabled = false;
                    messageInput.placeholder = "Введите сообщение...";
                    sendButton.disabled = messageInput.value.trim() === '';
                    sendButton.innerHTML = '<i class="fas fa-paper-plane"></i> <span>Отправить</span>';
                }
            });
        }
    }
}

// Обновление статуса прав в интерфейсе
function updatePermissionStatus(memberId) {
    database.ref(`groupPermissions/${currentGroupId}/${memberId}`).once('value').then((snapshot) => {
        const permissions = snapshot.val() || getDefaultPermissions();
        const statusElement = document.getElementById(`permissionStatus_${memberId}`);
        
        if (statusElement) {
            // Определяем иконку статуса
            let statusIcon = '✅';
            if (permissions.isBlocked) {
                statusIcon = '🔴';
            } else if (!permissions.canSendMessages) {
                statusIcon = '🚫';
            } else if (permissions.restrictionType !== 'none') {
                statusIcon = '🕒';
            }
            
            statusElement.innerHTML = `${statusIcon} ${getPermissionStatusText(permissions)}`;
        }
        
        // Обновляем кнопки
        const sendButton = document.querySelector(`[data-member-id="${memberId}"][data-action="toggle-send"]`);
        const blockButton = document.querySelector(`[data-member-id="${memberId}"][data-action="block"]`);
        
        if (sendButton) {
            sendButton.classList.toggle('active', permissions.canSendMessages && !permissions.isBlocked);
            sendButton.classList.toggle('inactive', !permissions.canSendMessages || permissions.isBlocked);
            sendButton.innerHTML = `<i class="fas fa-comment${permissions.canSendMessages && !permissions.isBlocked ? '' : '-slash'}"></i>`;
            sendButton.title = permissions.canSendMessages && !permissions.isBlocked ? 'Запретить отправку' : 'Разрешить отправку';
        }
        
        if (blockButton) {
            blockButton.innerHTML = `<i class="fas fa-${permissions.isBlocked ? 'lock-open' : 'ban'}"></i>`;
            blockButton.title = permissions.isBlocked ? 'Разблокировать' : 'Заблокировать';
        }
        
        // Немедленно применяем ограничения если это текущий пользователь
        if (memberId === userId) {
            enforceSendPermissions(userId);
        }
    });
}

// Получение текста статуса прав
function getPermissionStatusText(permissions) {
    if (permissions.isBlocked) {
        return 'Заблокирован';
    }
    
    if (!permissions.canSendMessages) {
        return 'Не может писать';
    }
    
    switch (permissions.restrictionType) {
        case 'time':
            const from = permissions.timeRestriction?.from || '';
            const to = permissions.timeRestriction?.to || '';
            return `Может писать с ${from} до ${to}`;
            
        case 'days':
            const days = permissions.allowedDays || [];
            const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
            const allowedDayNames = days.map(day => dayNames[day]).join(', ');
            return `Может писать в: ${allowedDayNames}`;
            
        case 'response':
            return 'Только ответы на сообщения админов';
            
        default:
            return 'Может писать сообщения';
    }
}

// Получение прав по умолчанию
function getDefaultPermissions() {
    return {
        canSendMessages: true,
        isBlocked: false,
        restrictionType: 'none',
        lastUpdated: Date.now()
    };
}

// Мониторинг изменений прав в реальном времени
function startPermissionMonitoring() {
    if (!currentGroupId) return;
    
    // Останавливаем предыдущий мониторинг
    if (permissionListeners[currentGroupId]) {
        database.ref(`groupPermissions/${currentGroupId}`).off('value', permissionListeners[currentGroupId]);
    }
    
    // Запускаем мониторинг изменений прав
    permissionListeners[currentGroupId] = database.ref(`groupPermissions/${currentGroupId}`).on('value', (snapshot) => {
        if (snapshot.exists()) {
            currentGroupPermissions = snapshot.val();
            
            // Применяем изменения к интерфейсу
            Object.keys(currentGroupPermissions).forEach(memberId => {
                updatePermissionStatus(memberId);
            });
        }
    });
}

// Остановка мониторинга прав
function stopPermissionMonitoring() {
    if (currentGroupId && permissionListeners[currentGroupId]) {
        database.ref(`groupPermissions/${currentGroupId}`).off('value', permissionListeners[currentGroupId]);
        delete permissionListeners[currentGroupId];
    }
}

// Вспомогательная функция для генерации цвета
function generateUserColor() {
    const colors = [
        'linear-gradient(to right, #ff7e5f, #feb47b)',
        'linear-gradient(to right, #4facfe, #00f2fe)',
        'linear-gradient(to right, #a8edea, #fed6e3)',
        'linear-gradient(to right, #ffecd2, #fcb69f)',
        'linear-gradient(to right, #84fab0, #8fd3f4)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Добавление CSS стилей для системы прав
function addPermissionStyles() {
    const styles = `
        .permission-item {
            padding: 12px;
            border-radius: 8px;
            margin-bottom: 8px;
            transition: all 0.3s;
            border: 1px solid var(--border-color);
        }
        
        .permission-item:hover {
            background: var(--other-msg-bg);
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .permission-controls {
            display: flex;
            gap: 8px;
            align-items: center;
        }
        
        .permission-btn {
            padding: 8px 12px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.3s;
            font-size: 14px;
            min-width: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .permission-btn.active {
            background: linear-gradient(to right, #4facfe, #00f2fe);
            color: white;
        }
        
        .permission-btn.inactive {
            background: linear-gradient(to right, #ff7e5f, #feb47b);
            color: white;
        }
        
        .permission-btn:not(.active):not(.inactive):not(.danger) {
            background: var(--input-bg);
            color: var(--text-color);
            border: 1px solid var(--border-color);
        }
        
        .permission-btn.danger {
            background: linear-gradient(to right, #ff416c, #ff4b2b);
            color: white;
        }
        
        .permission-btn:hover {
            transform: translateY(-2px);
            opacity: 0.9;
        }
        
        .restriction-options {
            margin-bottom: 20px;
        }
        
        .restriction-option {
            margin-bottom: 12px;
            padding: 12px;
            border-radius: 8px;
            background: var(--other-msg-bg);
            border: 1px solid var(--border-color);
        }
        
        .restriction-option label {
            margin-left: 8px;
            cursor: pointer;
            font-weight: 500;
        }
        
        .restriction-option input[type="radio"] {
            cursor: pointer;
        }
        
        .day-checkbox {
            display: inline-block;
            padding: 6px 12px;
            background: var(--input-bg);
            border-radius: 20px;
            cursor: pointer;
            font-size: 12px;
            transition: all 0.3s;
            border: 1px solid var(--border-color);
        }
        
        .day-checkbox:hover {
            background: #4facfe;
            color: white;
            transform: translateY(-1px);
        }
        
        .day-checkbox input {
            margin-right: 5px;
        }
        
        .day-checkbox input:checked + span {
            font-weight: bold;
        }
        
        @media (max-width: 768px) {
            .permission-controls {
                flex-direction: column;
            }
            
            .permission-btn {
                padding: 10px;
                font-size: 16px;
                min-width: 44px;
            }
            
            .restriction-option {
                padding: 10px;
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (typeof database !== 'undefined') {
            initDynamicPermissions();
        }
    }, 1000);
});

// Экспорт функций для глобального использования
window.initDynamicPermissions = initDynamicPermissions;
window.checkSendPermissions = checkSendPermissions;
window.enforceSendPermissions = enforceSendPermissions;

console.log("Dynamic Permissions System v0.01 loaded - FIXED VERSION");