/**
 * Quantum Messenger - Система текстовых историй (Firebase версия)
 * Версия: 1.0.0
 * Исправлено: Синхронизация историй между устройствами через Firebase
 */

class QuantumStories {
    constructor() {
        // Проверяем, что Firebase загружен
        if (typeof firebase === 'undefined') {
            console.error('Firebase не загружен!');
            return;
        }
        
        this.db = firebase.database();
        this.currentUserId = localStorage.getItem('quantumUserId');
        this.currentUserName = localStorage.getItem('quantumUsername');
        this.storiesContainer = null;
        this.storyViewer = null;
        this.userStories = new Map(); // userId -> stories array
        this.currentStoryIndex = 0;
        this.currentStoryUser = null;
        this.storyProgressInterval = null;
        this.allUsersStories = new Map(); // Все истории всех пользователей
        
        // Глобальные переменные для доступа из других скриптов
        window.quantumStories = this;
        
        this.init();
    }
    
    init() {
        // Ждем загрузки DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupUI());
        } else {
            this.setupUI();
        }
        
        // Ждем загрузки пользователя
        this.waitForUser().then(() => {
            // Загружаем истории ВСЕХ пользователей
            this.loadAllStories();
            
            // Слушаем обновления историй в реальном времени
            this.listenToStoriesUpdates();
        });
    }
    
    waitForUser() {
        return new Promise((resolve) => {
            const checkUser = () => {
                if (this.currentUserId && this.currentUserName) {
                    resolve();
                } else {
                    // Пробуем получить из localStorage
                    this.currentUserId = localStorage.getItem('quantumUserId');
                    this.currentUserName = localStorage.getItem('quantumUsername');
                    
                    if (this.currentUserId && this.currentUserName) {
                        resolve();
                    } else {
                        setTimeout(checkUser, 100);
                    }
                }
            };
            checkUser();
        });
    }
    
    setupUI() {
        // Создаем кнопку историй в хедере
        this.createStoriesButton();
        
        // Создаем контейнер для историй
        this.createStoriesContainer();
        
        // Создаем просмотрщик историй
        this.createStoryViewer();
    }
    
    createStoriesButton() {
        const header = document.querySelector('.header > div:last-child');
        if (!header) {
            // Пробуем позже, если хедер еще не загружен
            setTimeout(() => this.createStoriesButton(), 500);
            return;
        }
        
        // Удаляем существующую кнопку, если есть
        const existingBtn = document.getElementById('storiesButton');
        if (existingBtn) existingBtn.remove();
        
        // Создаем кнопку-камеру
        const storiesBtn = document.createElement('button');
        storiesBtn.id = 'storiesButton';
        storiesBtn.className = 'stories-button';
        storiesBtn.innerHTML = '<i class="fas fa-camera"></i>';
        storiesBtn.title = 'Истории';
        storiesBtn.style.cssText = `
            background: none;
            border: none;
            color: var(--text-color);
            font-size: 20px;
            cursor: pointer;
            padding: 8px;
            border-radius: 50%;
            transition: all 0.3s ease;
            margin-left: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 44px;
            height: 44px;
        `;
        
        // Бейдж с количеством новых историй
        const badge = document.createElement('div');
        badge.id = 'storiesBadge';
        badge.style.cssText = `
            position: absolute;
            top: -5px;
            right: -5px;
            background: #ff4757;
            color: white;
            font-size: 10px;
            font-weight: bold;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            display: none;
            align-items: center;
            justify-content: center;
        `;
        storiesBtn.appendChild(badge);
        
        storiesBtn.addEventListener('mouseenter', () => {
            storiesBtn.style.background = 'rgba(79, 172, 254, 0.1)';
            storiesBtn.style.transform = 'scale(1.1)';
        });
        
        storiesBtn.addEventListener('mouseleave', () => {
            storiesBtn.style.background = 'none';
            storiesBtn.style.transform = 'scale(1)';
        });
        
        storiesBtn.addEventListener('click', () => this.showStoriesContainer());
        
        header.prepend(storiesBtn);
    }
    
    createStoriesContainer() {
        // Удаляем существующий контейнер
        const existingContainer = document.getElementById('storiesContainer');
        if (existingContainer) existingContainer.remove();
        
        // Создаем контейнер историй
        this.storiesContainer = document.createElement('div');
        this.storiesContainer.id = 'storiesContainer';
        this.storiesContainer.className = 'stories-container';
        this.storiesContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.95);
            z-index: 10000;
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(10px);
        `;
        
        // Кнопка закрытия
        const closeBtn = document.createElement('button');
        closeBtn.className = 'stories-close-btn';
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        closeBtn.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            background: rgba(255,255,255,0.1);
            border: none;
            color: white;
            font-size: 24px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            cursor: pointer;
            z-index: 10001;
            transition: all 0.3s ease;
        `;
        
        closeBtn.addEventListener('mouseenter', () => {
            closeBtn.style.background = 'rgba(255,255,255,0.2)';
            closeBtn.style.transform = 'rotate(90deg)';
        });
        
        closeBtn.addEventListener('mouseleave', () => {
            closeBtn.style.background = 'rgba(255,255,255,0.1)';
            closeBtn.style.transform = 'rotate(0deg)';
        });
        
        closeBtn.addEventListener('click', () => this.hideStoriesContainer());
        
        // Заголовок
        const title = document.createElement('h2');
        title.textContent = 'Истории';
        title.style.cssText = `
            position: absolute;
            top: 30px;
            left: 50%;
            transform: translateX(-50%);
            color: white;
            font-size: 24px;
            margin: 0;
            z-index: 1;
        `;
        
        // Контейнер списка историй
        const storiesList = document.createElement('div');
        storiesList.id = 'storiesList';
        storiesList.className = 'stories-list';
        storiesList.style.cssText = `
            width: 90%;
            max-width: 1200px;
            height: 80%;
            display: flex;
            flex-wrap: wrap;
            gap: 20px;
            justify-content: center;
            align-items: flex-start;
            overflow-y: auto;
            padding: 80px 20px 40px;
        `;
        
        this.storiesContainer.appendChild(closeBtn);
        this.storiesContainer.appendChild(title);
        this.storiesContainer.appendChild(storiesList);
        document.body.appendChild(this.storiesContainer);
        
        // Закрытие по клику на фон
        this.storiesContainer.addEventListener('click', (e) => {
            if (e.target === this.storiesContainer) {
                this.hideStoriesContainer();
            }
        });
    }
    
    createStoryViewer() {
        // Удаляем существующий просмотрщик
        const existingViewer = document.getElementById('storyViewer');
        if (existingViewer) existingViewer.remove();
        
        // Создаем просмотрщик историй
        this.storyViewer = document.createElement('div');
        this.storyViewer.id = 'storyViewer';
        this.storyViewer.className = 'story-viewer';
        this.storyViewer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.98);
            z-index: 10002;
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(20px);
        `;
        
        // Прогресс-бар историй
        const progressContainer = document.createElement('div');
        progressContainer.className = 'story-progress-container';
        progressContainer.id = 'storyProgressContainer';
        progressContainer.style.cssText = `
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            display: flex;
            gap: 5px;
            z-index: 2;
        `;
        
        // Контейнер истории
        const storyContent = document.createElement('div');
        storyContent.id = 'storyContent';
        storyContent.className = 'story-content';
        storyContent.style.cssText = `
            width: 90%;
            max-width: 500px;
            height: 70%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            text-align: center;
            padding: 40px;
            border-radius: 20px;
            position: relative;
            overflow: hidden;
        `;
        
        // Информация о пользователе
        const userInfo = document.createElement('div');
        userInfo.id = 'storyUserInfo';
        userInfo.style.cssText = `
            position: absolute;
            top: 30px;
            left: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
            color: white;
            z-index: 1;
        `;
        
        const userAvatar = document.createElement('div');
        userAvatar.id = 'storyUserAvatar';
        userAvatar.style.cssText = `
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(to right, #4facfe, #00f2fe);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 18px;
        `;
        
        const userText = document.createElement('div');
        const userName = document.createElement('div');
        userName.id = 'storyUserName';
        userName.style.cssText = `
            font-weight: bold;
            font-size: 16px;
        `;
        
        const storyTime = document.createElement('div');
        storyTime.id = 'storyTime';
        storyTime.style.cssText = `
            font-size: 12px;
            opacity: 0.7;
            margin-top: 2px;
        `;
        
        userText.appendChild(userName);
        userText.appendChild(storyTime);
        userInfo.appendChild(userAvatar);
        userInfo.appendChild(userText);
        
        // Кнопка закрытия
        const closeBtn = document.createElement('button');
        closeBtn.className = 'story-close-btn';
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        closeBtn.style.cssText = `
            position: absolute;
            top: 30px;
            right: 20px;
            background: rgba(255,255,255,0.1);
            border: none;
            color: white;
            font-size: 20px;
            width: 44px;
            height: 44px;
            border-radius: 50%;
            cursor: pointer;
            z-index: 1;
            transition: all 0.3s ease;
        `;
        
        closeBtn.addEventListener('click', () => this.closeStoryViewer());
        closeBtn.addEventListener('mouseenter', () => {
            closeBtn.style.background = 'rgba(255,255,255,0.2)';
            closeBtn.style.transform = 'rotate(90deg)';
        });
        
        closeBtn.addEventListener('mouseleave', () => {
            closeBtn.style.background = 'rgba(255,255,255,0.1)';
            closeBtn.style.transform = 'rotate(0deg)';
        });
        
        // Навигация
        const navContainer = document.createElement('div');
        navContainer.className = 'story-nav-container';
        navContainer.style.cssText = `
            position: absolute;
            left: 0;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
            display: flex;
            justify-content: space-between;
            padding: 0 20px;
            pointer-events: none;
        `;
        
        const prevBtn = document.createElement('button');
        prevBtn.className = 'story-nav-btn story-prev-btn';
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevBtn.style.cssText = `
            background: rgba(255,255,255,0.1);
            border: none;
            color: white;
            font-size: 20px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            cursor: pointer;
            pointer-events: all;
            transition: all 0.3s ease;
            opacity: 0;
        `;
        
        const nextBtn = document.createElement('button');
        nextBtn.className = 'story-nav-btn story-next-btn';
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextBtn.style.cssText = prevBtn.style.cssText;
        
        navContainer.appendChild(prevBtn);
        navContainer.appendChild(nextBtn);
        
        // Показ кнопок навигации
        this.storyViewer.addEventListener('mouseenter', () => {
            prevBtn.style.opacity = '1';
            nextBtn.style.opacity = '1';
        });
        
        this.storyViewer.addEventListener('mouseleave', () => {
            prevBtn.style.opacity = '0';
            nextBtn.style.opacity = '0';
        });
        
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showPreviousStory();
        });
        
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showNextStory();
        });
        
        // Собираем все вместе
        this.storyViewer.appendChild(progressContainer);
        this.storyViewer.appendChild(userInfo);
        this.storyViewer.appendChild(closeBtn);
        this.storyViewer.appendChild(storyContent);
        this.storyViewer.appendChild(navContainer);
        document.body.appendChild(this.storyViewer);
        
        // Добавляем свайпы для мобильных
        this.addSwipeSupport();
    }
    
    addSwipeSupport() {
        let touchStartX = 0;
        let touchStartY = 0;
        
        this.storyViewer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        });
        
        this.storyViewer.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            
            const diffX = touchStartX - touchEndX;
            const diffY = touchStartY - touchEndY;
            
            // Только горизонтальные свайпы
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > 50) { // Минимальное расстояние
                    if (diffX > 0) {
                        this.showNextStory();
                    } else {
                        this.showPreviousStory();
                    }
                }
            }
            
            // Вертикальный свайп вниз для закрытия
            if (diffY > 100) {
                this.closeStoryViewer();
            }
        });
    }
    
    // ========== FIREBASE МЕТОДЫ ==========
    
    loadAllStories() {
        console.log('Загрузка историй всех пользователей...');
        
        // Загружаем истории всех пользователей из Firebase
        this.db.ref('stories').on('value', (snapshot) => {
            this.allUsersStories.clear();
            
            if (snapshot.exists()) {
                const storiesData = snapshot.val();
                
                Object.keys(storiesData).forEach(userId => {
                    const userStories = this.processStoriesForUser(userId, storiesData[userId]);
                    if (userStories.length > 0) {
                        this.allUsersStories.set(userId, userStories);
                    }
                });
                
                console.log(`Загружено историй от ${this.allUsersStories.size} пользователей`);
                this.updateStoriesUI();
                this.updateStoriesBadge();
            } else {
                console.log('Историй пока нет');
                this.showEmptyStories();
            }
        });
    }
    
    listenToStoriesUpdates() {
        // Слушаем новые истории в реальном времени
        this.db.ref('stories').on('child_added', (snapshot) => {
            console.log('Новая история добавлена!');
            this.updateStoriesBadge();
        });
    }
    
    processStoriesForUser(userId, storiesData) {
        if (!storiesData) return [];
        
        const now = Date.now();
        const stories = [];
        
        Object.keys(storiesData).forEach(storyId => {
            const story = storiesData[storyId];
            
            // Проверяем, не истекла ли история
            if (story.expiresAt > now) {
                stories.push({
                    id: storyId,
                    userId: userId,
                    userName: story.userName || 'Пользователь',
                    ...story,
                    createdAt: new Date(story.createdAt),
                    expiresAt: new Date(story.expiresAt)
                });
            } else {
                // Автоматически удаляем просроченную историю
                this.deleteExpiredStory(userId, storyId);
            }
        });
        
        // Сортируем по дате (новые сначала)
        return stories.sort((a, b) => b.createdAt - a.createdAt);
    }
    
    deleteExpiredStory(userId, storyId) {
        this.db.ref(`stories/${userId}/${storyId}`).remove()
            .catch(error => console.error('Ошибка удаления просроченной истории:', error));
    }
    
    // ========== UI МЕТОДЫ ==========
    
    updateStoriesUI() {
        const storiesList = document.getElementById('storiesList');
        if (!storiesList) return;
        
        storiesList.innerHTML = '';
        
        // Карточка для создания новой истории (только для текущего пользователя)
        if (this.currentUserId) {
            const createCard = this.createStoryCard({
                type: 'create',
                userId: this.currentUserId,
                userName: this.currentUserName
            });
            storiesList.appendChild(createCard);
        }
        
        // Показываем истории всех пользователей
        let hasStories = false;
        
        this.allUsersStories.forEach((stories, userId) => {
            if (stories.length > 0) {
                hasStories = true;
                
                // Берем первую (последнюю) историю пользователя для превью
                const latestStory = stories[0];
                
                const storyCard = this.createStoryCard({
                    type: 'story',
                    story: latestStory,
                    userId: userId,
                    userName: latestStory.userName,
                    storiesCount: stories.length
                });
                
                storiesList.appendChild(storyCard);
            }
        });
        
        if (!hasStories && !this.currentUserId) {
            this.showEmptyStories();
        }
    }
    
    showEmptyStories() {
        const storiesList = document.getElementById('storiesList');
        if (!storiesList) return;
        
        storiesList.innerHTML = `
            <div style="text-align: center; color: white; padding: 40px;">
                <div style="font-size: 48px; margin-bottom: 20px; opacity: 0.5;">
                    <i class="fas fa-camera"></i>
                </div>
                <h3 style="margin-bottom: 10px;">Историй пока нет</h3>
                <p style="opacity: 0.7; max-width: 300px; margin: 0 auto;">
                    Создайте первую историю, нажав на кнопку "+" выше
                </p>
            </div>
        `;
    }
    
    createStoryCard(data) {
        const card = document.createElement('div');
        card.className = 'story-card';
        card.style.cssText = `
            width: 120px;
            height: 180px;
            border-radius: 15px;
            overflow: hidden;
            cursor: pointer;
            position: relative;
            transition: all 0.3s ease;
            flex-shrink: 0;
        `;
        
        if (data.type === 'create') {
            card.innerHTML = `
                <div style="
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(135deg, rgba(79, 172, 254, 0.2), rgba(0, 242, 254, 0.2));
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    border: 2px dashed rgba(255,255,255,0.3);
                ">
                    <div style="font-size: 32px; margin-bottom: 10px;">
                        <i class="fas fa-plus"></i>
                    </div>
                    <div style="font-size: 14px; font-weight: bold;">
                        Новая история
                    </div>
                </div>
            `;
            
            card.addEventListener('click', () => this.showCreateStoryModal());
            
        } else if (data.type === 'story') {
            const story = data.story;
            const viewCount = story.views ? Object.keys(story.views).length : 0;
            
            // Проверяем, просмотрел ли текущий пользователь эту историю
            const hasViewed = story.views && story.views[this.currentUserId];
            const borderColor = hasViewed ? 'rgba(255,255,255,0.3)' : '#4facfe';
            
            card.innerHTML = `
                <div style="
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(135deg, ${story.style?.background?.color || '#4facfe'}, ${story.style?.background?.color2 || '#00f2fe'});
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: ${story.style?.text?.color || 'white'};
                    padding: 20px;
                    font-family: ${story.style?.text?.font || 'Arial, sans-serif'};
                    font-size: ${story.style?.text?.size || '16px'};
                    text-align: center;
                    font-weight: ${story.style?.text?.bold ? 'bold' : 'normal'};
                    border: 2px solid ${borderColor};
                ">
                    ${story.text}
                </div>
                <div style="
                    position: absolute;
                    bottom: 10px;
                    left: 10px;
                    right: 10px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    <div style="
                        background: rgba(0,0,0,0.5);
                        color: white;
                        padding: 2px 8px;
                        border-radius: 10px;
                        font-size: 11px;
                        display: flex;
                        align-items: center;
                        gap: 4px;
                    ">
                        <i class="fas fa-user"></i>
                        <span>${data.userName?.charAt(0) || 'U'}</span>
                    </div>
                    ${data.storiesCount > 1 ? `
                        <div style="
                            background: rgba(0,0,0,0.5);
                            color: white;
                            padding: 2px 6px;
                            border-radius: 10px;
                            font-size: 10px;
                        ">
                            +${data.storiesCount - 1}
                        </div>
                    ` : ''}
                </div>
            `;
            
            card.addEventListener('click', () => {
                const userStories = this.allUsersStories.get(data.userId) || [];
                this.viewStory(data.userId, userStories);
            });
        }
        
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px) scale(1.05)';
            card.style.boxShadow = '0 10px 30px rgba(0,0,0,0.3)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
            card.style.boxShadow = 'none';
        });
        
        return card;
    }
    
    updateStoriesBadge() {
        const badge = document.getElementById('storiesBadge');
        if (!badge) return;
        
        // Считаем непросмотренные истории
        let unviewedCount = 0;
        
        this.allUsersStories.forEach((stories, userId) => {
            // Пропускаем свои истории
            if (userId === this.currentUserId) return;
            
            stories.forEach(story => {
                if (!story.views || !story.views[this.currentUserId]) {
                    unviewedCount++;
                }
            });
        });
        
        if (unviewedCount > 0) {
            badge.textContent = unviewedCount > 9 ? '9+' : unviewedCount;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
    
    // ========== СОЗДАНИЕ ИСТОРИИ ==========
    
    showCreateStoryModal() {
        const modal = document.createElement('div');
        modal.className = 'story-create-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.9);
            z-index: 10003;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(20px);
        `;
        
        modal.innerHTML = `
            <div style="
                background: var(--primary-bg);
                border-radius: 20px;
                padding: 30px;
                width: 90%;
                max-width: 500px;
                max-height: 90vh;
                overflow-y: auto;
                border: 1px solid var(--border-color);
                color: var(--text-color);
            ">
                <h2 style="margin-bottom: 20px; text-align: center; color: #4facfe;">
                    <i class="fas fa-camera"></i> Создать историю
                </h2>
                
                <textarea 
                    id="storyTextInput" 
                    placeholder="Напишите вашу историю (максимум 300 символов)..." 
                    maxlength="300"
                    style="
                        width: 100%;
                        height: 120px;
                        padding: 15px;
                        border-radius: 10px;
                        border: 1px solid var(--border-color);
                        background: var(--input-bg);
                        color: var(--input-color);
                        font-size: 16px;
                        resize: none;
                        outline: none;
                        font-family: inherit;
                        margin-bottom: 10px;
                    "
                ></textarea>
                
                <div style="text-align: right; font-size: 12px; opacity: 0.7; margin-bottom: 20px;">
                    <span id="storyCharCount">0</span>/300 символов
                </div>
                
                <div style="margin-bottom: 20px;">
                    <div style="font-size: 14px; margin-bottom: 10px; font-weight: bold;">
                        Стиль текста:
                    </div>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <button class="style-btn" data-style="normal" style="padding: 8px 15px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); cursor: pointer;">
                            Обычный
                        </button>
                        <button class="style-btn" data-style="bold" style="padding: 8px 15px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); cursor: pointer; font-weight: bold;">
                            Жирный
                        </button>
                        <button class="style-btn" data-style="large" style="padding: 8px 15px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); cursor: pointer; font-size: 18px;">
                            Крупный
                        </button>
                    </div>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <div style="font-size: 14px; margin-bottom: 10px; font-weight: bold;">
                        Цвет фона:
                    </div>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <button class="color-btn" data-color="#4facfe" style="width: 40px; height: 40px; border-radius: 8px; background: #4facfe; border: none; cursor: pointer;"></button>
                        <button class="color-btn" data-color="#00f2fe" style="width: 40px; height: 40px; border-radius: 8px; background: #00f2fe; border: none; cursor: pointer;"></button>
                        <button class="color-btn" data-color="#a0d2eb" style="width: 40px; height: 40px; border-radius: 8px; background: #a0d2eb; border: none; cursor: pointer;"></button>
                        <button class="color-btn" data-color="#7fdbda" style="width: 40px; height: 40px; border-radius: 8px; background: #7fdbda; border: none; cursor: pointer;"></button>
                        <button class="color-btn" data-color="#2c5364" style="width: 40px; height: 40px; border-radius: 8px; background: #2c5364; border: none; cursor: pointer;"></button>
                    </div>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button id="storyCancelBtn" style="
                        padding: 12px 24px;
                        background: rgba(255,255,255,0.1);
                        color: var(--text-color);
                        border: 1px solid var(--border-color);
                        border-radius: 10px;
                        cursor: pointer;
                        font-weight: bold;
                        transition: all 0.3s ease;
                        flex: 1;
                    ">
                        Отмена
                    </button>
                    
                    <button id="storyCreateBtn" style="
                        padding: 12px 24px;
                        background: linear-gradient(to right, #4facfe, #00f2fe);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        cursor: pointer;
                        font-weight: bold;
                        transition: all 0.3s ease;
                        flex: 2;
                    ">
                        <i class="fas fa-paper-plane"></i> Опубликовать
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Инициализация
        const textInput = document.getElementById('storyTextInput');
        const charCount = document.getElementById('storyCharCount');
        const styleBtns = modal.querySelectorAll('.style-btn');
        const colorBtns = modal.querySelectorAll('.color-btn');
        const cancelBtn = document.getElementById('storyCancelBtn');
        const createBtn = document.getElementById('storyCreateBtn');
        
        // Счетчик символов
        textInput.addEventListener('input', () => {
            charCount.textContent = textInput.value.length;
        });
        
        // Выбор стиля
        let selectedStyle = 'normal';
        let selectedColor = '#4facfe';
        
        styleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                styleBtns.forEach(b => b.style.border = '1px solid var(--border-color)');
                btn.style.border = '2px solid #4facfe';
                selectedStyle = btn.dataset.style;
            });
        });
        
        // Выбор цвета
        colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                colorBtns.forEach(b => b.style.opacity = '1');
                btn.style.opacity = '0.8';
                btn.style.transform = 'scale(1.1)';
                selectedColor = btn.dataset.color;
            });
        });
        
        // Кнопки
        cancelBtn.addEventListener('click', () => modal.remove());
        createBtn.addEventListener('click', () => {
            const text = textInput.value.trim();
            if (text) {
                this.createStory(text, selectedStyle, selectedColor);
                modal.remove();
                this.showNotification('История опубликована!');
            } else {
                this.showNotification('Введите текст истории');
            }
        });
        
        // Закрытие по клику вне
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        // Фокус
        setTimeout(() => textInput.focus(), 100);
    }
    
    createStory(text, style, color) {
        if (!this.currentUserId || !text.trim()) {
            this.showNotification('Ошибка: пользователь не найден');
            return;
        }
        
        const storyId = this.db.ref().child('stories').child(this.currentUserId).push().key;
        const now = Date.now();
        const expiresAt = now + (24 * 60 * 60 * 1000); // 24 часа
        
        // Определяем стиль текста
        let textStyle = {
            color: '#ffffff',
            font: 'Arial, sans-serif',
            size: '16px'
        };
        
        if (style === 'bold') {
            textStyle.bold = true;
        } else if (style === 'large') {
            textStyle.size = '24px';
        }
        
        const story = {
            id: storyId,
            text: text,
            style: {
                text: textStyle,
                background: {
                    color: color
                }
            },
            createdAt: now,
            expiresAt: expiresAt,
            userId: this.currentUserId,
            userName: this.currentUserName,
            views: {}
        };
        
        // Сохраняем в Firebase
        this.db.ref(`stories/${this.currentUserId}/${storyId}`).set(story)
            .then(() => {
                console.log('История создана:', storyId);
            })
            .catch((error) => {
                console.error('Ошибка создания истории:', error);
                this.showNotification('Ошибка публикации истории');
            });
    }
    
    // ========== ПРОСМОТР ИСТОРИЙ ==========
    
    viewStory(userId, stories) {
        if (!stories || stories.length === 0) return;
        
        this.currentStoryUser = userId;
        this.currentStories = stories;
        this.currentStoryIndex = 0;
        
        this.showStoryViewer();
        this.showStory(0);
    }
    
    showStoryViewer() {
        if (!this.storyViewer) return;
        
        this.storyViewer.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    showStory(index) {
        if (!this.currentStories || index < 0 || index >= this.currentStories.length) {
            this.closeStoryViewer();
            return;
        }
        
        this.currentStoryIndex = index;
        const story = this.currentStories[index];
        
        // Обновляем UI
        const userAvatar = document.getElementById('storyUserAvatar');
        const userName = document.getElementById('storyUserName');
        const storyTime = document.getElementById('storyTime');
        const storyContent = document.getElementById('storyContent');
        const progressContainer = document.getElementById('storyProgressContainer');
        
        // Аватар и имя
        if (userAvatar) {
            userAvatar.textContent = story.userName ? story.userName.charAt(0).toUpperCase() : 'U';
            userAvatar.style.background = this.getUserColor(story.userId);
        }
        
        if (userName) {
            userName.textContent = story.userName || 'Пользователь';
        }
        
        if (storyTime) {
            storyTime.textContent = this.getTimeAgo(story.createdAt);
        }
        
        // Содержимое истории
        if (storyContent) {
            storyContent.style.background = story.style?.background?.color || '#4facfe';
            storyContent.style.color = story.style?.text?.color || 'white';
            storyContent.style.fontSize = story.style?.text?.size || '24px';
            storyContent.style.fontWeight = story.style?.text?.bold ? 'bold' : 'normal';
            storyContent.textContent = story.text;
        }
        
        // Прогресс-бары
        this.createProgressBars(progressContainer);
        
        // Записываем просмотр (если это не наша история)
        if (story.userId !== this.currentUserId) {
            this.recordView(story.userId, story.id);
        }
        
        // Автоматическое переключение через 5 секунд
        this.startStoryTimer();
    }
    
    createProgressBars(container) {
        if (!container || !this.currentStories) return;
        
        container.innerHTML = '';
        
        this.currentStories.forEach((story, index) => {
            const progressBar = document.createElement('div');
            progressBar.style.cssText = `
                flex: 1;
                height: 3px;
                background: rgba(255,255,255,0.3);
                border-radius: 2px;
                overflow: hidden;
                position: relative;
            `;
            
            const progressFill = document.createElement('div');
            progressFill.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                height: 100%;
                width: ${index < this.currentStoryIndex ? '100%' : index === this.currentStoryIndex ? '0%' : '0%'};
                background: white;
                transition: width 5s linear;
            `;
            
            progressBar.appendChild(progressFill);
            container.appendChild(progressBar);
            
            // Запускаем анимацию для текущей истории
            if (index === this.currentStoryIndex) {
                setTimeout(() => {
                    progressFill.style.width = '100%';
                }, 10);
            }
        });
    }
    
    startStoryTimer() {
        this.stopStoryTimer();
        
        this.storyProgressInterval = setTimeout(() => {
            this.showNextStory();
        }, 5000); // 5 секунд
    }
    
    stopStoryTimer() {
        if (this.storyProgressInterval) {
            clearTimeout(this.storyProgressInterval);
            this.storyProgressInterval = null;
        }
    }
    
    showNextStory() {
        this.stopStoryTimer();
        
        if (this.currentStoryIndex < this.currentStories.length - 1) {
            this.showStory(this.currentStoryIndex + 1);
        } else {
            this.closeStoryViewer();
        }
    }
    
    showPreviousStory() {
        this.stopStoryTimer();
        
        if (this.currentStoryIndex > 0) {
            this.showStory(this.currentStoryIndex - 1);
        }
    }
    
    recordView(storyUserId, storyId) {
        if (!this.currentUserId || storyUserId === this.currentUserId) return;
        
        this.db.ref(`stories/${storyUserId}/${storyId}/views/${this.currentUserId}`).set(Date.now())
            .then(() => {
                console.log('Просмотр записан');
                this.updateStoriesBadge();
            })
            .catch(error => console.error('Ошибка записи просмотра:', error));
    }
    
    closeStoryViewer() {
        this.stopStoryTimer();
        
        if (this.storyViewer) {
            this.storyViewer.style.display = 'none';
        }
        
        document.body.style.overflow = '';
        
        this.currentStoryUser = null;
        this.currentStories = null;
        this.currentStoryIndex = 0;
    }
    
    showStoriesContainer() {
        if (this.storiesContainer) {
            this.storiesContainer.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }
    
    hideStoriesContainer() {
        if (this.storiesContainer) {
            this.storiesContainer.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
    
    // ========== ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ ==========
    
    getUserColor(userId) {
        const colors = ['#4facfe', '#00f2fe', '#a0d2eb', '#7fdbda', '#6a9bd8'];
        let hash = 0;
        for (let i = 0; i < userId.length; i++) {
            hash = userId.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    }
    
    getTimeAgo(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        if (diff < 60000) {
            return 'только что';
        } else if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            return `${minutes} мин назад`;
        } else if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            return `${hours} ч назад`;
        } else {
            const days = Math.floor(diff / 86400000);
            return `${days} дн назад`;
        }
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'story-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(to right, #4facfe, #00f2fe);
            color: white;
            padding: 12px 24px;
            border-radius: 10px;
            z-index: 10005;
            animation: fadeInOut 3s ease;
            font-weight: bold;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            white-space: nowrap;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
}

// Автоматическая инициализация
let quantumStories = null;

function initQuantumStories() {
    // Ждем Firebase
    if (typeof firebase === 'undefined') {
        console.log('Ожидаем Firebase...');
        setTimeout(initQuantumStories, 500);
        return;
    }
    
    // Ждем инициализации Firebase
    if (!firebase.apps.length) {
        setTimeout(initQuantumStories, 500);
        return;
    }
    
    quantumStories = new QuantumStories();
    console.log('✅ Quantum Stories System initialized with Firebase!');
}

// Запускаем
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuantumStories);
} else {
    initQuantumStories();
}