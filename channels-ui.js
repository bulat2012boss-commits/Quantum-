// channels-polls-timer.js - Система таймеров обратного отсчета для опросов

// Переменные состояния таймеров
let activePollTimers = {};
let timerUpdateIntervals = {};

// Основная функция инициализации таймеров
function initPollTimersSystem() {
    console.log("✅ Система таймеров опросов инициализирована");
    integrateTimersIntoPolls();
}

// Интеграция таймеров в систему опросов
function integrateTimersIntoPolls() {
    // Перехватываем создание опросов для добавления таймеров
    const originalCreateAdvancedPoll = window.createAdvancedPoll;
    
    window.createAdvancedPoll = function(channelId) {
        createPollWithTimer(channelId);
    };
    
    // Перехватываем отображение опросов для добавления таймеров
    const originalDisplayAdvancedPoll = window.displayAdvancedPoll;
    
    window.displayAdvancedPoll = function(poll, container) {
        displayPollWithTimer(poll, container);
    };
    
    console.log("✅ Таймеры интегрированы в систему опросов");
}

// Модифицированное модальное окно с таймером
function showAdvancedPollModalWithTimer(channelId) {
    closeActiveModal();
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.cssText = `
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0,0,0,0.7);
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; width: 90vw; max-height: 85vh; overflow-y: auto; animation: scaleIn 0.3s ease;">
            <div style="padding: 20px; border-bottom: 1px solid var(--border-color);">
                <h3 style="margin: 0; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-poll" style="color: #9b59b6;"></i>
                    Создать опрос
                </h3>
            </div>
            
            <div style="padding: 20px;">
                <!-- Вопрос опроса -->
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">
                        Вопрос опроса 
                        <span id="questionCounter" style="float: right; font-size: 12px; opacity: 0.7;">0/200</span>
                    </label>
                    <textarea id="pollQuestion" placeholder="Задайте вопрос..." rows="2"
                           style="width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); color: var(--input-color); font-size: 14px; outline: none; resize: vertical; font-family: inherit;"></textarea>
                </div>
                
                <!-- Варианты ответов -->
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Варианты ответов</label>
                    <div id="pollOptions">
                        <div class="poll-option-row" style="display: flex; gap: 10px; margin-bottom: 10px; align-items: center;">
                            <input type="text" class="option-input" placeholder="Вариант 1" maxlength="100"
                                   style="flex: 1; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color); font-size: 14px; outline: none;">
                            <button class="remove-option" style="padding: 8px 12px; background: #e74c3c; color: white; border: none; border-radius: 6px; cursor: pointer; opacity: 0.5;" disabled>×</button>
                        </div>
                        <div class="poll-option-row" style="display: flex; gap: 10px; margin-bottom: 10px; align-items: center;">
                            <input type="text" class="option-input" placeholder="Вариант 2" maxlength="100"
                                   style="flex: 1; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color); font-size: 14px; outline: none;">
                            <button class="remove-option" style="padding: 8px 12px; background: #e74c3c; color: white; border: none; border-radius: 6px; cursor: pointer;">×</button>
                        </div>
                    </div>
                    <button id="addOptionBtn" style="width: 100%; padding: 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; margin-top: 10px;">
                        + Добавить вариант (осталось: 8)
                    </button>
                </div>
                
                <!-- Настройки -->
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Настройки опроса</label>
                    
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; padding: 12px; background: var(--hover-color); border-radius: 8px; transition: background 0.2s;">
                        <input type="checkbox" id="multipleChoice" style="transform: scale(1.2);">
                        <label for="multipleChoice" style="flex: 1; cursor: pointer;">
                            <div style="font-weight: 500;">Разрешить несколько ответов</div>
                            <div style="font-size: 12px; opacity: 0.7;">Участники смогут выбирать несколько вариантов</div>
                        </label>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; padding: 12px; background: var(--hover-color); border-radius: 8px; transition: background 0.2s;">
                        <input type="checkbox" id="anonymousPoll" style="transform: scale(1.2);">
                        <label for="anonymousPoll" style="flex: 1; cursor: pointer;">
                            <div style="font-weight: 500;">Анонимный опрос</div>
                            <div style="font-size: 12px; opacity: 0.7;">Голоса участников будут скрыты</div>
                        </label>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; padding: 12px; background: var(--hover-color); border-radius: 8px; transition: background 0.2s;">
                        <input type="checkbox" id="quizMode" style="transform: scale(1.2);">
                        <label for="quizMode" style="flex: 1; cursor: pointer;">
                            <div style="font-weight: 500;">Режим викторины</div>
                            <div style="font-size: 12px; opacity: 0.7;">С правильным ответом и объяснением</div>
                        </label>
                    </div>
                    
                    <!-- НОВАЯ ФУНКЦИЯ: ТАЙМЕР ОБРАТНОГО ОТСЧЕТА -->
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; padding: 12px; background: var(--hover-color); border-radius: 8px; transition: background 0.2s;">
                        <input type="checkbox" id="enableTimer" style="transform: scale(1.2);">
                        <label for="enableTimer" style="flex: 1; cursor: pointer;">
                            <div style="font-weight: 500;">Таймер обратного отсчета</div>
                            <div style="font-size: 12px; opacity: 0.7;">Автоматически закрыть опрос через указанное время</div>
                        </label>
                    </div>
                    
                    <div id="timerSettings" style="display: none; margin-top: 10px; padding: 15px; background: var(--primary-bg); border-radius: 8px; border: 1px solid var(--border-color);">
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 15px;">
                            <div>
                                <label style="display: block; margin-bottom: 5px; font-size: 12px; font-weight: 500;">Часы</label>
                                <input type="number" id="timerHours" min="0" max="24" value="0" 
                                       style="width: 100%; padding: 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color);">
                            </div>
                            <div>
                                <label style="display: block; margin-bottom: 5px; font-size: 12px; font-weight: 500;">Минуты</label>
                                <input type="number" id="timerMinutes" min="0" max="59" value="5" 
                                       style="width: 100%; padding: 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color);">
                            </div>
                            <div>
                                <label style="display: block; margin-bottom: 5px; font-size: 12px; font-weight: 500;">Секунды</label>
                                <input type="number" id="timerSeconds" min="0" max="59" value="0" 
                                       style="width: 100%; padding: 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color);">
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 10px;">
                            <label style="display: block; margin-bottom: 5px; font-size: 12px; font-weight: 500;">Быстрый выбор</label>
                            <div style="display: flex; gap: 5px; flex-wrap: wrap;">
                                <button type="button" class="quick-timer-btn" data-minutes="1" style="padding: 6px 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 4px; cursor: pointer; font-size: 11px;">1 мин</button>
                                <button type="button" class="quick-timer-btn" data-minutes="5" style="padding: 6px 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 4px; cursor: pointer; font-size: 11px;">5 мин</button>
                                <button type="button" class="quick-timer-btn" data-minutes="10" style="padding: 6px 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 4px; cursor: pointer; font-size: 11px;">10 мин</button>
                                <button type="button" class="quick-timer-btn" data-minutes="30" style="padding: 6px 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 4px; cursor: pointer; font-size: 11px;">30 мин</button>
                                <button type="button" class="quick-timer-btn" data-hours="1" style="padding: 6px 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 4px; cursor: pointer; font-size: 11px;">1 час</button>
                                <button type="button" class="quick-timer-btn" data-hours="24" style="padding: 6px 10px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 4px; cursor: pointer; font-size: 11px;">24 часа</button>
                            </div>
                        </div>
                        
                        <div style="background: rgba(155, 89, 182, 0.1); padding: 10px; border-radius: 6px; text-align: center;">
                            <div style="font-size: 11px; opacity: 0.7; margin-bottom: 5px;">Таймер закроет опрос через:</div>
                            <div id="timerPreview" style="font-size: 16px; font-weight: bold; color: #9b59b6;">05:00</div>
                        </div>
                    </div>
                    
                    <div id="quizSettings" style="display: none; margin-top: 10px; padding: 15px; background: var(--primary-bg); border-radius: 8px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500;">Правильный ответ</label>
                        <select id="correctAnswer" style="width: 100%; padding: 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color); margin-bottom: 10px;">
                            <option value="">Выберите правильный вариант</option>
                        </select>
                        <textarea id="quizExplanation" placeholder="Объяснение ответа (необязательно)" rows="2"
                               style="width: 100%; padding: 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color); font-size: 13px; resize: vertical;"></textarea>
                    </div>
                </div>
            </div>
            
            <div style="padding: 15px 20px; border-top: 1px solid var(--border-color); display: flex; gap: 10px; justify-content: flex-end;">
                <button id="cancelPollBtn" style="padding: 10px 20px; background: var(--action-btn-bg); color: var(--action-btn-color); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer;">Отмена</button>
                <button id="createPollBtnModal" style="padding: 10px 20px; background: linear-gradient(to right, #4facfe, #00f2fe); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">Создать опрос</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    activeModal = modal;

    // Инициализация обработчиков с таймером
    initPollModalWithTimerHandlers(channelId);
}

// Инициализация модального окна с таймером
function initPollModalWithTimerHandlers(channelId) {
    const optionsContainer = document.getElementById('pollOptions');
    const addOptionBtn = document.getElementById('addOptionBtn');
    const cancelBtn = document.getElementById('cancelPollBtn');
    const createBtn = document.getElementById('createPollBtnModal');
    const questionInput = document.getElementById('pollQuestion');
    const questionCounter = document.getElementById('questionCounter');
    const quizMode = document.getElementById('quizMode');
    const quizSettings = document.getElementById('quizSettings');
    const correctAnswerSelect = document.getElementById('correctAnswer');
    const multipleChoice = document.getElementById('multipleChoice');
    const enableTimer = document.getElementById('enableTimer');
    const timerSettings = document.getElementById('timerSettings');
    const timerHours = document.getElementById('timerHours');
    const timerMinutes = document.getElementById('timerMinutes');
    const timerSeconds = document.getElementById('timerSeconds');
    const timerPreview = document.getElementById('timerPreview');
    const quickTimerBtns = document.querySelectorAll('.quick-timer-btn');
    
    // Обновление предпросмотра таймера
    function updateTimerPreview() {
        const hours = parseInt(timerHours.value) || 0;
        const minutes = parseInt(timerMinutes.value) || 0;
        const seconds = parseInt(timerSeconds.value) || 0;
        
        const totalSeconds = hours * 3600 + minutes * 60 + seconds;
        
        if (totalSeconds === 0) {
            timerPreview.textContent = "Не установлен";
            timerPreview.style.color = "#e74c3c";
        } else {
            const displayHours = hours > 0 ? `${hours.toString().padStart(2, '0')}:` : '';
            const displayMinutes = minutes.toString().padStart(2, '0');
            const displaySeconds = seconds.toString().padStart(2, '0');
            
            timerPreview.textContent = hours > 0 ? 
                `${displayHours}${displayMinutes}:${displaySeconds}` : 
                `${displayMinutes}:${displaySeconds}`;
            timerPreview.style.color = "#9b59b6";
        }
    }
    
    // Включение/выключение таймера
    enableTimer.addEventListener('change', function() {
        timerSettings.style.display = this.checked ? 'block' : 'none';
        if (this.checked) {
            updateTimerPreview();
        }
    });
    
    // Обновление предпросмотра при изменении значений
    [timerHours, timerMinutes, timerSeconds].forEach(input => {
        input.addEventListener('input', updateTimerPreview);
        input.addEventListener('change', function() {
            // Валидация значений
            if (this.value < 0) this.value = 0;
            if (this.id === 'timerHours' && this.value > 24) this.value = 24;
            if ((this.id === 'timerMinutes' || this.id === 'timerSeconds') && this.value > 59) this.value = 59;
            updateTimerPreview();
        });
    });
    
    // Кнопки быстрого выбора времени
    quickTimerBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const minutes = parseInt(this.dataset.minutes) || 0;
            const hours = parseInt(this.dataset.hours) || 0;
            
            timerHours.value = hours;
            timerMinutes.value = minutes;
            timerSeconds.value = 0;
            
            updateTimerPreview();
            
            // Активируем таймер если не активен
            if (!enableTimer.checked) {
                enableTimer.checked = true;
                timerSettings.style.display = 'block';
            }
        });
    });
    
    // Счетчик символов вопроса
    questionInput.addEventListener('input', function() {
        const length = this.value.length;
        questionCounter.textContent = `${length}/200`;
        
        if (length > 180) {
            questionCounter.style.color = '#e74c3c';
        } else if (length > 140) {
            questionCounter.style.color = '#f39c12';
        } else {
            questionCounter.style.color = '';
        }
    });
    
    // Режим викторины
    quizMode.addEventListener('change', function() {
        quizSettings.style.display = this.checked ? 'block' : 'none';
        if (this.checked) {
            updateCorrectAnswerOptions();
            multipleChoice.checked = false;
            multipleChoice.disabled = true;
        } else {
            multipleChoice.disabled = false;
        }
    });
    
    // Добавление варианта ответа
    addOptionBtn.addEventListener('click', function() {
        const optionCount = optionsContainer.querySelectorAll('.poll-option-row').length;
        if (optionCount >= 10) {
            showNotification("Максимум 10 вариантов");
            return;
        }
        
        const newOption = document.createElement('div');
        newOption.className = 'poll-option-row';
        newOption.style.cssText = 'display: flex; gap: 10px; margin-bottom: 10px; align-items: center; animation: fadeIn 0.3s ease;';
        newOption.innerHTML = `
            <input type="text" class="option-input" placeholder="Вариант ${optionCount + 1}" maxlength="100"
                   style="flex: 1; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--input-bg); color: var(--input-color); font-size: 14px; outline: none;">
            <button class="remove-option" style="padding: 8px 12px; background: #e74c3c; color: white; border: none; border-radius: 6px; cursor: pointer;">×</button>
        `;
        
        optionsContainer.appendChild(newOption);
        
        const removeBtn = newOption.querySelector('.remove-option');
        removeBtn.addEventListener('click', function() {
            const rows = optionsContainer.querySelectorAll('.poll-option-row');
            if (rows.length > 2) {
                newOption.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => {
                    newOption.remove();
                    updateRemoveButtons();
                    updateAddButton();
                    if (quizMode.checked) updateCorrectAnswerOptions();
                }, 300);
            }
        });
        
        const optionInput = newOption.querySelector('.option-input');
        optionInput.addEventListener('input', function() {
            if (quizMode.checked) updateCorrectAnswerOptions();
        });
        
        setTimeout(() => optionInput.focus(), 100);
        updateRemoveButtons();
        updateAddButton();
        if (quizMode.checked) updateCorrectAnswerOptions();
    });
    
    // Обновление вариантов правильного ответа
    function updateCorrectAnswerOptions() {
        const options = Array.from(optionsContainer.querySelectorAll('.option-input'))
            .map(input => input.value.trim())
            .filter(text => text);
        
        correctAnswerSelect.innerHTML = '<option value="">Выберите правильный вариант</option>';
        options.forEach((option, index) => {
            const optionElement = document.createElement('option');
            optionElement.value = `option_${index}`;
            optionElement.textContent = option || `Вариант ${index + 1}`;
            correctAnswerSelect.appendChild(optionElement);
        });
    }
    
    // Обновление кнопки добавления
    function updateAddButton() {
        const optionCount = optionsContainer.querySelectorAll('.poll-option-row').length;
        const remaining = 10 - optionCount;
        addOptionBtn.textContent = `+ Добавить вариант (осталось: ${remaining})`;
        addOptionBtn.disabled = remaining <= 0;
    }
    
    // Обработчики удаления вариантов
    function updateRemoveButtons() {
        const removeBtns = optionsContainer.querySelectorAll('.remove-option');
        const rows = optionsContainer.querySelectorAll('.poll-option-row');
        
        removeBtns.forEach(btn => {
            if (rows.length <= 2) {
                btn.disabled = true;
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
            } else {
                btn.disabled = false;
                btn.style.opacity = '1';
                btn.style.cursor = 'pointer';
            }
        });
    }
    
    // Отмена создания
    cancelBtn.addEventListener('click', closeActiveModal);
    
    // Создание опроса с таймером
    createBtn.addEventListener('click', function() {
        createPollWithTimer(channelId);
    });
    
    // Закрытие по клику вне модального окна
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeActiveModal();
    });
    
    // Закрытие по ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeActiveModal();
    });
    
    // Фокус на поле вопроса
    setTimeout(() => questionInput.focus(), 100);
    updateRemoveButtons();
    updateAddButton();
    updateTimerPreview();
}

// Создание опроса с таймером
function createPollWithTimer(channelId) {
    const question = document.getElementById('pollQuestion').value.trim();
    const optionInputs = document.querySelectorAll('.option-input');
    const multipleChoice = document.getElementById('multipleChoice').checked;
    const anonymous = document.getElementById('anonymousPoll').checked;
    const quizMode = document.getElementById('quizMode').checked;
    const correctAnswer = document.getElementById('correctAnswer').value;
    const quizExplanation = document.getElementById('quizExplanation').value.trim();
    const enableTimer = document.getElementById('enableTimer').checked;
    const timerHours = parseInt(document.getElementById('timerHours').value) || 0;
    const timerMinutes = parseInt(document.getElementById('timerMinutes').value) || 0;
    const timerSeconds = parseInt(document.getElementById('timerSeconds').value) || 0;
    
    // Валидация
    if (!question) {
        showNotification("Введите вопрос опроса");
        document.getElementById('pollQuestion').focus();
        return;
    }
    
    if (question.length > 200) {
        showNotification("Вопрос слишком длинный. Максимум 200 символов");
        return;
    }
    
    const options = [];
    optionInputs.forEach(input => {
        const text = input.value.trim();
        if (text) {
            if (text.length > 100) {
                showNotification(`Вариант "${text.substring(0, 20)}..." слишком длинный. Максимум 100 символов`);
                return;
            }
            options.push(text);
        }
    });
    
    if (options.length < 2) {
        showNotification("Добавьте минимум 2 варианта ответа");
        return;
    }
    
    if (quizMode && !correctAnswer) {
        showNotification("Выберите правильный ответ для викторины");
        return;
    }
    
    // Валидация таймера
    let timerDuration = 0;
    if (enableTimer) {
        timerDuration = timerHours * 3600 + timerMinutes * 60 + timerSeconds;
        if (timerDuration <= 0) {
            showNotification("Установите корректное время для таймера");
            return;
        }
        if (timerDuration > 24 * 3600) {
            showNotification("Таймер не может превышать 24 часа");
            return;
        }
    }
    
    // Создаем опрос
    const pollId = database.ref('channelPolls').push().key;
    const timestamp = Date.now();
    
    const pollData = {
        id: pollId,
        question: question,
        options: {},
        authorId: userId,
        authorName: currentUser,
        channelId: channelId,
        timestamp: timestamp,
        multipleAnswers: multipleChoice,
        anonymous: anonymous,
        quizMode: quizMode,
        totalVotes: 0,
        voters: {},
        type: 'poll',
        settings: {
            allowChangeVote: true,
            showResults: !quizMode
        }
    };
    
    // Добавляем варианты ответов
    options.forEach((option, index) => {
        const optionKey = `option_${index}`;
        pollData.options[optionKey] = {
            text: option,
            votes: 0,
            voters: {}
        };
    });
    
    // Настройки викторины
    if (quizMode) {
        pollData.quiz = {
            correctAnswer: correctAnswer,
            explanation: quizExplanation,
            showResults: false
        };
        pollData.multipleAnswers = false;
    }
    
    // Настройки таймера
    if (enableTimer && timerDuration > 0) {
        const endTime = timestamp + (timerDuration * 1000);
        pollData.timer = {
            enabled: true,
            duration: timerDuration,
            endTime: endTime,
            active: true
        };
    }
    
    // Блокируем кнопку
    const createBtn = document.getElementById('createPollBtnModal');
    createBtn.disabled = true;
    createBtn.textContent = 'Создание...';
    createBtn.style.opacity = '0.7';
    
    // Сохраняем в базу
    database.ref('channelPolls/' + pollId).set(pollData)
        .then(() => {
            showNotification("✅ Опрос создан!" + (enableTimer ? " Таймер запущен." : ""));
            closeActiveModal();
            
            // Запускаем таймер если включен
            if (enableTimer && timerDuration > 0) {
                startPollTimer(pollId, timerDuration);
            }
            
            // Обновляем канал
            database.ref('channels/' + channelId).update({
                lastMessage: "📊 " + (quizMode ? "Викторина: " : "Опрос: ") + 
                           (question.length > 25 ? question.substring(0, 22) + '...' : question),
                lastMessageTime: timestamp
            });
        })
        .catch(error => {
            console.error("Ошибка создания опроса:", error);
            showNotification("❌ Ошибка создания опроса");
            createBtn.disabled = false;
            createBtn.textContent = 'Создать опрос';
            createBtn.style.opacity = '1';
        });
}

// Запуск таймера опроса
function startPollTimer(pollId, duration) {
    const endTime = Date.now() + (duration * 1000);
    
    // Сохраняем время окончания в базе
    database.ref('channelPolls/' + pollId + '/timer').update({
        endTime: endTime,
        active: true
    });
    
    // Запускаем интервал обновления
    const timerInterval = setInterval(() => {
        updatePollTimerDisplay(pollId);
    }, 1000);
    
    // Сохраняем ID интервала
    timerUpdateIntervals[pollId] = timerInterval;
    
    // Устанавливаем таймаут для закрытия опроса
    setTimeout(() => {
        closePollByTimer(pollId);
    }, duration * 1000);
    
    console.log(`⏰ Таймер запущен для опроса ${pollId}, закроется через ${duration} секунд`);
}

// Обновление отображения таймера
function updatePollTimerDisplay(pollId) {
    const pollElement = document.querySelector(`.poll-message[data-poll-id="${pollId}"]`);
    if (!pollElement) return;
    
    const timerElement = pollElement.querySelector('.poll-timer');
    if (!timerElement) return;
    
    database.ref('channelPolls/' + pollId + '/timer').once('value')
        .then(snapshot => {
            const timer = snapshot.val();
            if (!timer || !timer.active) return;
            
            const now = Date.now();
            const timeLeft = Math.max(0, timer.endTime - now);
            
            if (timeLeft <= 0) {
                timerElement.innerHTML = '<span style="color: #e74c3c;"><i class="fas fa-lock"></i> Опрос закрыт</span>';
                return;
            }
            
            const hours = Math.floor(timeLeft / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
            
            let timeString = '';
            if (hours > 0) {
                timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            } else {
                timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }
            
            // Меняем цвет при малом остатке времени
            let color = '#9b59b6';
            if (timeLeft < 30000) { // 30 секунд
                color = '#e74c3c';
                timerElement.style.animation = 'pulse 1s infinite';
            } else if (timeLeft < 60000) { // 1 минута
                color = '#f39c12';
            }
            
            timerElement.innerHTML = `<span style="color: ${color};"><i class="fas fa-clock"></i> ${timeString}</span>`;
        })
        .catch(error => {
            console.error("Ошибка обновления таймера:", error);
        });
}

// Закрытие опроса по таймеру
function closePollByTimer(pollId) {
    database.ref('channelPolls/' + pollId).update({
        closed: true,
        closedAt: Date.now(),
        closedBy: 'system',
        'timer/active': false
    })
    .then(() => {
        showNotification(`⏰ Опрос автоматически закрыт по таймеру`);
        
        // Останавливаем интервал обновления
        if (timerUpdateIntervals[pollId]) {
            clearInterval(timerUpdateIntervals[pollId]);
            delete timerUpdateIntervals[pollId];
        }
    })
    .catch(error => {
        console.error("Ошибка закрытия опроса по таймеру:", error);
    });
}

// Отображение опроса с таймером
function displayPollWithTimer(poll, container) {
    const pollElement = document.createElement('div');
    pollElement.className = 'poll-message';
    pollElement.dataset.pollId = poll.id;
    pollElement.style.cssText = `
        background: var(--hover-color);
        border-radius: 12px;
        padding: 15px;
        margin: 10px 0;
        border-left: 4px solid ${poll.quizMode ? '#e74c3c' : '#9b59b6'};
        animation: fadeIn 0.3s ease;
        position: relative;
        user-select: none;
    `;
    
    const hasVoted = poll.voters && poll.voters[userId];
    const userVotes = hasVoted ? Object.keys(poll.voters[userId]) : [];
    const totalVotes = poll.totalVotes || 0;
    const isClosed = poll.closed;
    const canVote = !hasVoted && !isClosed;
    const canChangeVote = hasVoted && !isClosed && (poll.settings?.allowChangeVote !== false);
    const hasTimer = poll.timer && poll.timer.enabled && poll.timer.active;
    
    // Бейджи
    const badges = [];
    if (poll.quizMode) badges.push('<span style="color: #e74c3c; font-size: 12px;">🎯 Викторина</span>');
    if (poll.multipleAnswers) badges.push('<span style="color: #3498db; font-size: 12px;">✓ Множественный выбор</span>');
    if (poll.anonymous) badges.push('<span style="color: #7f8c8d; font-size: 12px;">👤 Анонимный</span>');
    if (isClosed) badges.push('<span style="color: #e74c3c; font-size: 12px;">🔒 Закрыт</span>');
    if (hasTimer && !isClosed) badges.push('<span style="color: #9b59b6; font-size: 12px;">⏰ Таймер</span>');
    
    // Таймер
    let timerHTML = '';
    if (hasTimer && !isClosed) {
        timerHTML = `
            <div class="poll-timer" style="margin-bottom: 10px; padding: 8px; background: rgba(155, 89, 182, 0.1); border-radius: 6px; text-align: center; font-weight: bold;">
                <span style="color: #9b59b6;"><i class="fas fa-clock"></i> Загрузка...</span>
            </div>
        `;
        
        // Запускаем обновление таймера
        setTimeout(() => updatePollTimerDisplay(poll.id), 100);
    }
    
    // Создаем варианты ответов
    const optionsHTML = Object.keys(poll.options).map(optionKey => {
        const option = poll.options[optionKey];
        const votes = option.votes || 0;
        const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
        const isSelected = userVotes.includes(optionKey);
        const isCorrect = poll.quizMode && poll.quiz.correctAnswer === optionKey;
        const showResults = poll.quizMode ? poll.quiz.showResults : true;
        
        let optionStyle = `margin: 8px 0; padding: 12px; background: var(--primary-bg); border-radius: 8px; `;
        optionStyle += `cursor: ${(canVote || (canChangeVote && poll.multipleAnswers)) ? 'pointer' : 'default'}; `;
        optionStyle += `border: 2px solid `;
        
        if (isSelected) {
            optionStyle += isCorrect && showResults ? '#2ecc71' : '#9b59b6';
        } else if (isCorrect && showResults) {
            optionStyle += '#2ecc71';
        } else {
            optionStyle += 'var(--border-color)';
        }
        optionStyle += '; transition: all 0.3s ease;';
        
        return `
            <div class="poll-option ${isSelected ? 'selected' : ''}" 
                 data-poll-id="${poll.id}" 
                 data-option-key="${optionKey}"
                 style="${optionStyle}">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <span style="font-size: 14px; font-weight: ${isSelected ? '600' : '400'}; display: flex; align-items: center; gap: 8px;">
                        ${option.text}
                        ${isCorrect && showResults ? '✅' : ''}
                        ${isSelected && !isCorrect && poll.quizMode && showResults ? '❌' : ''}
                    </span>
                    <span style="font-size: 12px; color: ${isSelected ? (isCorrect && showResults ? '#2ecc71' : '#9b59b6') : 'var(--text-color)'}; opacity: 0.8;">
                        ${votes} (${percentage}%)
                    </span>
                </div>
                <div style="height: 6px; background: var(--border-color); border-radius: 3px; overflow: hidden;">
                    <div style="height: 100%; background: ${isCorrect && showResults ? '#2ecc71' : '#9b59b6'}; width: ${percentage}%; transition: width 0.5s ease;"></div>
                </div>
            </div>
        `;
    }).join('');
    
    const timeString = new Date(poll.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    pollElement.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
            <i class="fas fa-poll" style="color: ${poll.quizMode ? '#e74c3c' : '#9b59b6'};"></i>
            <strong>${poll.authorName}</strong>
            <span style="font-size: 11px; opacity: 0.7;">создал(а) ${poll.quizMode ? 'викторину' : 'опрос'}</span>
        </div>
        
        <div style="font-weight: 600; margin-bottom: 15px; font-size: 16px; user-select: none;">${poll.question}</div>
        
        ${timerHTML}
        
        <div class="poll-options">
            ${optionsHTML}
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 12px; opacity: 0.7;">
            <div>
                ${badges.join(' ')}
                <span style="margin-left: 10px;">Голосов: ${totalVotes}</span>
            </div>
            <span>${timeString}</span>
        </div>
        
        ${hasVoted ? `
            <div style="color: #9b59b6; font-size: 12px; margin-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                <span><i class="fas fa-check"></i> Вы проголосовали</span>
                ${canChangeVote ? `
                    <div style="display: flex; gap: 5px;">
                        ${poll.multipleAnswers ? '' : `<button class="change-vote-btn" data-poll-id="${poll.id}" style="background: none; border: 1px solid var(--border-color); color: var(--text-color); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Изменить голос</button>`}
                        <button class="reset-vote-btn" data-poll-id="${poll.id}" style="background: none; border: 1px solid var(--border-color); color: var(--text-color); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Отменить голос</button>
                    </div>
                ` : ''}
            </div>
        ` : ''}
        
        ${poll.quizMode && poll.quiz?.showResults && poll.quiz.explanation ? `
            <div style="margin-top: 10px; padding: 10px; background: rgba(46, 204, 113, 0.1); border-radius: 6px; border-left: 3px solid #2ecc71;">
                <div style="font-weight: 500; color: #2ecc71; margin-bottom: 5px;">Объяснение:</div>
                <div style="font-size: 13px;">${poll.quiz.explanation}</div>
            </div>
        ` : ''}
    `;
    
    container.appendChild(pollElement);
    
    // Добавляем обработчики
    addPollEventHandlersWithTimer(pollElement, poll, canVote, canChangeVote);
}

// Добавление обработчиков с поддержкой таймера
function addPollEventHandlersWithTimer(pollElement, poll, canVote, canChangeVote) {
    const optionElements = pollElement.querySelectorAll('.poll-option');
    
    // Обработчики для вариантов ответа
    optionElements.forEach(optionEl => {
        const canInteract = canVote || (canChangeVote && poll.multipleAnswers);
        
        if (canInteract) {
            optionEl.addEventListener('click', function() {
                const pollId = this.getAttribute('data-poll-id');
                const optionKey = this.getAttribute('data-option-key');
                handleAdvancedVote(pollId, optionKey, poll);
            });
            
            optionEl.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
                this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            });
            
            optionEl.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = 'none';
            });
        }
    });
    
    // Кнопка изменения голоса
    const changeVoteBtn = pollElement.querySelector('.change-vote-btn');
    if (changeVoteBtn) {
        changeVoteBtn.addEventListener('click', function() {
            const pollId = this.dataset.pollId;
            enableVoteChange(pollId);
        });
    }
    
    // Кнопка отмены голоса
    const resetVoteBtn = pollElement.querySelector('.reset-vote-btn');
    if (resetVoteBtn) {
        resetVoteBtn.addEventListener('click', function() {
            const pollId = this.dataset.pollId;
            resetUserVote(pollId);
        });
    }
}

// Восстановление таймеров при загрузке страницы
function restoreActiveTimers() {
    database.ref('channelPolls').orderByChild('timer/active').equalTo(true).once('value')
        .then(snapshot => {
            if (!snapshot.exists()) return;
            
            const polls = snapshot.val();
            Object.keys(polls).forEach(pollId => {
                const poll = polls[pollId];
                if (poll.timer && poll.timer.active && poll.timer.endTime) {
                    const timeLeft = Math.max(0, poll.timer.endTime - Date.now());
                    
                    if (timeLeft > 0) {
                        // Перезапускаем таймер
                        const duration = Math.ceil(timeLeft / 1000);
                        startPollTimer(pollId, duration);
                        console.log(`⏰ Восстановлен таймер для опроса ${pollId}, осталось ${duration} секунд`);
                    } else {
                        // Таймер истек, закрываем опрос
                        closePollByTimer(pollId);
                    }
                }
            });
        })
        .catch(error => {
            console.error("Ошибка восстановления таймеров:", error);
        });
}

// Добавление CSS стилей для таймеров
function addTimerStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.7; }
            100% { opacity: 1; }
        }
        
        .quick-timer-btn:hover {
            background: rgba(155, 89, 182, 0.2) !important;
            transform: translateY(-1px) !important;
        }
        
        .poll-timer {
            transition: all 0.3s ease;
        }
    `;
    document.head.appendChild(style);
}

// Инициализация системы при загрузке
document.addEventListener('DOMContentLoaded', function() {
    console.log("⏰ Система таймеров опросов загружается...");
    
    addTimerStyles();
    
    // Ждем готовности системы
    const initInterval = setInterval(() => {
        if (typeof database !== 'undefined' && window.PollsSystem) {
            clearInterval(initInterval);
            setTimeout(() => {
                initPollTimersSystem();
                restoreActiveTimers();
                
                // Переопределяем модальное окно создания опроса
                if (window.showAdvancedPollModal) {
                    window.showAdvancedPollModal = showAdvancedPollModalWithTimer;
                }
            }, 1000);
        }
    }, 500);
});

// Глобальный экспорт
window.PollTimersSystem = {
    init: initPollTimersSystem,
    restoreTimers: restoreActiveTimers,
    version: '1.0'
};

console.log("✅ Quantum Messenger Poll Timers System v1.0 loaded!");