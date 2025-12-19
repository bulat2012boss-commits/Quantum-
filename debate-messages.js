// daily-quotes.js v0.02
// Система "Цитаты дня" для Quantum Messenger с реальной отправкой в чаты

class DailyQuotes {
    constructor() {
        this.quotes = [
            "Лучший способ предсказать будущее — создать его.",
            "Успех — это движение от неудачи к неудаче без потери энтузиазма.",
            "Единственный способ делать великие дела — любить то, что вы делаете.",
            "Жизнь — это то, что происходит с вами, пока вы строите другие планы.",
            "Будьте изменением, которое хотите видеть в мире.",
            "Не бойтесь совершенства. Вам его никогда не достичь.",
            "Смелость — это сопротивление страху, его преодоление, а не отсутствие страха.",
            "Единственное, что стоит между вами и вашей целью, — это история, которую вы продолжаете себе рассказывать.",
            "Чем больше я узнаю людей, тем больше я люблю свою собаку.",
            "Всегда имейте в голове идеал, но никогда не теряйте из вида реальность."
        ];
        
        this.favorites = JSON.parse(localStorage.getItem('quantumQuotesFavorites')) || [];
        this.lastQuoteDate = localStorage.getItem('quantumLastQuoteDate');
        this.todayQuote = null;
        
        // Получаем доступ к основным функциям мессенджера
        this.messenger = window.quantumMessenger || {};
        this.database = firebase.database();
        
        this.init();
    }
    
    init() {
        // Проверяем, нужно ли показывать новую цитату
        this.checkDailyQuote();
        
        // Добавляем кнопку в бургер-меню
        this.addToMenu();
        
        // Загружаем список чатов для отправки
        this.loadChatsForSharing();
    }
    
    checkDailyQuote() {
        const today = new Date().toDateString();
        
        if (this.lastQuoteDate !== today) {
            // Генерируем новую случайную цитату
            const randomIndex = Math.floor(Math.random() * this.quotes.length);
            this.todayQuote = this.quotes[randomIndex];
            
            // Сохраняем дату
            localStorage.setItem('quantumLastQuoteDate', today);
            localStorage.setItem('quantumTodayQuote', this.todayQuote);
            
            // Показываем уведомление
            this.showQuoteNotification();
        } else {
            // Загружаем сегодняшнюю цитату из хранилища
            this.todayQuote = localStorage.getItem('quantumTodayQuote') || this.quotes[0];
        }
    }
    
    showQuoteNotification() {
        // Показываем уведомление только если пользователь активен
        setTimeout(() => {
            if (this.todayQuote && document.visibilityState === 'visible') {
                const notification = document.createElement('div');
                notification.className = 'notification';
                notification.innerHTML = `
                    <div style="margin-bottom: 5px; font-weight: bold; color: #4facfe;">📜 Цитата дня</div>
                    <div>${this.todayQuote}</div>
                `;
                
                document.body.appendChild(notification);
                
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 5000);
            }
        }, 2000);
    }
    
    addToMenu() {
        // Ждем загрузки DOM
        setTimeout(() => {
            const menu = document.getElementById('burgerMenuContent');
            if (menu) {
                const quotesMenuItem = document.createElement('div');
                quotesMenuItem.className = 'burger-menu-item';
                quotesMenuItem.id = 'quotesBtn';
                quotesMenuItem.innerHTML = '<i class="fas fa-quote-right"></i> Цитаты дня';
                
                // Вставляем перед кнопкой "Выйти"
                const logoutBtn = document.getElementById('logoutBtn');
                if (logoutBtn) {
                    menu.insertBefore(quotesMenuItem, logoutBtn);
                } else {
                    menu.appendChild(quotesMenuItem);
                }
                
                // Добавляем обработчик
                quotesMenuItem.addEventListener('click', () => {
                    this.showQuotesModal();
                    document.getElementById('burgerMenuContent').classList.remove('active');
                });
            }
        }, 1000);
    }
    
    showQuotesModal() {
        // Создаем модальное окно для цитат
        this.createQuotesModal();
        
        const modal = document.getElementById('quotesModal');
        if (modal) {
            modal.classList.add('active');
            this.updateQuotesDisplay();
        }
    }
    
    createQuotesModal() {
        // Проверяем, не создано ли уже модальное окно
        if (document.getElementById('quotesModal')) return;
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'quotesModal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <h3 style="margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-quote-right" style="color: #4facfe;"></i> Цитаты дня
                </h3>
                
                <div class="today-quote-section" style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h4 style="color: #4facfe;">📅 Цитата дня</h4>
                        <span style="font-size: 12px; opacity: 0.7;">${new Date().toLocaleDateString()}</span>
                    </div>
                    <div class="today-quote" style="
                        padding: 15px;
                        background: rgba(79, 172, 254, 0.1);
                        border-radius: 10px;
                        border-left: 3px solid #4facfe;
                        font-style: italic;
                        margin-bottom: 10px;
                    " id="todayQuoteText"></div>
                    <div style="display: flex; gap: 10px;">
                        <button class="modal-btn primary" id="addToFavoritesBtn">
                            <i class="fas fa-heart"></i> В избранное
                        </button>
                        <button class="modal-btn secondary" id="shareQuoteBtn">
                            <i class="fas fa-share"></i> Поделиться
                        </button>
                        <button class="modal-btn secondary" id="refreshQuoteBtn">
                            <i class="fas fa-redo"></i> Новая
                        </button>
                    </div>
                </div>
                
                <div class="favorites-section" style="margin-bottom: 20px;">
                    <h4 style="color: #4facfe; margin-bottom: 10px;">⭐ Избранные цитаты</h4>
                    <div class="favorites-list" id="favoritesList" style="
                        max-height: 200px;
                        overflow-y: auto;
                        margin-bottom: 10px;
                    "></div>
                    <div style="text-align: center; font-size: 12px; opacity: 0.7;" id="noFavoritesMessage">
                        У вас пока нет избранных цитат
                    </div>
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn secondary" id="closeQuotesBtn">
                        Закрыть
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Добавляем обработчики
        document.getElementById('closeQuotesBtn').addEventListener('click', () => {
            document.getElementById('quotesModal').classList.remove('active');
        });
        
        document.getElementById('addToFavoritesBtn').addEventListener('click', () => {
            this.addToFavorites();
        });
        
        document.getElementById('shareQuoteBtn').addEventListener('click', () => {
            this.shareQuote();
        });
        
        document.getElementById('refreshQuoteBtn').addEventListener('click', () => {
            this.generateNewQuote();
        });
    }
    
    updateQuotesDisplay() {
        // Обновляем сегодняшнюю цитату
        const todayQuoteElement = document.getElementById('todayQuoteText');
        if (todayQuoteElement) {
            todayQuoteElement.textContent = this.todayQuote;
        }
        
        // Обновляем список избранных
        this.updateFavoritesList();
    }
    
    updateFavoritesList() {
        const favoritesList = document.getElementById('favoritesList');
        const noFavoritesMessage = document.getElementById('noFavoritesMessage');
        
        if (!favoritesList) return;
        
        favoritesList.innerHTML = '';
        
        if (this.favorites.length === 0) {
            noFavoritesMessage.style.display = 'block';
            return;
        }
        
        noFavoritesMessage.style.display = 'none';
        
        this.favorites.forEach((quote, index) => {
            const quoteItem = document.createElement('div');
            quoteItem.className = 'quote-item';
            quoteItem.style.cssText = `
                padding: 12px;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 8px;
                margin-bottom: 8px;
                border-left: 2px solid #ffd700;
                position: relative;
                transition: all 0.3s ease;
            `;
            
            quoteItem.innerHTML = `
                <div style="font-style: italic; margin-bottom: 5px;">${quote}</div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <button class="share-favorite-btn" data-index="${index}" style="
                        background: rgba(79, 172, 254, 0.2);
                        border: none;
                        color: #4facfe;
                        padding: 4px 10px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 12px;
                        transition: all 0.2s;
                    ">
                        <i class="fas fa-share"></i> Поделиться
                    </button>
                    <button class="remove-favorite-btn" data-index="${index}" style="
                        background: rgba(255, 107, 107, 0.2);
                        border: none;
                        color: #ff6b6b;
                        padding: 4px 10px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 12px;
                        transition: all 0.2s;
                    ">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                </div>
            `;
            
            // Добавляем обработчики
            const shareBtn = quoteItem.querySelector('.share-favorite-btn');
            const removeBtn = quoteItem.querySelector('.remove-favorite-btn');
            
            shareBtn.addEventListener('click', (e) => {
                this.shareQuote(quote);
                e.stopPropagation();
            });
            
            removeBtn.addEventListener('click', (e) => {
                this.removeFromFavorites(index);
                e.stopPropagation();
            });
            
            favoritesList.appendChild(quoteItem);
        });
    }
    
    addToFavorites() {
        if (!this.todayQuote) return;
        
        if (!this.favorites.includes(this.todayQuote)) {
            this.favorites.push(this.todayQuote);
            this.saveFavorites();
            this.updateFavoritesList();
            
            // Показываем уведомление
            this.showMessage('Цитата добавлена в избранное!', 'success');
        } else {
            this.showMessage('Эта цитата уже в избранном', 'info');
        }
    }
    
    removeFromFavorites(index) {
        this.favorites.splice(index, 1);
        this.saveFavorites();
        this.updateFavoritesList();
        this.showMessage('Цитата удалена из избранного', 'info');
    }
    
    shareQuote(quote = null) {
        const quoteToShare = quote || this.todayQuote;
        if (!quoteToShare) return;
        
        // Получаем текущего пользователя
        const currentUser = localStorage.getItem('quantumUsername') || 'Пользователь';
        
        // Показываем диалог выбора чата
        this.showShareDialog(quoteToShare, currentUser);
    }
    
    showShareDialog(quote, senderName) {
        // Создаем модальное окно для выбора чата
        const shareModal = document.createElement('div');
        shareModal.className = 'modal';
        shareModal.id = 'shareQuoteModal';
        shareModal.innerHTML = `
            <div class="modal-content" style="max-width: 400px;">
                <h3 style="margin-bottom: 15px;">
                    <i class="fas fa-share"></i> Поделиться цитатой
                </h3>
                
                <div style="margin-bottom: 15px; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 8px;">
                    <div style="font-style: italic; margin-bottom: 10px;">"${quote}"</div>
                    <div style="font-size: 12px; opacity: 0.7;">Отправлено от: ${senderName}</div>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-size: 14px;">Выберите чат:</label>
                    <select id="chatSelect" style="
                        width: 100%;
                        padding: 10px;
                        border-radius: 8px;
                        background: var(--input-bg);
                        color: var(--input-color);
                        border: 1px solid var(--border-color);
                        outline: none;
                    "></select>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="checkbox" id="addSignature" checked style="margin: 0;">
                        <span style="font-size: 14px;">Добавить подпись "Цитата дня"</span>
                    </label>
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn primary" id="sendQuoteBtn">
                        <i class="fas fa-paper-plane"></i> Отправить
                    </button>
                    <button class="modal-btn secondary" id="cancelShareBtn">
                        Отмена
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(shareModal);
        
        // Заполняем список чатов
        this.populateChatsList();
        
        // Показываем модальное окно
        shareModal.classList.add('active');
        
        // Добавляем обработчики
        document.getElementById('sendQuoteBtn').addEventListener('click', () => {
            this.sendQuoteToChat(quote, senderName);
            shareModal.classList.remove('active');
            setTimeout(() => {
                shareModal.remove();
            }, 300);
        });
        
        document.getElementById('cancelShareBtn').addEventListener('click', () => {
            shareModal.classList.remove('active');
            setTimeout(() => {
                shareModal.remove();
            }, 300);
        });
    }
    
    loadChatsForSharing() {
        // Загружаем чаты из Firebase для использования в списке
        this.chatsList = [];
        
        const userId = localStorage.getItem('quantumUserId');
        if (!userId) return;
        
        this.database.ref('chats').orderByChild('lastMessageTime').on('value', (snapshot) => {
            if (!snapshot.exists()) return;
            
            const chats = snapshot.val();
            this.chatsList = [];
            
            Object.keys(chats).forEach(chatId => {
                const chat = chats[chatId];
                
                // Проверяем, относится ли чат к текущему пользователю
                if (chat.participants && chat.participants[userId]) {
                    // Находим собеседника
                    let otherUserId = null;
                    let otherUserName = '';
                    Object.keys(chat.participants).forEach(participantId => {
                        if (participantId !== userId) {
                            otherUserId = participantId;
                            otherUserName = chat.participants[participantId].name;
                        }
                    });
                    
                    if (otherUserId) {
                        this.chatsList.push({
                            id: chatId,
                            chatId: chatId,
                            otherUserId: otherUserId,
                            name: otherUserName,
                            lastMessage: chat.lastMessage || '',
                            lastMessageTime: chat.lastMessageTime || 0
                        });
                    }
                }
            });
        });
    }
    
    populateChatsList() {
        const select = document.getElementById('chatSelect');
        if (!select) return;
        
        select.innerHTML = '<option value="">Выберите чат...</option>';
        
        if (this.chatsList.length === 0) {
            select.innerHTML = '<option value="">Загрузка чатов...</option>';
            select.disabled = true;
            
            // Пробуем получить чаты из DOM как запасной вариант
            setTimeout(() => {
                const chatItems = document.querySelectorAll('.chat-item');
                if (chatItems.length > 0) {
                    select.innerHTML = '<option value="">Выберите чат...</option>';
                    select.disabled = false;
                    
                    chatItems.forEach((chat, index) => {
                        const chatName = chat.querySelector('.chat-item-name')?.textContent || `Чат ${index + 1}`;
                        const chatId = chat.dataset.chatId || `chat-${index}`;
                        const option = document.createElement('option');
                        option.value = chatId;
                        option.textContent = chatName;
                        select.appendChild(option);
                    });
                } else {
                    select.innerHTML = '<option value="">Нет доступных чатов</option>';
                    select.disabled = true;
                }
            }, 500);
            
            return;
        }
        
        // Сортируем чаты по времени последнего сообщения
        this.chatsList.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
        
        // Добавляем чаты в список
        this.chatsList.forEach(chat => {
            const option = document.createElement('option');
            option.value = chat.id;
            option.textContent = chat.name;
            select.appendChild(option);
        });
        
        select.disabled = false;
    }
    
    sendQuoteToChat(quote, senderName) {
        const select = document.getElementById('chatSelect');
        const addSignature = document.getElementById('addSignature')?.checked || true;
        
        if (!select || !select.value) {
            this.showMessage('Выберите чат для отправки', 'error');
            return;
        }
        
        const selectedChatId = select.value;
        const selectedChatName = select.options[select.selectedIndex].text;
        
        // Находим информацию о выбранном чате
        const chatInfo = this.chatsList.find(chat => chat.id === selectedChatId);
        if (!chatInfo) {
            this.showMessage('Ошибка: чат не найден', 'error');
            return;
        }
        
        // Формируем текст сообщения
        let messageText = `"${quote}"`;
        if (addSignature) {
            messageText = `📜 Цитата дня:\n\n${messageText}\n\n— отправлено ${senderName}`;
        }
        
        // Отправляем сообщение
        this.sendMessageToChat(chatInfo.otherUserId, messageText, selectedChatId)
            .then(() => {
                this.showMessage(`Цитата отправлена в "${selectedChatName}"`, 'success');
                this.logQuoteShare(quote, selectedChatName);
            })
            .catch((error) => {
                console.error('Ошибка отправки цитаты:', error);
                this.showMessage('Ошибка отправки цитаты', 'error');
            });
    }
    
    sendMessageToChat(receiverId, text, chatId) {
        return new Promise((resolve, reject) => {
            try {
                const userId = localStorage.getItem('quantumUserId');
                const userName = localStorage.getItem('quantumUsername') || 'Пользователь';
                
                if (!userId || !receiverId) {
                    reject(new Error('Не указан ID пользователя или получателя'));
                    return;
                }
                
                // Получаем имя получателя из списка чатов
                let receiverName = '';
                const chatInfo = this.chatsList.find(chat => chat.id === chatId);
                if (chatInfo) {
                    receiverName = chatInfo.name;
                }
                
                const messageId = this.database.ref('messages').push().key;
                const timestamp = Date.now();
                
                const messageData = {
                    id: messageId,
                    text: text,
                    senderId: userId,
                    senderName: userName,
                    receiverId: receiverId,
                    receiverName: receiverName,
                    timestamp: timestamp,
                    chatId: chatId,
                    read: false,
                    type: 'quote',
                    quote: true
                };
                
                // Сохраняем сообщение в базе данных
                this.database.ref('messages/' + messageId).set(messageData)
                    .then(() => {
                        // Обновляем информацию о чате
                        this.updateChatInfo(chatId, text, timestamp);
                        resolve(true);
                    })
                    .catch(reject);
                    
            } catch (error) {
                reject(error);
            }
        });
    }
    
    updateChatInfo(chatId, lastMessage, timestamp) {
        const chatUpdate = {
            lastMessage: lastMessage.length > 50 ? lastMessage.substring(0, 47) + '...' : lastMessage,
            lastMessageTime: timestamp
        };
        
        this.database.ref('chats/' + chatId).update(chatUpdate);
    }
    
    logQuoteShare(quote, chatName) {
        // Логируем отправку цитаты в localStorage
        const shareLog = JSON.parse(localStorage.getItem('quantumQuotesShareLog')) || [];
        shareLog.unshift({
            quote: quote,
            chat: chatName,
            timestamp: Date.now(),
            date: new Date().toLocaleString()
        });
        
        // Сохраняем только последние 50 записей
        if (shareLog.length > 50) {
            shareLog.length = 50;
        }
        
        localStorage.setItem('quantumQuotesShareLog', JSON.stringify(shareLog));
    }
    
    generateNewQuote() {
        // Генерируем новую случайную цитату
        const randomIndex = Math.floor(Math.random() * this.quotes.length);
        this.todayQuote = this.quotes[randomIndex];
        
        // Обновляем отображение
        this.updateQuotesDisplay();
        
        // Показываем уведомление
        this.showMessage('Новая цитата загружена!', 'success');
    }
    
    saveFavorites() {
        localStorage.setItem('quantumQuotesFavorites', JSON.stringify(this.favorites));
    }
    
    showMessage(text, type = 'info') {
        // Создаем всплывающее сообщение
        const message = document.createElement('div');
        message.className = 'notification';
        message.textContent = text;
        
        if (type === 'success') {
            message.style.background = 'rgba(0, 184, 148, 0.9)';
            message.style.borderLeft = '4px solid #00a085';
        } else if (type === 'error') {
            message.style.background = 'rgba(255, 107, 107, 0.9)';
            message.style.borderLeft = '4px solid #ff5252';
        } else {
            message.style.background = 'rgba(79, 172, 254, 0.9)';
            message.style.borderLeft = '4px solid #4a90e2';
        }
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    }
}

// Инициализация системы цитат при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        // Проверяем, что Firebase загружен
        if (typeof firebase !== 'undefined' && firebase.database) {
            window.quantumQuotes = new DailyQuotes();
            console.log('✅ Система "Цитаты дня" инициализирована');
        } else {
            console.warn('⚠️ Firebase не загружен, система цитат будет ограничена');
            // Все равно создаем экземпляр, но с ограниченной функциональностью
            window.quantumQuotes = new DailyQuotes();
        }
    }, 2000); // Даем время на загрузку основного интерфейса и Firebase
});