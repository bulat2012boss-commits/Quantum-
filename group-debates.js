// group-debates-v0.01.js - Функция дебатов для групп Quantum Messenger (ИСПРАВЛЕННАЯ)

// Глобальные переменные для дебатов
let currentDebate = null;
let debatesListener = null;

// Инициализация дебатов
function initDebates() {
    console.log("Дебаты v0.01 инициализированы");
    
    // Добавляем обработчик для обновления меню группы
    setTimeout(() => {
        addDebateMenuItem();
    }, 2000);
}

// Добавление пункта "Дебаты" в меню группы
function addDebateMenuItem() {
    // Проверяем, существует ли уже пункт
    if (document.getElementById('debateMenuItem')) {
        return;
    }
    
    // Ждем пока загрузится меню группы
    const checkMenu = setInterval(() => {
        const groupMenuContent = document.getElementById('groupMenuContent');
        
        if (groupMenuContent) {
            clearInterval(checkMenu);
            
            // Создаем пункт меню
            const debateMenuItem = document.createElement('div');
            debateMenuItem.className = 'chat-menu-item';
            debateMenuItem.id = 'debateMenuItem';
            debateMenuItem.innerHTML = '<i class="fas fa-comments"></i> Дебаты';
            
            // Находим кнопку очистки чата
            const clearGroupChatBtn = document.getElementById('clearGroupChatBtn');
            
            if (clearGroupChatBtn) {
                // Вставляем перед кнопкой очистки
                groupMenuContent.insertBefore(debateMenuItem, clearGroupChatBtn);
                
                // Обработчик клика
                debateMenuItem.addEventListener('click', (e) => {
                    e.stopPropagation();
                    document.getElementById('groupMenuContent').classList.remove('active');
                    setTimeout(() => {
                        showDebateMenu();
                    }, 100);
                });
                
                console.log("Пункт 'Дебаты' добавлен в меню группы");
            }
        }
    }, 500);
}

// Показ меню дебатов
function showDebateMenu() {
    console.log("Показываем меню дебатов");
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'debateMenuModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="
            background: var(--primary-bg);
            padding: 20px;
            border-radius: 12px;
            width: 90%;
            max-width: 400px;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            border: 1px solid var(--border-color);
        ">
            <h3 style="margin-bottom: 15px; text-align: center;">🎤 Дебаты группы</h3>
            
            <div id="currentDebateSection" style="margin-bottom: 20px; display: none;">
                <div style="background: var(--other-msg-bg); padding: 15px; border-radius: 10px; margin-bottom: 15px;">
                    <h4 style="margin-bottom: 8px; color: #4facfe;">Активный дебат</h4>
                    <div id="debateTitle" style="font-weight: bold; margin-bottom: 5px;"></div>
                    <div id="debateStatus" style="font-size: 12px; opacity: 0.7;"></div>
                </div>
                <button class="debate-action-btn" id="openDebateBtn" style="
                    width: 100%; 
                    margin-bottom: 10px; 
                    padding: 12px;
                    background: linear-gradient(to right, #4facfe, #00f2fe);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                ">
                    <i class="fas fa-vote-yea"></i> Участвовать в дебате
                </button>
                ${currentGroupRole === 'admin' ? `
                <button class="debate-action-btn" id="endDebateBtn" style="
                    width: 100%; 
                    margin-bottom: 10px; 
                    padding: 12px;
                    background: linear-gradient(to right, #ff6b6b, #ff8e8e);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                ">
                    <i class="fas fa-stop"></i> Завершить дебат
                </button>
                ` : ''}
            </div>
            
            <div id="noDebateSection" style="margin-bottom: 20px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 10px; color: #4facfe;">
                    <i class="fas fa-comments"></i>
                </div>
                <p>Нет активных дебатов</p>
                ${currentGroupRole === 'admin' ? `
                <button class="debate-action-btn" id="createDebateBtn" style="
                    width: 100%; 
                    margin-top: 15px;
                    padding: 12px;
                    background: linear-gradient(to right, #4facfe, #00f2fe);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                ">
                    <i class="fas fa-plus"></i> Создать дебаты
                </button>
                ` : '<p style="font-size: 12px; opacity: 0.7;">Ожидайте создания дебатов администратором</p>'}
            </div>
            
            <div style="margin-top: 20px; text-align: center;">
                <button id="closeDebateMenuBtn" style="
                    padding: 10px 20px;
                    background: var(--other-msg-bg);
                    color: var(--text-color);
                    border: 1px solid var(--border-color);
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 14px;
                ">Закрыть</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Проверяем наличие активного дебата
    checkActiveDebate();
    
    // Обработчики кнопок
    if (currentGroupRole === 'admin') {
        const createBtn = document.getElementById('createDebateBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                document.body.removeChild(modal);
                setTimeout(() => {
                    showCreateDebateModal();
                }, 100);
            });
        }
        
        const endBtn = document.getElementById('endDebateBtn');
        if (endBtn) {
            endBtn.addEventListener('click', () => {
                endDebate();
                document.body.removeChild(modal);
            });
        }
    }
    
    const openBtn = document.getElementById('openDebateBtn');
    if (openBtn) {
        openBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
            setTimeout(() => {
                openDebate();
            }, 100);
        });
    }
    
    document.getElementById('closeDebateMenuBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Проверка активного дебата
function checkActiveDebate() {
    if (!currentGroupId) return;
    
    console.log("Проверяем активный дебат для группы:", currentGroupId);
    
    database.ref(`debates/${currentGroupId}`).once('value').then((snapshot) => {
        const section = document.getElementById('currentDebateSection');
        const noSection = document.getElementById('noDebateSection');
        
        if (snapshot.exists()) {
            currentDebate = snapshot.val();
            console.log("Найден активный дебат:", currentDebate.title);
            
            if (section) section.style.display = 'block';
            if (noSection) noSection.style.display = 'none';
            
            if (section) {
                const titleEl = document.getElementById('debateTitle');
                const statusEl = document.getElementById('debateStatus');
                
                if (titleEl) titleEl.textContent = currentDebate.title;
                if (statusEl) statusEl.textContent = 
                    `${currentDebate.votesFor + currentDebate.votesAgainst} голосов • ${getDebateTimeLeft(currentDebate.endTime)}`;
            }
            
            // Добавляем бейдж в заголовок группы
            addDebateBadge();
        } else {
            currentDebate = null;
            console.log("Активных дебатов нет");
            
            if (section) section.style.display = 'none';
            if (noSection) noSection.style.display = 'block';
            
            // Убираем бейдж
            removeDebateBadge();
        }
    }).catch((error) => {
        console.error("Ошибка проверки дебата:", error);
    });
}

// Добавление бейджа дебатов в заголовок группы
function addDebateBadge() {
    console.log("Добавляем бейдж дебатов");
    
    // Сначала убираем старый бейдж
    removeDebateBadge();
    
    // Ждем пока появится заголовок группы
    setTimeout(() => {
        const groupNameElement = document.getElementById('groupChatName');
        
        if (groupNameElement) {
            const badge = document.createElement('span');
            badge.id = 'debateBadge';
            badge.innerHTML = ' <i class="fas fa-comments" style="color: #4facfe; font-size: 14px;"></i>';
            badge.title = 'Идут дебаты! Нажмите для участия';
            badge.style.cssText = `
                cursor: pointer;
                animation: pulse 2s infinite;
                display: inline-block;
                vertical-align: middle;
            `;
            
            badge.addEventListener('click', (e) => {
                e.stopPropagation();
                showDebateMenu();
            });
            
            groupNameElement.appendChild(badge);
            console.log("Бейдж дебатов добавлен");
        }
    }, 500);
}

// Удаление бейджа дебатов
function removeDebateBadge() {
    const badge = document.getElementById('debateBadge');
    if (badge && badge.parentNode) {
        badge.parentNode.removeChild(badge);
    }
}

// Получение оставшегося времени дебата
function getDebateTimeLeft(endTime) {
    const now = Date.now();
    const timeLeft = endTime - now;
    
    if (timeLeft <= 0) return 'Завершён';
    
    const hours = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
        return `Осталось: ${hours}ч ${minutes}м`;
    } else {
        return `Осталось: ${minutes} минут`;
    }
}

// Создание модального окна для создания дебата
function showCreateDebateModal() {
    console.log("Создание дебата");
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'createDebateModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="
            background: var(--primary-bg);
            padding: 20px;
            border-radius: 12px;
            width: 90%;
            max-width: 400px;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            border: 1px solid var(--border-color);
        ">
            <h3 style="margin-bottom: 15px; text-align: center;">🎤 Создание дебатов</h3>
            
            <div style="margin-bottom: 15px;">
                <input type="text" id="debateTitleInput" placeholder="Тема дебатов" style="
                    width: 100%; 
                    padding: 12px;
                    margin-bottom: 10px;
                    border-radius: 8px;
                    border: 1px solid var(--border-color);
                    background: var(--input-bg);
                    color: var(--input-color);
                    font-size: 16px;
                ">
                
                <div style="margin-bottom: 10px;">
                    <label style="display: block; margin-bottom: 5px; font-size: 14px; color: #4CAF50;">
                        <i class="fas fa-thumbs-up"></i> Сторона "ЗА":
                    </label>
                    <input type="text" id="debateForInput" placeholder="Аргументы ЗА" style="
                        width: 100%; 
                        padding: 12px;
                        border-radius: 8px;
                        border: 1px solid var(--border-color);
                        background: var(--input-bg);
                        color: var(--input-color);
                        font-size: 16px;
                    ">
                </div>
                
                <div style="margin-bottom: 10px;">
                    <label style="display: block; margin-bottom: 5px; font-size: 14px; color: #F44336;">
                        <i class="fas fa-thumbs-down"></i> Сторона "ПРОТИВ":
                    </label>
                    <input type="text" id="debateAgainstInput" placeholder="Аргументы ПРОТИВ" style="
                        width: 100%; 
                        padding: 12px;
                        border-radius: 8px;
                        border: 1px solid var(--border-color);
                        background: var(--input-bg);
                        color: var(--input-color);
                        font-size: 16px;
                    ">
                </div>
                
                <div style="margin-bottom: 10px;">
                    <label style="display: block; margin-bottom: 5px; font-size: 14px;">
                        <i class="fas fa-clock"></i> Длительность дебатов:
                    </label>
                    <select id="debateDuration" style="
                        width: 100%; 
                        padding: 12px;
                        border-radius: 8px;
                        border: 1px solid var(--border-color);
                        background: var(--input-bg);
                        color: var(--input-color);
                        font-size: 16px;
                    ">
                        <option value="3600000">1 час</option>
                        <option value="10800000" selected>3 часа</option>
                        <option value="21600000">6 часов</option>
                        <option value="43200000">12 часов</option>
                        <option value="86400000">24 часа</option>
                    </select>
                </div>
            </div>
            
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button id="confirmCreateDebateBtn" style="
                    flex: 1;
                    padding: 12px;
                    background: linear-gradient(to right, #4facfe, #00f2fe);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                    font-weight: bold;
                ">
                    <i class="fas fa-plus"></i> Создать
                </button>
                
                <button id="cancelCreateDebateBtn" style="
                    flex: 1;
                    padding: 12px;
                    background: var(--other-msg-bg);
                    color: var(--text-color);
                    border: 1px solid var(--border-color);
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                ">
                    Отмена
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Фокус на поле ввода темы
    setTimeout(() => {
        document.getElementById('debateTitleInput').focus();
    }, 100);
    
    // Обработчики кнопок
    document.getElementById('confirmCreateDebateBtn').addEventListener('click', createDebate);
    document.getElementById('cancelCreateDebateBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Создание дебата
function createDebate() {
    const title = document.getElementById('debateTitleInput').value.trim();
    const forText = document.getElementById('debateForInput').value.trim();
    const againstText = document.getElementById('debateAgainstInput').value.trim();
    const duration = parseInt(document.getElementById('debateDuration').value);
    
    if (!title || !forText || !againstText) {
        showNotification("Заполните все поля");
        return;
    }
    
    const debateId = `debate_${Date.now()}`;
    const startTime = Date.now();
    const endTime = startTime + duration;
    
    const debateData = {
        id: debateId,
        groupId: currentGroupId,
        title: title,
        for: forText,
        against: againstText,
        createdBy: userId,
        createdByName: currentUser,
        startTime: startTime,
        endTime: endTime,
        votesFor: 0,
        votesAgainst: 0,
        voters: {},
        status: 'active'
    };
    
    console.log("Создаем дебат:", debateData);
    
    database.ref(`debates/${currentGroupId}`).set(debateData)
        .then(() => {
            showNotification("🎤 Дебаты начались!");
            document.body.removeChild(document.getElementById('createDebateModal'));
            
            // Отправляем системное сообщение
            sendDebateSystemMessage(debateData);
            
            // Открываем дебаты
            setTimeout(() => {
                openDebate();
            }, 500);
        })
        .catch((error) => {
            console.error("Ошибка создания дебата:", error);
            showNotification("Ошибка создания дебата");
        });
}

// Отправка системного сообщения о начале дебатов
function sendDebateSystemMessage(debateData) {
    const messageId = database.ref('groupMessages').push().key;
    const timestamp = Date.now();
    
    const messageData = {
        id: messageId,
        text: `🎤 НАЧИНАЮТСЯ ДЕБАТЫ: "${debateData.title}"\n🗳️ Проголосуйте за или против!`,
        senderId: 'system',
        senderName: 'Система',
        groupId: currentGroupId,
        groupName: currentGroupName,
        timestamp: timestamp,
        isSystem: true,
        isDebateAnnouncement: true,
        debateId: debateData.id,
        debateTitle: debateData.title
    };
    
    database.ref('groupMessages/' + messageId).set(messageData)
        .then(() => {
            console.log("Системное сообщение отправлено");
        });
}

// Открытие дебата
function openDebate() {
    console.log("Открываем дебат");
    
    if (!currentGroupId) {
        showNotification("Группа не выбрана");
        return;
    }
    
    // Получаем данные дебата
    database.ref(`debates/${currentGroupId}`).once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            showNotification("Дебаты завершены или не найдены");
            return;
        }
        
        const debate = snapshot.val();
        currentDebate = debate;
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'debateModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
        `;
        
        const timeLeft = getDebateTimeLeft(debate.endTime);
        const totalVotes = debate.votesFor + debate.votesAgainst;
        const forPercent = totalVotes > 0 ? Math.round((debate.votesFor / totalVotes) * 100) : 0;
        const againstPercent = totalVotes > 0 ? Math.round((debate.votesAgainst / totalVotes) * 100) : 0;
        
        // Проверяем, голосовал ли уже пользователь
        const userVote = debate.voters ? debate.voters[userId] : null;
        const hasVoted = !!userVote;
        const userVoteFor = userVote === 'for';
        
        modal.innerHTML = `
            <div class="modal-content" style="
                background: var(--primary-bg);
                padding: 20px;
                border-radius: 12px;
                width: 95%;
                max-width: 500px;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                border: 1px solid var(--border-color);
            ">
                <h3 style="margin-bottom: 10px; text-align: center; color: #4facfe;">
                    <i class="fas fa-comments"></i> ДЕБАТЫ
                </h3>
                
                <div style="text-align: center; margin-bottom: 15px;">
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 5px; padding: 0 10px;">${debate.title}</div>
                    <div style="font-size: 12px; opacity: 0.7; background: var(--other-msg-bg); padding: 5px 10px; border-radius: 10px; display: inline-block;">
                        <i class="fas fa-clock"></i> ${timeLeft} • <i class="fas fa-users"></i> ${totalVotes} голосов
                    </div>
                </div>
                
                <div style="background: var(--other-msg-bg); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                    <div style="font-weight: bold; margin-bottom: 10px; color: #4facfe; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-balance-scale"></i> Тема для обсуждения:
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
                            <div style="width: 24px; height: 24px; background: #4CAF50; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">ЗА</div>
                            <div style="font-weight: bold; color: #4CAF50;">ЗА:</div>
                        </div>
                        <div style="padding-left: 34px; font-size: 14px; background: rgba(76, 175, 80, 0.1); padding: 10px; border-radius: 8px;">${debate.for}</div>
                    </div>
                    
                    <div style="margin-bottom: 10px;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
                            <div style="width: 24px; height: 24px; background: #F44336; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">ПРОТИВ</div>
                            <div style="font-weight: bold; color: #F44336;">ПРОТИВ:</div>
                        </div>
                        <div style="padding-left: 34px; font-size: 14px; background: rgba(244, 67, 54, 0.1); padding: 10px; border-radius: 8px;">${debate.against}</div>
                    </div>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
                        <div><i class="fas fa-chart-bar"></i> Результаты голосования:</div>
                        <div><i class="fas fa-users"></i> ${totalVotes} голосов</div>
                    </div>
                    
                    <div style="display: flex; height: 30px; border-radius: 15px; overflow: hidden; margin-bottom: 10px; border: 1px solid var(--border-color);">
                        <div style="background: #4CAF50; width: ${forPercent}%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px;">
                            ${forPercent}%
                        </div>
                        <div style="background: #F44336; width: ${againstPercent}%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px;">
                            ${againstPercent}%
                        </div>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; font-size: 14px;">
                        <div style="color: #4CAF50;"><i class="fas fa-thumbs-up"></i> ${debate.votesFor} за</div>
                        <div style="color: #F44336;"><i class="fas fa-thumbs-down"></i> ${debate.votesAgainst} против</div>
                    </div>
                </div>
                
                ${hasVoted ? `
                <div style="background: ${userVoteFor ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)'}; 
                     padding: 15px; 
                     border-radius: 10px; 
                     margin-bottom: 15px; 
                     text-align: center;
                     border: 2px solid ${userVoteFor ? '#4CAF50' : '#F44336'};
                ">
                    <i class="fas fa-check-circle" style="color: ${userVoteFor ? '#4CAF50' : '#F44336'}; font-size: 24px; margin-bottom: 5px;"></i>
                    <div style="font-weight: bold;">Вы проголосовали</div>
                    <div style="font-size: 18px; color: ${userVoteFor ? '#4CAF50' : '#F44336'};">${userVoteFor ? 'ЗА' : 'ПРОТИВ'}</div>
                    <div style="font-size: 12px; opacity: 0.7; margin-top: 5px;">Спасибо за участие в дебатах!</div>
                </div>
                ` : `
                <div style="margin-bottom: 15px;">
                    <div style="text-align: center; margin-bottom: 10px; font-weight: bold; font-size: 16px;">
                        <i class="fas fa-vote-yea"></i> Ваш голос:
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                        <button class="vote-btn vote-for" style="
                            padding: 15px;
                            background: #4CAF50;
                            color: white;
                            border: none;
                            border-radius: 10px;
                            cursor: pointer;
                            font-weight: bold;
                            font-size: 18px;
                            transition: all 0.3s;
                        ">
                            <i class="fas fa-thumbs-up"></i> ЗА
                        </button>
                        <button class="vote-btn vote-against" style="
                            padding: 15px;
                            background: #F44336;
                            color: white;
                            border: none;
                            border-radius: 10px;
                            cursor: pointer;
                            font-weight: bold;
                            font-size: 18px;
                            transition: all 0.3s;
                        ">
                            <i class="fas fa-thumbs-down"></i> ПРОТИВ
                        </button>
                    </div>
                </div>
                `}
                
                <div style="text-align: center; margin-top: 20px;">
                    <button id="closeDebateBtn" style="
                        padding: 10px 20px;
                        background: var(--other-msg-bg);
                        color: var(--text-color);
                        border: 1px solid var(--border-color);
                        border-radius: 8px;
                        cursor: pointer;
                        font-size: 14px;
                    "><i class="fas fa-times"></i> Закрыть</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Обработчики голосования
        if (!hasVoted) {
            const voteForBtn = document.querySelector('.vote-for');
            const voteAgainstBtn = document.querySelector('.vote-against');
            
            if (voteForBtn) {
                voteForBtn.addEventListener('click', () => {
                    voteInDebate('for');
                    document.body.removeChild(modal);
                });
                
                voteForBtn.addEventListener('mouseenter', () => {
                    voteForBtn.style.transform = 'translateY(-3px)';
                    voteForBtn.style.boxShadow = '0 5px 15px rgba(76, 175, 80, 0.4)';
                });
                
                voteForBtn.addEventListener('mouseleave', () => {
                    voteForBtn.style.transform = 'translateY(0)';
                    voteForBtn.style.boxShadow = 'none';
                });
            }
            
            if (voteAgainstBtn) {
                voteAgainstBtn.addEventListener('click', () => {
                    voteInDebate('against');
                    document.body.removeChild(modal);
                });
                
                voteAgainstBtn.addEventListener('mouseenter', () => {
                    voteAgainstBtn.style.transform = 'translateY(-3px)';
                    voteAgainstBtn.style.boxShadow = '0 5px 15px rgba(244, 67, 54, 0.4)';
                });
                
                voteAgainstBtn.addEventListener('mouseleave', () => {
                    voteAgainstBtn.style.transform = 'translateY(0)';
                    voteAgainstBtn.style.boxShadow = 'none';
                });
            }
        }
        
        document.getElementById('closeDebateBtn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
        
        // Запускаем таймер обновления времени
        startDebateTimer(debate.endTime, modal);
        
    }).catch((error) => {
        console.error("Ошибка загрузки дебата:", error);
        showNotification("Ошибка загрузки дебата");
    });
}

// Голосование в дебате
function voteInDebate(vote) {
    if (!currentGroupId || !currentDebate) return;
    
    console.log("Голосуем:", vote);
    
    const updates = {
        [`debates/${currentGroupId}/votes${vote === 'for' ? 'For' : 'Against'}`]: currentDebate[`votes${vote === 'for' ? 'For' : 'Against'}`] + 1,
        [`debates/${currentGroupId}/voters/${userId}`]: vote
    };
    
    database.ref().update(updates)
        .then(() => {
            showNotification(`🎉 Вы проголосовали ${vote === 'for' ? 'ЗА' : 'ПРОТИВ'}!`);
        })
        .catch((error) => {
            console.error("Ошибка голосования:", error);
            showNotification("Ошибка голосования");
        });
}

// Завершение дебата
function endDebate() {
    if (!currentGroupId || !currentDebate || currentGroupRole !== 'admin') return;
    
    if (confirm("Завершить дебаты досрочно? Результаты будут сохранены.")) {
        database.ref(`debates/${currentGroupId}`).update({
            status: 'ended',
            endTime: Date.now()
        })
        .then(() => {
            showNotification("🏁 Дебаты завершены!");
            
            // Отправляем итоговое сообщение
            sendDebateResultsMessage();
            
            // Убираем бейдж
            removeDebateBadge();
        })
        .catch((error) => {
            console.error("Ошибка завершения дебата:", error);
            showNotification("Ошибка завершения дебата");
        });
    }
}

// Отправка итогового сообщения о дебатах
function sendDebateResultsMessage() {
    if (!currentDebate) return;
    
    const totalVotes = currentDebate.votesFor + currentDebate.votesAgainst;
    const forPercent = totalVotes > 0 ? Math.round((currentDebate.votesFor / totalVotes) * 100) : 0;
    const winner = currentDebate.votesFor > currentDebate.votesAgainst ? 'ЗА' : 
                   currentDebate.votesFor < currentDebate.votesAgainst ? 'ПРОТИВ' : 'НИЧЬЯ';
    
    const messageId = database.ref('groupMessages').push().key;
    const timestamp = Date.now();
    
    const messageData = {
        id: messageId,
        text: `🏁 ДЕБАТЫ ЗАВЕРШЕНЫ: "${currentDebate.title}"\n\n🏆 ПОБЕДИТЕЛЬ: ${winner}\n✅ За: ${currentDebate.votesFor} (${forPercent}%)\n❌ Против: ${currentDebate.votesAgainst} (${100-forPercent}%)\n👥 Всего голосов: ${totalVotes}`,
        senderId: 'system',
        senderName: 'Система',
        groupId: currentGroupId,
        groupName: currentGroupName,
        timestamp: timestamp,
        isSystem: true,
        isDebateResults: true
    };
    
    database.ref('groupMessages/' + messageId).set(messageData);
}

// Таймер обновления времени в дебате
function startDebateTimer(endTime, modal) {
    const timerInterval = setInterval(() => {
        if (!modal || !document.body.contains(modal)) {
            clearInterval(timerInterval);
            return;
        }
        
        const timeLeft = getDebateTimeLeft(endTime);
        const timeElement = modal.querySelector('.modal-content > div:nth-child(2) > div:nth-child(2)');
        
        if (timeElement) {
            timeElement.textContent = `⏰ ${timeLeft} • 👥 ${currentDebate.votesFor + currentDebate.votesAgainst} голосов`;
        }
        
        // Проверяем завершение дебата
        if (Date.now() >= endTime) {
            clearInterval(timerInterval);
            if (modal && document.body.contains(modal)) {
                document.body.removeChild(modal);
                endDebate();
            }
        }
    }, 5000); // Обновляем каждые 5 секунд
}

// Инициализация при открытии группового чата
function initDebatesForGroup() {
    console.log("Инициализируем дебаты для группы:", currentGroupId);
    
    // Добавляем пункт в меню
    addDebateMenuItem();
    
    // Проверяем активный дебат
    setTimeout(() => {
        checkActiveDebate();
    }, 1000);
    
    // Слушаем изменения в дебате
    if (currentGroupId) {
        if (debatesListener) {
            database.ref(`debates/${currentGroupId}`).off('value', debatesListener);
        }
        
        debatesListener = database.ref(`debates/${currentGroupId}`).on('value', (snapshot) => {
            if (snapshot.exists()) {
                currentDebate = snapshot.val();
                
                // Проверяем завершение по времени
                if (currentDebate.status === 'active' && Date.now() >= currentDebate.endTime) {
                    console.log("Дебаты завершились по времени");
                    endDebate();
                } else {
                    addDebateBadge();
                }
            } else {
                currentDebate = null;
                removeDebateBadge();
            }
        });
    }
}

// Стили для дебатов
function addDebateStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { opacity: 0.6; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.1); }
            100% { opacity: 0.6; transform: scale(1); }
        }
        
        .debate-action-btn {
            transition: all 0.3s ease !important;
        }
        
        .debate-action-btn:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2) !important;
        }
        
        .vote-btn:hover {
            transform: translateY(-3px) !important;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3) !important;
        }
        
        #debateBadge {
            animation: pulse 1.5s infinite !important;
            cursor: pointer !important;
        }
        
        #debateBadge:hover {
            animation: none !important;
            opacity: 1 !important;
            transform: scale(1.2) !important;
        }
        
        /* Стиль для системного сообщения о дебатах */
        .debate-system-message {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
            color: white !important;
            border: 2px solid #4facfe !important;
            border-radius: 15px !important;
            padding: 15px !important;
            margin: 10px 0 !important;
            font-weight: bold !important;
        }
    `;
    document.head.appendChild(style);
}

// Главная функция инициализации
function initAllDebates() {
    console.log("=== ИНИЦИАЛИЗАЦИЯ ДЕБАТОВ v0.01 ===");
    
    // Добавляем стили
    addDebateStyles();
    
    // Запускаем инициализацию
    initDebates();
    
    // Слушаем события загрузки интерфейса
    const checkGroupInterface = setInterval(() => {
        const groupMenuBtn = document.getElementById('groupMenuBtn');
        
        if (groupMenuBtn) {
            clearInterval(checkGroupInterface);
            console.log("Интерфейс группы загружен");
            
            // Добавляем обработчик для обновления при открытии меню
            groupMenuBtn.addEventListener('click', () => {
                setTimeout(() => {
                    addDebateMenuItem();
                }, 100);
            });
        }
    }, 1000);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initAllDebates();
    }, 3000);
});

// Экспорт функций для глобального доступа
window.initDebates = initDebates;
window.initDebatesForGroup = initDebatesForGroup;
window.showDebateMenu = showDebateMenu;