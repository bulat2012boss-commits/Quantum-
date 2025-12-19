// profile-calendar.js v1.0
// Система мини-календаря активности для профиля

class ProfileCalendar {
    constructor() {
        this.currentYear = new Date().getFullYear();
        this.currentMonth = new Date().getMonth();
        this.activityData = {};
        this.init();
    }

    init() {
        console.log('Profile Calendar System Initialized');
        this.loadActivityData();
        this.addCalendarToProfileModal();
    }

    // Загрузка данных активности из localStorage
    loadActivityData() {
        const savedData = localStorage.getItem('quantumActivityCalendar');
        if (savedData) {
            this.activityData = JSON.parse(savedData);
        } else {
            // Инициализируем пустые данные
            this.activityData = {};
            this.saveActivityData();
        }
    }

    // Сохранение данных активности
    saveActivityData() {
        localStorage.setItem('quantumActivityCalendar', JSON.stringify(this.activityData));
    }

    // Регистрация активности пользователя на сегодня
    registerActivity() {
        const today = this.getTodayKey();
        if (!this.activityData[today]) {
            this.activityData[today] = 0;
        }
        this.activityData[today]++;
        this.saveActivityData();
    }

    // Получение ключа для сегодняшнего дня
    getTodayKey() {
        const date = new Date();
        return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    }

    // Получение ключа для конкретной даты
    getDateKey(year, month, day) {
        return `${year}-${month + 1}-${day}`;
    }

    // Добавление календаря в модальное окно профиля
    addCalendarToProfileModal() {
        // Ждем загрузки DOM
        setTimeout(() => {
            const profileInfo = document.querySelector('.profile-info');
            if (!profileInfo) return;

            // Создаем контейнер для календаря
            const calendarContainer = document.createElement('div');
            calendarContainer.className = 'profile-calendar-container';
            calendarContainer.innerHTML = `
                <div class="calendar-header">
                    <h4><i class="fas fa-calendar-alt"></i> Календарь активности</h4>
                    <div class="calendar-nav">
                        <button class="calendar-prev"><i class="fas fa-chevron-left"></i></button>
                        <span class="calendar-month-year">${this.getMonthName(this.currentMonth)} ${this.currentYear}</span>
                        <button class="calendar-next"><i class="fas fa-chevron-right"></i></button>
                    </div>
                </div>
                <div class="calendar-grid" id="calendarGrid"></div>
                <div class="calendar-legend">
                    <div class="legend-item">
                        <span class="legend-color" style="background: var(--border-color)"></span>
                        <span>Нет активности</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: #4facfe"></span>
                        <span>Низкая активность</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: #3a8bdb"></span>
                        <span>Средняя активность</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: #2a6bb8"></span>
                        <span>Высокая активность</span>
                    </div>
                </div>
                <div class="calendar-stats">
                    <div class="stat-item">
                        <i class="fas fa-fire"></i>
                        <span>Активных дней: <strong id="activeDaysCount">0</strong></span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-trophy"></i>
                        <span>Рекорд: <strong id="maxActivityCount">0</strong> сообщений</span>
                    </div>
                </div>
            `;

            // Вставляем после информации профиля
            profileInfo.parentNode.insertBefore(calendarContainer, profileInfo.nextSibling);

            // Рендерим календарь
            this.renderCalendar();

            // Добавляем обработчики
            this.addCalendarEventListeners();
        }, 1000);
    }

    // Рендер календаря
    renderCalendar() {
        const calendarGrid = document.getElementById('calendarGrid');
        if (!calendarGrid) return;

        // Очищаем сетку
        calendarGrid.innerHTML = '';

        // Обновляем заголовок
        const monthYearElement = document.querySelector('.calendar-month-year');
        if (monthYearElement) {
            monthYearElement.textContent = `${this.getMonthName(this.currentMonth)} ${this.currentYear}`;
        }
        

        // Получаем первый день месяца и количество дней
        const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
        const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();

        // Добавляем пустые ячейки для первого дня недели
        for (let i = 0; i < firstDay; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-day empty';
            calendarGrid.appendChild(emptyCell);
        }

        // Добавляем дни месяца
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.dataset.day = day;
            
            // Проверяем активность для этого дня
            const dateKey = this.getDateKey(this.currentYear, this.currentMonth, day);
            const activityCount = this.activityData[dateKey] || 0;
            
            // Устанавливаем уровень активности
            if (activityCount > 0) {
                if (activityCount <= 5) {
                    dayElement.classList.add('level-1');
                } else if (activityCount <= 15) {
                    dayElement.classList.add('level-2');
                } else {
                    dayElement.classList.add('level-3');
                }
                dayElement.title = `${day} ${this.getMonthName(this.currentMonth)}: ${activityCount} активностей`;
            }

            // Проверяем, сегодня ли это
            const today = new Date();
            if (day === today.getDate() && 
                this.currentMonth === today.getMonth() && 
                this.currentYear === today.getFullYear()) {
                dayElement.classList.add('today');
            }

            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        }

        // Обновляем статистику
        this.updateCalendarStats();
    }

    // Обновление статистики календаря
    updateCalendarStats() {
        // Подсчет активных дней
        let activeDays = 0;
        let maxActivity = 0;

        for (const dateKey in this.activityData) {
            const [year, month] = dateKey.split('-').map(Number);
            if (year === this.currentYear && month === this.currentMonth + 1) {
                activeDays++;
                maxActivity = Math.max(maxActivity, this.activityData[dateKey]);
            }
        }

        // Обновляем элементы статистики
        const activeDaysElement = document.getElementById('activeDaysCount');
        const maxActivityElement = document.getElementById('maxActivityCount');

        if (activeDaysElement) activeDaysElement.textContent = activeDays;
        if (maxActivityElement) maxActivityElement.textContent = maxActivity;
    }

    // Получение названия месяца
    getMonthName(monthIndex) {
        const months = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        return months[monthIndex];
    }

    // Добавление обработчиков событий
    addCalendarEventListeners() {
        // Кнопка "Назад"
        const prevBtn = document.querySelector('.calendar-prev');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.currentMonth--;
                if (this.currentMonth < 0) {
                    this.currentMonth = 11;
                    this.currentYear--;
                }
                this.renderCalendar();
            });
        }

        // Кнопка "Вперед"
        const nextBtn = document.querySelector('.calendar-next');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.currentMonth++;
                if (this.currentMonth > 11) {
                    this.currentMonth = 0;
                    this.currentYear++;
                }
                this.renderCalendar();
            });
        }

        // Клик по дням
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('calendar-day') && !e.target.classList.contains('empty')) {
                const day = e.target.dataset.day;
                const dateKey = this.getDateKey(this.currentYear, this.currentMonth, parseInt(day));
                const activityCount = this.activityData[dateKey] || 0;
                
                if (activityCount > 0) {
                    this.showDayDetails(day, activityCount);
                }
            }
        });
    }

    // Показать детали дня
    showDayDetails(day, activityCount) {
        const monthName = this.getMonthName(this.currentMonth);
        const date = new Date(this.currentYear, this.currentMonth, day);
        const today = new Date();
        
        let message = '';
        if (date.toDateString() === today.toDateString()) {
            message = `Сегодня, ${day} ${monthName}: ${activityCount} активностей`;
        } else {
            message = `${day} ${monthName} ${this.currentYear}: ${activityCount} активностей`;
        }
        
        this.showNotification(message);
    }

    // Показать уведомление
    showNotification(message) {
        // Используем существующую систему уведомлений или создаем свою
        if (typeof showNotification === 'function') {
            showNotification(message);
        } else {
            // Создаем временное уведомление
            const notification = document.createElement('div');
            notification.className = 'calendar-notification';
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: var(--message-bg);
                color: white;
                padding: 10px 15px;
                border-radius: 8px;
                z-index: 10000;
                animation: slideIn 0.3s ease;
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease forwards';
                setTimeout(() => notification.remove(), 300);
            }, 2000);
        }
    }

    // Автоматическая регистрация активности при отправке сообщений
    monitorMessagingActivity() {
        const originalSendMessage = window.sendMessage;
        if (originalSendMessage) {
            window.sendMessage = function() {
                // Регистрируем активность
                profileCalendar.registerActivity();
                // Вызываем оригинальную функцию
                return originalSendMessage.apply(this, arguments);
            };
        }

        // Также регистрируем активность при других действиях
        document.addEventListener('click', (e) => {
            if (e.target.closest('#sendBtn') || 
                e.target.closest('.chat-item') || 
                e.target.closest('.search-btn')) {
                profileCalendar.registerActivity();
            }
        });
    }

    // Генерация тестовых данных для демонстрации
    generateDemoData(days = 30) {
        const today = new Date();
        for (let i = 0; i < days; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            
            const dateKey = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
            
            // Случайная активность
            const activityCount = Math.floor(Math.random() * 20);
            if (activityCount > 0) {
                this.activityData[dateKey] = activityCount;
            }
        }
        this.saveActivityData();
    }
}

// Инициализация календаря
let profileCalendar;

document.addEventListener('DOMContentLoaded', () => {
    profileCalendar = new ProfileCalendar();
    
    // Ждем загрузки профиля
    setTimeout(() => {
        profileCalendar.monitorMessagingActivity();
        
        // Для демонстрации: генерация тестовых данных (закомментируйте в продакшене)
        // profileCalendar.generateDemoData();
    }, 2000);
});

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ProfileCalendar };
}