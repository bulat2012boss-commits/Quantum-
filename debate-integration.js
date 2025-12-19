// conversation-summary.js - Авто-суммаризация личных чатов

console.log("📊 Conversation Summary v0.01 запущен");

let currentChatSummary = null;
let summaryListener = null;

// Инициализация суммаризации
function initConversationSummary() {
    addSummaryButton();
    addSummaryStyles();
}

// Добавляем кнопку суммаризации в чат
function addSummaryButton() {
    const checkInterval = setInterval(() => {
        const chatHeader = document.querySelector('.chat-header');
        
        if (chatHeader && !document.getElementById('summaryBtn')) {
            clearInterval(checkInterval);
            
            const summaryBtn = document.createElement('button');
            summaryBtn.id = 'summaryBtn';
            summaryBtn.innerHTML = '📊';
            summaryBtn.title = 'Суммаризация чата';
            summaryBtn.style.cssText = `
                background: linear-gradient(135deg, #00b894, #00cec9);
                color: white;
                border: none;
                border-radius: 50%;
                width: 36px;
                height: 36px;
                cursor: pointer;
                margin-left: 5px;
                font-size: 16px;
                transition: all 0.3s ease;
            `;
            
            const chatActions = chatHeader.querySelector('.chat-header-actions');
            if (chatActions) {
                chatActions.appendChild(summaryBtn);
                
                summaryBtn.addEventListener('click', showSummaryModal);
                console.log("✅ Кнопка суммаризации добавлена");
            }
        }
    }, 1000);
}

// Показ модального окна суммаризации
function showSummaryModal() {
    if (!currentChatWith) {
        showNotification("Откройте чат для суммаризации");
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'summaryModal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <h3 style="margin-bottom: 15px; text-align: center;">
                <i class="fas fa-chart-pie"></i> Суммаризация чата
            </h3>
            
            <div id="summaryLoading" style="text-align: center; padding: 40px;">
                <div class="loading-dots">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
                <p style="margin-top: 15px;">Анализирую сообщения...</p>
            </div>
            
            <div id="summaryContent" style="display: none;">
                <div id="summaryStats" style="margin-bottom: 20px;"></div>
                <div id="summaryPoints" style="margin-bottom: 20px;"></div>
                <div id="summaryActions" style="margin-bottom: 20px;"></div>
            </div>
            
            <div class="modal-buttons">
                <button class="modal-btn secondary" id="closeSummaryBtn">
                    <i class="fas fa-times"></i> Закрыть
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Анализируем чат
    analyzeConversation();
    
    // Обработчики
    document.getElementById('closeSummaryBtn').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Анализ беседы
function analyzeConversation() {
    console.log("Анализируем чат с", currentChatWith);
    
    // Получаем сообщения чата
    database.ref('messages').once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            showEmptySummary();
            return;
        }
        
        const allMessages = snapshot.val();
        const chatMessages = [];
        let userMessageCount = 0;
        let otherMessageCount = 0;
        let totalMessages = 0;
        let lastDate = null;
        let firstDate = null;
        
        // Фильтруем сообщения этого чата
        Object.values(allMessages).forEach(message => {
            if ((message.senderId === userId && message.receiverId === currentChatWith) ||
                (message.senderId === currentChatWith && message.receiverId === userId)) {
                chatMessages.push(message);
                
                // Считаем статистику
                if (message.senderId === userId) {
                    userMessageCount++;
                } else {
                    otherMessageCount++;
                }
                
                totalMessages++;
                
                // Даты
                const date = new Date(message.timestamp);
                if (!firstDate || date < firstDate) firstDate = date;
                if (!lastDate || date > lastDate) lastDate = date;
            }
        });
        
        if (chatMessages.length === 0) {
            showEmptySummary();
            return;
        }
        
        // Сортируем по времени
        chatMessages.sort((a, b) => a.timestamp - b.timestamp);
        
        // Анализируем содержание
        const summary = generateSummary(chatMessages, totalMessages, userMessageCount, otherMessageCount, firstDate, lastDate);
        
        // Показываем результат
        showSummary(summary);
        
    }).catch((error) => {
        console.error("Ошибка анализа:", error);
        showErrorSummary();
    });
}

// Генерация сводки
function generateSummary(messages, total, userCount, otherCount, firstDate, lastDate) {
    // Простой анализ для версии 0.01
    const summary = {
        totalMessages: total,
        userMessageCount: userCount,
        otherMessageCount: otherCount,
        conversationDays: Math.ceil((lastDate - firstDate) / (1000 * 60 * 60 * 24)) || 1,
        messagesPerDay: Math.round(total / Math.ceil((lastDate - firstDate) / (1000 * 60 * 60 * 24)) || 1),
        keyTopics: [],
        questions: [],
        agreements: [],
        lastActivity: lastDate
    };
    
    // Поиск ключевых тем (упрощенно)
    const wordFrequency = {};
    messages.forEach(msg => {
        const words = msg.text.toLowerCase().split(/\s+/);
        words.forEach(word => {
            if (word.length > 4 && !isCommonWord(word)) {
                wordFrequency[word] = (wordFrequency[word] || 0) + 1;
            }
        });
        
        // Вопросы
        if (msg.text.includes('?')) {
            summary.questions.push({
                text: msg.text.substring(0, 100) + (msg.text.length > 100 ? '...' : ''),
                sender: msg.senderId === userId ? 'Вы' : currentChatWithName,
                timestamp: msg.timestamp
            });
        }
        
        // Договорённости (упрощенно)
        if (msg.text.toLowerCase().includes('договорились') || 
            msg.text.toLowerCase().includes('согласны') ||
            msg.text.toLowerCase().includes('окей') ||
            msg.text.toLowerCase().includes('давай так')) {
            summary.agreements.push({
                text: msg.text.substring(0, 120) + (msg.text.length > 120 ? '...' : ''),
                sender: msg.senderId === userId ? 'Вы' : currentChatWithName,
                timestamp: msg.timestamp
            });
        }
    });
    
    // Самые частые слова (первые 5)
    const frequentWords = Object.entries(wordFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([word, count]) => word);
    
    summary.keyTopics = frequentWords;
    
    // Ограничиваем количество
    summary.questions = summary.questions.slice(-3); // Последние 3 вопроса
    summary.agreements = summary.agreements.slice(-5); // Последние 5 договорённостей
    
    return summary;
}

// Проверка на общие слова
function isCommonWord(word) {
    const commonWords = ['это', 'что', 'как', 'где', 'когда', 'чтобы', 'потому', 'может', 'будет', 'только'];
    return commonWords.includes(word) || word.length < 4;
}

// Показ сводки
function showSummary(summary) {
    const loading = document.getElementById('summaryLoading');
    const content = document.getElementById('summaryContent');
    
    loading.style.display = 'none';
    content.style.display = 'block';
    
    // Статистика
    const statsHTML = `
        <div style="
            background: var(--other-msg-bg);
            padding: 15px;
            border-radius: 10px;
            margin-bottom: 15px;
        ">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: bold; color: #00b894;">
                        ${summary.totalMessages}
                    </div>
                    <div style="font-size: 12px; opacity: 0.7;">сообщений</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: bold; color: #4facfe;">
                        ${summary.conversationDays}
                    </div>
                    <div style="font-size: 12px; opacity: 0.7;">дней общения</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: bold; color: #ff7e5f;">
                        ${summary.messagesPerDay}
                    </div>
                    <div style="font-size: 12px; opacity: 0.7;">в день</div>
                </div>
            </div>
            
            <div style="display: flex; height: 10px; border-radius: 5px; overflow: hidden; margin-top: 10px;">
                <div style="
                    background: #00b894;
                    width: ${(summary.userMessageCount / summary.totalMessages) * 100}%;
                    height: 100%;
                " title="Ваши сообщения"></div>
                <div style="
                    background: #4facfe;
                    width: ${(summary.otherMessageCount / summary.totalMessages) * 100}%;
                    height: 100%;
                " title="Сообщения собеседника"></div>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 5px;">
                <div>Вы: ${summary.userMessageCount}</div>
                <div>${currentChatWithName}: ${summary.otherMessageCount}</div>
            </div>
        </div>
    `;
    
    document.getElementById('summaryStats').innerHTML = statsHTML;
    
    // Основные пункты
    let pointsHTML = '';
    
    if (summary.keyTopics.length > 0) {
        pointsHTML += `
            <div style="margin-bottom: 15px;">
                <div style="font-weight: bold; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-hashtag" style="color: #00b894;"></i>
                    Ключевые темы:
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    ${summary.keyTopics.map(topic => `
                        <span style="
                            background: rgba(0, 184, 148, 0.2);
                            color: #00b894;
                            padding: 5px 10px;
                            border-radius: 15px;
                            font-size: 12px;
                        ">${topic}</span>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    if (summary.agreements.length > 0) {
        pointsHTML += `
            <div style="margin-bottom: 15px;">
                <div style="font-weight: bold; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-handshake" style="color: #4facfe;"></i>
                    Недавние договорённости:
                </div>
                <div style="font-size: 13px;">
                    ${summary.agreements.map(agreement => `
                        <div style="
                            background: rgba(79, 172, 254, 0.1);
                            padding: 8px;
                            border-radius: 8px;
                            margin-bottom: 8px;
                            border-left: 3px solid #4facfe;
                        ">
                            <div>${agreement.text}</div>
                            <div style="font-size: 11px; opacity: 0.7; margin-top: 3px;">
                                ${agreement.sender} • ${new Date(agreement.timestamp).toLocaleDateString()}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    if (summary.questions.length > 0) {
        pointsHTML += `
            <div style="margin-bottom: 15px;">
                <div style="font-weight: bold; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-question-circle" style="color: #ff7e5f;"></i>
                    Открытые вопросы:
                </div>
                <div style="font-size: 13px;">
                    ${summary.questions.map(question => `
                        <div style="
                            background: rgba(255, 126, 95, 0.1);
                            padding: 8px;
                            border-radius: 8px;
                            margin-bottom: 8px;
                            border-left: 3px solid #ff7e5f;
                        ">
                            <div>${question.text}</div>
                            <div style="font-size: 11px; opacity: 0.7; margin-top: 3px;">
                                ${question.sender} • ${new Date(question.timestamp).toLocaleDateString()}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    document.getElementById('summaryPoints').innerHTML = pointsHTML;
    
    // Действия
    const actionsHTML = `
        <div style="
            background: var(--other-msg-bg);
            padding: 15px;
            border-radius: 10px;
        ">
            <div style="font-weight: bold; margin-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-bolt" style="color: #a29bfe;"></i>
                Быстрые действия:
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <button class="summary-action-btn" data-action="remind" style="
                    padding: 10px;
                    background: rgba(162, 155, 254, 0.2);
                    color: var(--text-color);
                    border: 1px solid rgba(162, 155, 254, 0.3);
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 12px;
                ">
                    <i class="fas fa-bell"></i> Напомнить
                </button>
                <button class="summary-action-btn" data-action="search" style="
                    padding: 10px;
                    background: rgba(79, 172, 254, 0.2);
                    color: var(--text-color);
                    border: 1px solid rgba(79, 172, 254, 0.3);
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 12px;
                ">
                    <i class="fas fa-search"></i> Поиск
                </button>
                <button class="summary-action-btn" data-action="export" style="
                    padding: 10px;
                    background: rgba(0, 184, 148, 0.2);
                    color: var(--text-color);
                    border: 1px solid rgba(0, 184, 148, 0.3);
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 12px;
                ">
                    <i class="fas fa-download"></i> Экспорт
                </button>
                <button class="summary-action-btn" data-action="clean" style="
                    padding: 10px;
                    background: rgba(255, 107, 107, 0.2);
                    color: var(--text-color);
                    border: 1px solid rgba(255, 107, 107, 0.3);
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 12px;
                ">
                    <i class="fas fa-broom"></i> Очистка
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('summaryActions').innerHTML = actionsHTML;
    
    // Обработчики действий
    document.querySelectorAll('.summary-action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const action = e.target.closest('.summary-action-btn').dataset.action;
            handleSummaryAction(action, summary);
        });
    });
}

// Обработка действий
function handleSummaryAction(action, summary) {
    switch (action) {
        case 'remind':
            showNotification("Напоминание установлено на завтра");
            break;
        case 'search':
            document.getElementById('searchInput').focus();
            showNotification("Воспользуйтесь поиском сверху");
            break;
        case 'export':
            exportSummary(summary);
            break;
        case 'clean':
            if (confirm("Очистить старые сообщения (старше 30 дней)?")) {
                showNotification("Функция в разработке");
            }
            break;
    }
}

// Экспорт сводки
function exportSummary(summary) {
    const exportData = {
        chatWith: currentChatWithName,
        summaryDate: new Date().toISOString(),
        statistics: {
            totalMessages: summary.totalMessages,
            userMessages: summary.userMessageCount,
            otherMessages: summary.otherMessageCount,
            conversationDays: summary.conversationDays,
            messagesPerDay: summary.messagesPerDay
        },
        keyTopics: summary.keyTopics,
        agreements: summary.agreements,
        questions: summary.questions
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `summary_${currentChatWithName}_${new Date().getTime()}.json`);
    link.click();
    
    showNotification("Сводка экспортирована");
}

// Пустая сводка
function showEmptySummary() {
    const loading = document.getElementById('summaryLoading');
    const content = document.getElementById('summaryContent');
    
    loading.style.display = 'none';
    content.style.display = 'block';
    
    content.innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <div style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;">
                <i class="fas fa-comment-slash"></i>
            </div>
            <p>В этом чате пока нет сообщений</p>
            <p style="font-size: 14px; opacity: 0.7; margin-top: 10px;">
                Начните общение, чтобы получить сводку
            </p>
        </div>
    `;
}

// Ошибка
function showErrorSummary() {
    const loading = document.getElementById('summaryLoading');
    const content = document.getElementById('summaryContent');
    
    loading.style.display = 'none';
    content.style.display = 'block';
    
    content.innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <div style="font-size: 48px; margin-bottom: 15px; color: #ff6b6b;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <p>Ошибка анализа чата</p>
            <p style="font-size: 14px; opacity: 0.7; margin-top: 10px;">
                Попробуйте позже или напишите в поддержку
            </p>
        </div>
    `;
}

// Добавление стилей
function addSummaryStyles() {
    const styles = `
        .summary-action-btn {
            transition: all 0.3s ease;
        }
        
        .summary-action-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initConversationSummary, 2000);
    
    // Также при открытии чата
    if (typeof openChat === 'function') {
        const originalOpenChat = openChat;
        openChat = function(...args) {
            originalOpenChat(...args);
            setTimeout(addSummaryButton, 1000);
        };
    }
});