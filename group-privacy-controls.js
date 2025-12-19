// group-privacy-controls.js - Полная система контроля приватности групп

class GroupPrivacyControls {
    constructor() {
        this.settings = {
            whoCanAddMe: 'everyone', // everyone, contacts, nobody
            requireApproval: false,
            showGroupInvites: true,
            allowGroupNotifications: true,
            blockedGroups: []
        };
        this.pendingInvites = [];
        this.init();
    }

    init() {
        this.loadSettings();
        this.integrateWithPrivacyMenu();
        this.setupGroupInviteHandling();
        this.setupContactsIntegration();
        console.log('Система контроля приватности групп инициализирована');
    }

    // Загрузка настроек
    loadSettings() {
        const saved = localStorage.getItem('quantumGroupPrivacySettings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
        
        const savedInvites = localStorage.getItem('quantumPendingGroupInvites');
        if (savedInvites) {
            this.pendingInvites = JSON.parse(savedInvites);
        }
    }

    // Сохранение настроек
    saveSettings() {
        localStorage.setItem('quantumGroupPrivacySettings', JSON.stringify(this.settings));
        localStorage.setItem('quantumPendingGroupInvites', JSON.stringify(this.pendingInvites));
    }

    // Интеграция с меню приватности
    integrateWithPrivacyMenu() {
        // Добавляем обработчик для пункта меню
        document.addEventListener('click', (e) => {
            if (e.target.closest('#groupPrivacyBtn')) {
                this.showGroupPrivacyModal();
            }
        });

        // Перехватываем открытие меню приватности
        const originalShowPrivacyModal = window.showPrivacyModal;
        
        if (originalShowPrivacyModal) {
            window.showPrivacyModal = () => {
                originalShowPrivacyModal();
                setTimeout(() => this.addGroupPrivacySection(), 100);
            };
        }
    }

    // Добавление раздела в меню приватности
    addGroupPrivacySection() {
        const privacyModal = document.getElementById('privacyModal');
        if (!privacyModal) return;

        // Проверяем, не добавлен ли уже раздел
        if (document.getElementById('groupPrivacySection')) return;

        const modalContent = privacyModal.querySelector('.modal-content');
        const existingSections = modalContent.querySelectorAll('.settings-section');
        const lastSection = existingSections[existingSections.length - 1];

        const groupPrivacySection = document.createElement('div');
        groupPrivacySection.className = 'settings-section';
        groupPrivacySection.id = 'groupPrivacySection';
        
        groupPrivacySection.innerHTML = `
            <h4 style="margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-users"></i> Контроль групп
            </h4>
            <div style="background: rgba(79, 172, 254, 0.1); padding: 12px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #4facfe;">
                <div style="font-size: 14px; font-weight: 500; margin-bottom: 5px;">
                    ⚙️ Контроль кто может добавлять вас в группы для дополнительной приватности
                </div>
                <div style="font-size: 12px; opacity: 0.8;">
                    Защитите себя от спама и мошенничества, предотвращая добавление в группы незнакомцами
                </div>
            </div>
            <div class="settings-option">
                <span>Кто может добавлять меня в группы</span>
                <select id="whoCanAddMeSelect" style="padding: 5px 10px; border-radius: 5px; background: var(--input-bg); color: var(--input-color); border: 1px solid var(--border-color);">
                    <option value="everyone">Все пользователи</option>
                    <option value="contacts">Только контакты</option>
                    <option value="nobody">Никто</option>
                </select>
            </div>
            <div class="settings-option">
                <span>Требовать подтверждение вступления</span>
                <label class="switch">
                    <input type="checkbox" id="requireApprovalToggle">
                    <span class="slider"></span>
                </label>
            </div>
            <div class="settings-option">
                <span>Показывать приглашения в группы</span>
                <label class="switch">
                    <input type="checkbox" id="showGroupInvitesToggle">
                    <span class="slider"></span>
                </label>
            </div>
            <div class="settings-option">
                <span>Уведомления о группах</span>
                <label class="switch">
                    <input type="checkbox" id="groupNotificationsToggle">
                    <span class="slider"></span>
                </label>
            </div>
            <div style="margin-top: 15px;">
                <button class="modal-btn" id="managePendingInvitesBtn" style="width: 100%; margin-bottom: 8px;">
                    <i class="fas fa-clock"></i> Ожидающие приглашения
                    ${this.pendingInvites.length > 0 ? `<span style="background: #ff6b6b; color: white; border-radius: 10px; padding: 2px 6px; font-size: 11px; margin-left: 8px;">${this.pendingInvites.length}</span>` : ''}
                </button>
                <button class="modal-btn secondary" id="viewBlockedGroupsBtn" style="width: 100%;">
                    <i class="fas fa-ban"></i> Заблокированные группы
                </button>
            </div>
        `;

        if (lastSection && lastSection.nextSibling) {
            modalContent.insertBefore(groupPrivacySection, lastSection.nextSibling);
        } else {
            modalContent.appendChild(groupPrivacySection);
        }

        // Устанавливаем текущие значения
        this.updateSettingsUI();

        // Обработчики событий
        document.getElementById('whoCanAddMeSelect').addEventListener('change', (e) => {
            this.settings.whoCanAddMe = e.target.value;
            this.saveSettings();
            this.showNotification('Настройки групп обновлены');
        });

        document.getElementById('requireApprovalToggle').addEventListener('change', (e) => {
            this.settings.requireApproval = e.target.checked;
            this.saveSettings();
        });

        document.getElementById('showGroupInvitesToggle').addEventListener('change', (e) => {
            this.settings.showGroupInvites = e.target.checked;
            this.saveSettings();
        });

        document.getElementById('groupNotificationsToggle').addEventListener('change', (e) => {
            this.settings.allowGroupNotifications = e.target.checked;
            this.saveSettings();
        });

        document.getElementById('managePendingInvitesBtn').addEventListener('click', () => {
            this.showPendingInvitesModal();
        });

        document.getElementById('viewBlockedGroupsBtn').addEventListener('click', () => {
            this.showBlockedGroupsModal();
        });
    }

    // Обновление UI настроек
    updateSettingsUI() {
        const whoCanAddMeSelect = document.getElementById('whoCanAddMeSelect');
        const requireApprovalToggle = document.getElementById('requireApprovalToggle');
        const showGroupInvitesToggle = document.getElementById('showGroupInvitesToggle');
        const groupNotificationsToggle = document.getElementById('groupNotificationsToggle');

        if (whoCanAddMeSelect) whoCanAddMeSelect.value = this.settings.whoCanAddMe;
        if (requireApprovalToggle) requireApprovalToggle.checked = this.settings.requireApproval;
        if (showGroupInvitesToggle) showGroupInvitesToggle.checked = this.settings.showGroupInvites;
        if (groupNotificationsToggle) groupNotificationsToggle.checked = this.settings.allowGroupNotifications;
    }

    // Интеграция с системой контактов
    setupContactsIntegration() {
        // Используем глобальную систему контактов если доступна
        this.contactsSystem = window.contactsSystem;
    }

    // Обработка приглашений в группы
    setupGroupInviteHandling() {
        // Перехватываем обработку приглашений в группы
        this.overrideGroupInviteHandling();
        
        // Слушаем новые приглашения
        this.monitorGroupInvites();
    }

    // Переопределение обработки приглашений
    overrideGroupInviteHandling() {
        // Сохраняем оригинальные функции
        if (window.showJoinGroupDialogFromLink) {
            window.originalShowJoinGroupDialogFromLink = window.showJoinGroupDialogFromLink;
        }

        if (window.joinGroup) {
            window.originalJoinGroup = window.joinGroup;
        }

        if (window.confirmAddMembers) {
            window.originalConfirmAddMembers = window.confirmAddMembers;
        }

        // Переопределяем обработку приглашений по ссылке
        window.showJoinGroupDialogFromLink = (groupId) => {
            this.processGroupInviteByLink(groupId);
        };

        // Переопределяем вступление в группу
        window.joinGroup = (groupId, groupName) => {
            this.processGroupJoin(groupId, groupName);
        };

        // Переопределяем добавление участников в группу
        window.confirmAddMembers = () => {
            this.processAddMembersToGroup();
        };
    }

    // Мониторинг приглашений в группы
    monitorGroupInvites() {
        // Слушаем сообщения с приглашениями
        if (typeof database !== 'undefined') {
            database.ref('messages').orderByChild('isGroupInvite').equalTo(true).on('child_added', (snapshot) => {
                const message = snapshot.val();
                if (message.receiverId === userId && !message.processed) {
                    this.handleNewGroupInvite(message);
                }
            });
        }
    }

    // Обработка нового приглашения
    handleNewGroupInvite(inviteMessage) {
        const { senderId, groupName, groupLink, timestamp } = inviteMessage;
        
        // Проверяем настройки приватности
        if (!this.canUserAddMe(senderId)) {
            this.addPendingInvite({
                id: inviteMessage.id,
                groupName,
                groupLink,
                senderId,
                senderName: inviteMessage.senderName,
                timestamp,
                status: 'pending'
            });
            
            // Показываем уведомление о ожидающем приглашении
            if (this.settings.showGroupInvites) {
                this.showInviteNotification(inviteMessage);
            }
            
            // Помечаем сообщение как обработанное
            database.ref('messages/' + inviteMessage.id).update({
                processed: true
            });
            
            return false;
        }
        
        return true;
    }

    // Обработка приглашения по ссылке
    processGroupInviteByLink(groupId) {
        database.ref('groups/' + groupId).once('value').then((snapshot) => {
            if (!snapshot.exists()) {
                this.showNotification('Группа не найдена');
                return;
            }

            const group = snapshot.val();
            const creatorId = group.creator;

            if (!this.canUserAddMe(creatorId)) {
                this.showApprovalRequiredModal(group, groupId);
                return;
            }

            // Если можно добавлять - продолжаем стандартную обработку
            if (window.originalShowJoinGroupDialogFromLink) {
                window.originalShowJoinGroupDialogFromLink(groupId);
            }
        });
    }

    // Обработка вступления в группу
    processGroupJoin(groupId, groupName) {
        // Проверяем настройки приватности
        database.ref('groups/' + groupId).once('value').then((snapshot) => {
            if (!snapshot.exists()) {
                this.showNotification('Группа не найдена');
                return;
            }

            const group = snapshot.val();
            const creatorId = group.creator;

            if (!this.canUserAddMe(creatorId)) {
                this.showNotification('❌ Вы не можете вступить в эту группу согласно вашим настройкам приватности');
                return;
            }

            // Если можно вступать - продолжаем
            if (window.originalJoinGroup) {
                window.originalJoinGroup(groupId, groupName);
            }
        });
    }

    // Обработка добавления участников в группу
    processAddMembersToGroup() {
        if (!currentGroupForInvite) {
            this.showNotification('Ошибка: группа не выбрана');
            return;
        }

        const selectedMembers = Array.from(selectedMembersSet);
        if (selectedMembers.length === 0) {
            this.showNotification("Выберите хотя бы одного участника");
            return;
        }

        // Проверяем настройки приватности для каждого пользователя
        database.ref('groups/' + currentGroupForInvite).once('value').then((snapshot) => {
            if (!snapshot.exists()) {
                this.showNotification("Группа не найдена");
                return;
            }

            const group = snapshot.val();
            const currentUserIsAdmin = group.members && group.members[userId]?.role === 'admin';

            // Если текущий пользователь не админ, проверяем его настройки
            if (!currentUserIsAdmin) {
                this.showNotification('❌ Только администраторы могут добавлять участников');
                return;
            }

            const blockedUsers = [];
            const allowedUsers = [];

            // Проверяем каждого выбранного пользователя
            selectedMembers.forEach(userId => {
                database.ref('profiles/' + userId).once('value').then((userSnapshot) => {
                    if (userSnapshot.exists()) {
                        const user = userSnapshot.val();
                        if (!this.canUserAddMe(userId)) {
                            blockedUsers.push(user.name || 'Пользователь');
                        } else {
                            allowedUsers.push(userId);
                        }
                    }
                });
            });

            // Если есть заблокированные пользователи, показываем предупреждение
            if (blockedUsers.length > 0) {
                this.showBlockedUsersWarning(blockedUsers, allowedUsers, group);
            } else {
                // Все пользователи могут быть добавлены
                if (window.originalConfirmAddMembers) {
                    window.originalConfirmAddMembers();
                }
            }
        });
    }

    // Показ предупреждения о заблокированных пользователях
    showBlockedUsersWarning(blockedUsers, allowedUsers, group) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <h3 style="margin-bottom: 15px; text-align: center;">
                    <i class="fas fa-shield-alt"></i> Ограничения приватности
                </h3>
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="font-size: 48px; color: #ffa726; margin-bottom: 10px;">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div style="font-size: 14px; margin-bottom: 15px;">
                        Некоторые пользователи не могут быть добавлены из-за их настроек приватности:
                    </div>
                    <div style="background: rgba(255, 167, 38, 0.1); padding: 10px; border-radius: 8px; margin-bottom: 15px;">
                        <strong>${blockedUsers.join(', ')}</strong>
                    </div>
                    <div style="font-size: 12px; opacity: 0.7;">
                        Эти пользователи ограничили кто может добавлять их в группы
                    </div>
                </div>
                <div class="modal-buttons">
                    <button class="modal-btn primary" id="addAllowedUsersBtn">
                        <i class="fas fa-user-plus"></i> Добавить остальных (${allowedUsers.length})
                    </button>
                    <button class="modal-btn secondary" id="cancelAddUsersBtn">Отмена</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('addAllowedUsersBtn').addEventListener('click', () => {
            // Обновляем selectedMembersSet только разрешенными пользователями
            selectedMembersSet.clear();
            allowedUsers.forEach(userId => selectedMembersSet.add(userId));
            
            // Обновляем UI
            this.updateSelectedMembersUI();
            
            // Продолжаем добавление
            if (window.originalConfirmAddMembers) {
                window.originalConfirmAddMembers();
            }
            
            modal.remove();
        });

        document.getElementById('cancelAddUsersBtn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Обновление UI выбранных участников
    updateSelectedMembersUI() {
        const selectedCountSpan = document.getElementById('selectedCount');
        const selectedMembersList = document.getElementById('selectedMembersList');
        const selectedMembersContainer = document.getElementById('selectedMembers');
        const confirmBtn = document.getElementById('confirmAddMembersBtn');

        if (selectedCountSpan) {
            selectedCountSpan.textContent = selectedMembersSet.size;
        }

        if (selectedMembersList) {
            selectedMembersList.innerHTML = '';
            selectedMembersSet.forEach(userId => {
                // Здесь нужно обновить список выбранных пользователей
                // Это упрощенная версия - в реальности нужно пересоздать элементы
            });
        }

        if (selectedMembersContainer) {
            selectedMembersContainer.style.display = selectedMembersSet.size > 0 ? 'block' : 'none';
        }

        if (confirmBtn) {
            confirmBtn.disabled = selectedMembersSet.size === 0;
        }
    }

    // Проверка может ли пользователь добавить меня в группу
    canUserAddMe(senderId) {
        // Если отправитель - это я сам, всегда разрешаем
        if (senderId === userId) return true;

        switch (this.settings.whoCanAddMe) {
            case 'everyone':
                return true;
                
            case 'contacts':
                return this.isContact(senderId);
                
            case 'nobody':
                return false;
                
            default:
                return true;
        }
    }

    // Проверка является ли пользователь контактом
    isContact(userId) {
        // Используем систему контактов если доступна
        if (this.contactsSystem && typeof this.contactsSystem.isContact === 'function') {
            return this.contactsSystem.isContact(userId);
        }
        
        // Альтернативная проверка через localStorage
        try {
            const contacts = JSON.parse(localStorage.getItem('quantumContacts') || '{}');
            return !!contacts[userId];
        } catch (e) {
            return false;
        }
    }

    // Показ модального окна требующего подтверждения
    showApprovalRequiredModal(group, groupId) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <h3 style="margin-bottom: 15px; text-align: center;">
                    <i class="fas fa-shield-alt"></i> Требуется подтверждение
                </h3>
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="font-size: 48px; color: #4facfe; margin-bottom: 10px;">
                        <i class="fas fa-user-clock"></i>
                    </div>
                    <div style="font-size: 16px; font-weight: bold; margin-bottom: 10px;">${group.name}</div>
                    <div style="font-size: 14px; opacity: 0.7; margin-bottom: 15px;">
                        Вас пригласили в группу, но ваши настройки приватности требуют подтверждения
                    </div>
                </div>
                <div style="background: rgba(255, 107, 107, 0.1); padding: 12px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #ff6b6b;">
                    <div style="font-size: 12px; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-info-circle"></i>
                        <span>Вы можете изменить эти настройки в разделе Приватность → Контроль групп</span>
                    </div>
                </div>
                <div class="modal-buttons">
                    <button class="modal-btn primary" id="approveJoinRequestBtn">
                        <i class="fas fa-check"></i> Запросить доступ
                    </button>
                    <button class="modal-btn secondary" id="cancelJoinRequestBtn">Отмена</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('approveJoinRequestBtn').addEventListener('click', () => {
            this.addPendingInvite({
                id: 'manual_' + Date.now(),
                groupName: group.name,
                groupLink: `?join_group=${groupId}`,
                senderId: group.creator,
                senderName: group.creatorName,
                timestamp: Date.now(),
                status: 'pending_approval'
            });
            
            this.showNotification('Запрос на вступление отправлен');
            modal.remove();
        });

        document.getElementById('cancelJoinRequestBtn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Добавление приглашения в ожидающие
    addPendingInvite(invite) {
        // Проверяем нет ли уже такого приглашения
        const existingIndex = this.pendingInvites.findIndex(i => i.groupLink === invite.groupLink);
        
        if (existingIndex === -1) {
            this.pendingInvites.push(invite);
            this.saveSettings();
            this.updatePendingInvitesBadge();
        }
    }

    // Показ модального окна ожидающих приглашений
    showPendingInvitesModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <h3 style="margin-bottom: 15px; text-align: center;">
                    <i class="fas fa-clock"></i> Ожидающие приглашения
                    ${this.pendingInvites.length > 0 ? `<span style="background: #ff6b6b; color: white; border-radius: 10px; padding: 2px 8px; font-size: 12px; margin-left: 8px;">${this.pendingInvites.length}</span>` : ''}
                </h3>
                
                <div id="pendingInvitesList" style="max-height: 300px; overflow-y: auto; margin-bottom: 20px;">
                    ${this.renderPendingInvitesList()}
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn secondary" id="closePendingInvitesBtn">Закрыть</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Обработчики для кнопок действий
        this.attachPendingInvitesHandlers();

        document.getElementById('closePendingInvitesBtn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Отображение списка ожидающих приглашений
    renderPendingInvitesList() {
        if (this.pendingInvites.length === 0) {
            return `
                <div class="empty-chat" style="padding: 40px 20px;">
                    <i class="fas fa-inbox" style="font-size: 48px; opacity: 0.3; margin-bottom: 15px;"></i>
                    <p>Нет ожидающих приглашений</p>
                    <p style="font-size: 14px; margin-top: 10px; opacity: 0.7;">Все приглашения в группы будут отображаться здесь</p>
                </div>
            `;
        }

        return this.pendingInvites.map(invite => `
            <div class="pending-invite-item" data-invite-id="${invite.id}">
                <div class="invite-header">
                    <div class="invite-group-name">${invite.groupName}</div>
                    <div class="invite-actions">
                        <button class="invite-action-btn accept-btn" title="Принять приглашение">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="invite-action-btn reject-btn" title="Отклонить приглашение">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="invite-details">
                    <div class="invite-sender">
                        <i class="fas fa-user"></i> От: ${invite.senderName}
                    </div>
                    <div class="invite-time">
                        <i class="fas fa-clock"></i> ${new Date(invite.timestamp).toLocaleString()}
                    </div>
                </div>
                <div class="invite-status">
                    <span class="status-badge ${invite.status}">${this.getStatusText(invite.status)}</span>
                </div>
            </div>
        `).join('');
    }

    // Прикрепление обработчиков для ожидающих приглашений
    attachPendingInvitesHandlers() {
        document.querySelectorAll('.accept-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const inviteItem = e.target.closest('.pending-invite-item');
                const inviteId = inviteItem.dataset.inviteId;
                this.acceptPendingInvite(inviteId);
            });
        });

        document.querySelectorAll('.reject-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const inviteItem = e.target.closest('.pending-invite-item');
                const inviteId = inviteItem.dataset.inviteId;
                this.rejectPendingInvite(inviteId);
            });
        });
    }

    // Принятие ожидающего приглашения
    acceptPendingInvite(inviteId) {
        const inviteIndex = this.pendingInvites.findIndex(invite => invite.id === inviteId);
        if (inviteIndex === -1) return;

        const invite = this.pendingInvites[inviteIndex];
        
        // Обновляем статус
        this.pendingInvites[inviteIndex].status = 'accepted';
        this.saveSettings();

        // Вступаем в группу
        const groupId = this.extractGroupIdFromLink(invite.groupLink);
        if (groupId && window.originalJoinGroup) {
            window.originalJoinGroup(groupId, invite.groupName);
        }

        // Удаляем из списка ожидающих
        this.pendingInvites.splice(inviteIndex, 1);
        this.saveSettings();
        this.updatePendingInvitesBadge();

        this.showNotification(`Вы вступили в группу "${invite.groupName}"`);
    }

    // Отклонение ожидающего приглашения
    rejectPendingInvite(inviteId) {
        const inviteIndex = this.pendingInvites.findIndex(invite => invite.id === inviteId);
        if (inviteIndex === -1) return;

        const invite = this.pendingInvites[inviteIndex];
        this.pendingInvites.splice(inviteIndex, 1);
        this.saveSettings();
        this.updatePendingInvitesBadge();

        this.showNotification(`Приглашение в группу "${invite.groupName}" отклонено`);
    }

    // Показ модального окна заблокированных групп
    showBlockedGroupsModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <h3 style="margin-bottom: 15px; text-align: center;">
                    <i class="fas fa-ban"></i> Заблокированные группы
                </h3>
                
                <div id="blockedGroupsList" style="max-height: 300px; overflow-y: auto; margin-bottom: 20px;">
                    ${this.renderBlockedGroupsList()}
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn secondary" id="closeBlockedGroupsBtn">Закрыть</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('closeBlockedGroupsBtn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Отображение списка заблокированных групп
    renderBlockedGroupsList() {
        if (this.settings.blockedGroups.length === 0) {
            return `
                <div class="empty-chat" style="padding: 40px 20px;">
                    <i class="fas fa-shield-alt" style="font-size: 48px; opacity: 0.3; margin-bottom: 15px;"></i>
                    <p>Нет заблокированных групп</p>
                    <p style="font-size: 14px; margin-top: 10px; opacity: 0.7;">Здесь будут отображаться группы, которые вы заблокировали</p>
                </div>
            `;
        }

        return this.settings.blockedGroups.map(group => `
            <div class="blocked-group-item">
                <div class="group-name">${group.name}</div>
                <button class="unblock-btn" data-group-id="${group.id}">
                    <i class="fas fa-lock-open"></i> Разблокировать
                </button>
            </div>
        `).join('');
    }

    // Извлечение ID группы из ссылки
    extractGroupIdFromLink(inviteLink) {
        try {
            const url = new URL(inviteLink, window.location.href);
            return url.searchParams.get('join_group');
        } catch (e) {
            // Если это короткая ссылка, извлекаем из пути
            const match = inviteLink.match(/join_group=([^&]+)/);
            return match ? match[1] : null;
        }
    }

    // Обновление бейджа ожидающих приглашений
    updatePendingInvitesBadge() {
        const badge = document.querySelector('#managePendingInvitesBtn span');
        const count = this.pendingInvites.length;

        if (badge) {
            if (count > 0) {
                badge.textContent = count;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    // Получение текста статуса
    getStatusText(status) {
        const statusMap = {
            'pending': 'Ожидание',
            'pending_approval': 'Требует подтверждения',
            'accepted': 'Принято',
            'rejected': 'Отклонено'
        };
        return statusMap[status] || status;
    }

    // Показ уведомления о приглашении
    showInviteNotification(inviteMessage) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Новое приглашение в группу', {
                body: `Вас пригласили в группу "${inviteMessage.groupName}"`,
                icon: '/icons/icon-192x192.png',
                tag: 'group-invite'
            });
        }

        // Встроенное уведомление в интерфейсе
        this.showNotification(`📩 Новое приглашение в группу: ${inviteMessage.groupName}`);
    }

    // Вспомогательная функция показа уведомлений
    showNotification(message) {
        if (window.showNotification) {
            window.showNotification(message);
        } else {
            // Создаем простое уведомление
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                top: 70px;
                right: 20px;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 10px 15px;
                border-radius: 8px;
                z-index: 1000;
                animation: slideIn 0.3s ease;
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 3000);
        }
    }
}

// Стили для системы контроля приватности групп
const groupPrivacyStyles = `
<style>
.pending-invite-item {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--border-color);
    border-radius: 10px;
    padding: 15px;
    margin-bottom: 10px;
    transition: all 0.3s ease;
}

.pending-invite-item:hover {
    background: rgba(255, 255, 255, 0.08);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.invite-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.invite-group-name {
    font-weight: bold;
    font-size: 14px;
    color: var(--text-color);
}

.invite-actions {
    display: flex;
    gap: 5px;
}

.invite-action-btn {
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    transition: all 0.2s ease;
}

.invite-action-btn.accept-btn {
    background: rgba(0, 184, 148, 0.2);
    color: #00b894;
}

.invite-action-btn.reject-btn {
    background: rgba(255, 107, 107, 0.2);
    color: #ff6b6b;
}

.invite-action-btn:hover {
    transform: scale(1.1);
    opacity: 0.9;
}

.invite-details {
    font-size: 12px;
    opacity: 0.7;
    margin-bottom: 8px;
}

.invite-details div {
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 6px;
}

.invite-status {
    display: flex;
    justify-content: flex-end;
}

.status-badge {
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 10px;
    font-weight: 500;
    text-transform: uppercase;
}

.status-badge.pending {
    background: rgba(255, 167, 38, 0.2);
    color: #ffa726;
}

.status-badge.pending_approval {
    background: rgba(79, 172, 254, 0.2);
    color: #4facfe;
}

.status-badge.accepted {
    background: rgba(0, 184, 148, 0.2);
    color: #00b894;
}

.status-badge.rejected {
    background: rgba(255, 107, 107, 0.2);
    color: #ff6b6b;
}

.blocked-group-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 8px;
    margin-bottom: 8px;
}

.unblock-btn {
    padding: 6px 12px;
    background: rgba(0, 184, 148, 0.2);
    color: #00b894;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.2s ease;
}

.unblock-btn:hover {
    background: rgba(0, 184, 148, 0.3);
}

.light-theme .pending-invite-item {
    background: rgba(0, 0, 0, 0.05);
}

.light-theme .pending-invite-item:hover {
    background: rgba(0, 0, 0, 0.08);
}

.light-theme .blocked-group-item {
    background: rgba(0, 0, 0, 0.05);
}

/* Адаптивность */
@media (max-width: 480px) {
    .invite-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }
    
    .invite-actions {
        align-self: flex-end;
    }
    
    .pending-invite-item {
        padding: 12px;
    }
    
    .blocked-group-item {
        flex-direction: column;
        gap: 10px;
        align-items: flex-start;
    }
    
    .unblock-btn {
        align-self: flex-end;
    }
}
</style>
`;

// Добавляем стили в документ
document.head.insertAdjacentHTML('beforeend', groupPrivacyStyles);

// Инициализация системы
let groupPrivacyControls;

document.addEventListener('DOMContentLoaded', function() {
    // Ждем инициализации Firebase и пользователя
    const checkInit = setInterval(() => {
        if (typeof database !== 'undefined' && typeof userId !== 'undefined' && userId) {
            clearInterval(checkInit);
            groupPrivacyControls = new GroupPrivacyControls();
            console.log('✅ Система контроля приватности групп загружена');
        }
    }, 100);
});

// Глобальные функции для доступа из других модулей
window.getGroupPrivacySettings = function() {
    return groupPrivacyControls ? groupPrivacyControls.settings : null;
};

window.canUserAddMeToGroup = function(senderId) {
    return groupPrivacyControls ? groupPrivacyControls.canUserAddMe(senderId) : true;
};

window.showGroupPrivacySettings = function() {
    if (groupPrivacyControls) {
        groupPrivacyControls.showGroupPrivacyModal();
    }
};

console.log('✅ Group Privacy Controls system loaded successfully');