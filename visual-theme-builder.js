// Quantum Messenger - Визуальный Конструктор Тем v0.1 (Mobile)
// Файл: theme-designer-mobile-v0.1.js

class ThemeDesignerMobile {
    constructor() {
        this.isActive = false;
        this.currentTheme = this.loadTheme();
        this.customCSS = '';
        this.init();
    }

    init() {
        console.log('Quantum Theme Designer Mobile v0.1 инициализирован');
        this.applyCurrentTheme();
        this.integrateIntoThemeMenu();
        this.createDesignerModal();
    }

    // Загрузка сохраненной темы
    loadTheme() {
        const saved = localStorage.getItem('quantumCustomThemeMobile');
        return saved ? JSON.parse(saved) : {
            primaryBg: '',
            headerBg: '',
            messageBg: '',
            otherMsgBg: '',
            textColor: '',
            inputBg: '',
            borderColor: ''
        };
    }

    // Сохранение темы
    saveTheme(themeData) {
        this.currentTheme = {...this.currentTheme, ...themeData};
        localStorage.setItem('quantumCustomThemeMobile', JSON.stringify(this.currentTheme));
        this.applyCurrentTheme();
    }

    // Применение темы к интерфейсу
    applyCurrentTheme() {
        const root = document.documentElement;
        
        // Удаляем старые кастомные стили
        const oldStyle = document.getElementById('quantum-custom-theme');
        if (oldStyle) oldStyle.remove();

        // Создаем новые стили
        const style = document.createElement('style');
        style.id = 'quantum-custom-theme';
        
        let css = ':root {\n';
        
        if (this.currentTheme.primaryBg) {
            css += `  --primary-bg: ${this.currentTheme.primaryBg} !important;\n`;
        }
        if (this.currentTheme.headerBg) {
            css += `  --header-bg: ${this.currentTheme.headerBg} !important;\n`;
        }
        if (this.currentTheme.messageBg) {
            css += `  --message-bg: ${this.currentTheme.messageBg} !important;\n`;
        }
        if (this.currentTheme.otherMsgBg) {
            css += `  --other-msg-bg: ${this.currentTheme.otherMsgBg} !important;\n`;
        }
        if (this.currentTheme.textColor) {
            css += `  --text-color: ${this.currentTheme.textColor} !important;\n`;
        }
        if (this.currentTheme.inputBg) {
            css += `  --input-bg: ${this.currentTheme.inputBg} !important;\n`;
        }
        if (this.currentTheme.borderColor) {
            css += `  --border-color: ${this.currentTheme.borderColor} !important;\n`;
        }
        
        css += '}\n';
        
        // Добавляем кастомные стили для светлой темы
        css += '.light-theme {\n';
        if (this.currentTheme.primaryBg) {
            css += `  --primary-bg: ${this.currentTheme.primaryBg} !important;\n`;
        }
        css += '}\n';
        
        style.textContent = css;
        document.head.appendChild(style);
    }

    // Интеграция в меню темы
    integrateIntoThemeMenu() {
        // Добавляем кнопку конструктора в модальное окно темы
        const themeModal = document.getElementById('themeModal');
        if (themeModal) {
            const themeOptions = themeModal.querySelector('.modal-content');
            
            const designerOption = document.createElement('div');
            designerOption.className = 'theme-option designer-option';
            designerOption.innerHTML = `
                <div class="theme-preview designer-preview" style="background: linear-gradient(45deg, #4facfe, #00f2fe, #a0d2eb);"></div>
                <div style="flex: 1; display: flex; justify-content: space-between; align-items: center;">
                    <span>🎨 Визуальный Конструктор</span>
                    <small style="opacity: 0.7; font-size: 11px;">NEW</small>
                </div>
            `;
            
            designerOption.addEventListener('click', () => {
                this.openDesigner();
                themeModal.classList.remove('active');
            });
            
            // Вставляем после существующих опций тем
            const existingOptions = themeModal.querySelectorAll('.theme-option');
            const lastOption = existingOptions[existingOptions.length - 1];
            lastOption.parentNode.insertBefore(designerOption, lastOption.nextSibling);
        }
    }

    // Создание модального окна конструктора
    createDesignerModal() {
        const modalHTML = `
            <div class="modal" id="themeDesignerModal">
                <div class="modal-content" style="max-width: 95vw; height: 90vh; margin: 2vh auto; padding: 0;">
                    <div style="display: flex; flex-direction: column; height: 100%;">
                        <!-- Заголовок -->
                        <div style="padding: 20px 15px 15px; text-align: center; background: var(--header-bg); border-radius: 12px 12px 0 0;">
                            <h3 style="margin: 0 0 8px; display: flex; align-items: center; justify-content: center; gap: 10px;">
                                <i class="fas fa-magic" style="color: #4facfe;"></i>
                                Визуальный Конструктор
                            </h3>
                            <p style="margin: 0; font-size: 14px; opacity: 0.8; line-height: 1.4;">
                                Переделайте интерфейс под себя за 5 минут!<br>
                                <small>Перетаскивайте блоки и меняйте цвета</small>
                            </p>
                        </div>

                        <!-- Основной контент -->
                        <div style="flex: 1; display: flex; flex-direction: column; overflow: hidden; padding: 15px; gap: 15px;">
                            
                            <!-- Реальный превью чата -->
                            <div style="flex: 1; background: var(--primary-bg); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; border: 2px solid var(--border-color);">
                                <!-- Шапка чата -->
                                <div class="designer-header" style="padding: 12px; background: var(--header-bg); display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--border-color);">
                                    <div style="width: 35px; height: 35px; border-radius: 50%; background: linear-gradient(45deg, #4facfe, #00f2fe);"></div>
                                    <div style="flex: 1;">
                                        <div style="font-weight: bold; font-size: 16px;">User</div>
                                        <div style="font-size: 12px; opacity: 0.7;">онлайн</div>
                                    </div>
                                    <div style="width: 30px; height: 30px; border-radius: 50%; background: var(--border-color); display: flex; align-items: center; justify-content: center;">
                                        <i class="fas fa-ellipsis-v" style="font-size: 12px;"></i>
                                    </div>
                                </div>
                                
                                <!-- Сообщения -->
                                <div class="designer-messages" style="flex: 1; padding: 15px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto;">
                                    <!-- Чужие сообщения -->
                                    <div class="designer-message other" style="align-self: flex-start; background: var(--other-msg-bg); padding: 10px 14px; border-radius: 18px; max-width: 80%; border: 1px solid var(--border-color);">
                                        <div style="font-size: 14px;">Привет! Как твои дела?</div>
                                        <div style="font-size: 10px; opacity: 0.6; text-align: right; margin-top: 4px;">12:30</div>
                                    </div>
                                    
                                    <!-- Мои сообщения -->
                                    <div class="designer-message my" style="align-self: flex-end; background: var(--message-bg); color: white; padding: 10px 14px; border-radius: 18px; max-width: 80%;">
                                        <div style="font-size: 14px;">Отлично! Только настроил новый дизайн мессенджера 🎨</div>
                                        <div style="font-size: 10px; opacity: 0.8; text-align: right; margin-top: 4px;">12:31</div>
                                    </div>
                                    
                                    <div class="designer-message other" style="align-self: flex-start; background: var(--other-msg-bg); padding: 10px 14px; border-radius: 18px; max-width: 80%; border: 1px solid var(--border-color);">
                                        <div style="font-size: 14px;">Круто! Покажешь?</div>
                                        <div style="font-size: 10px; opacity: 0.6; text-align: right; margin-top: 4px;">12:32</div>
                                    </div>
                                </div>
                                
                                <!-- Поле ввода -->
                                <div class="designer-input" style="padding: 12px; background: var(--header-bg); border-top: 1px solid var(--border-color); display: flex; gap: 8px; align-items: center;">
                                    <div style="flex: 1; height: 40px; background: var(--input-bg); border-radius: 20px; display: flex; align-items: center; padding: 0 15px; color: var(--text-color);">
                                        Напишите сообщение...
                                    </div>
                                    <div style="width: 40px; height: 40px; background: var(--message-bg); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white;">
                                        <i class="fas fa-paper-plane" style="font-size: 16px;"></i>
                                    </div>
                                </div>
                            </div>

                            <!-- Панель инструментов -->
                            <div style="background: var(--header-bg); border-radius: 12px; padding: 15px;">
                                <h4 style="margin: 0 0 12px; text-align: center; font-size: 16px;">Быстрая настройка</h4>
                                
                                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px;">
                                    <button class="designer-tool-btn" data-element="header">
                                        <i class="fas fa-heading"></i>
                                        <span>Шапка</span>
                                    </button>
                                    <button class="designer-tool-btn" data-element="background">
                                        <i class="fas fa-desktop"></i>
                                        <span>Фон</span>
                                    </button>
                                    <button class="designer-tool-btn" data-element="messages">
                                        <i class="fas fa-comment"></i>
                                        <span>Сообщения</span>
                                    </button>
                                    <button class="designer-tool-btn" data-element="input">
                                        <i class="fas fa-edit"></i>
                                        <span>Ввод</span>
                                    </button>
                                    <button class="designer-tool-btn" data-element="text">
                                        <i class="fas fa-font"></i>
                                        <span>Текст</span>
                                    </button>
                                    <button class="designer-tool-btn" data-element="borders">
                                        <i class="fas fa-square"></i>
                                        <span>Границы</span>
                                    </button>
                                </div>

                                <!-- Быстрые темы -->
                                <div style="display: flex; gap: 6px; overflow-x: auto; padding: 5px 0;">
                                    <button class="quick-theme-btn" data-theme="default">
                                        <i class="fas fa-palette"></i>
                                        Стандартная
                                    </button>
                                    <button class="quick-theme-btn" data-theme="dark">
                                        <i class="fas fa-moon"></i>
                                        Тёмная
                                    </button>
                                    <button class="quick-theme-btn" data-theme="light">
                                        <i class="fas fa-sun"></i>
                                        Светлая
                                    </button>
                                    <button class="quick-theme-btn" data-theme="blue">
                                        <i class="fas fa-tint"></i>
                                        Синяя
                                    </button>
                                    <button class="quick-theme-btn" data-theme="green">
                                        <i class="fas fa-leaf"></i>
                                        Зелёная
                                    </button>
                                    <button class="quick-theme-btn" data-theme="purple">
                                        <i class="fas fa-gem"></i>
                                        Фиолетовая
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Кнопки действий -->
                        <div style="padding: 15px; border-top: 1px solid var(--border-color); display: flex; gap: 10px; background: var(--header-bg); border-radius: 0 0 12px 12px;">
                            <button class="modal-btn secondary" id="resetDesignerBtn" style="flex: 1;">
                                <i class="fas fa-undo"></i> Сброс
                            </button>
                            <button class="modal-btn secondary" id="closeDesignerBtn" style="flex: 1;">
                                <i class="fas fa-times"></i> Закрыть
                            </button>
                            <button class="modal-btn primary" id="applyDesignerBtn" style="flex: 1;">
                                <i class="fas fa-check"></i> Применить
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.addDesignerStyles();
        this.initDesignerEvents();
    }

    // Добавление стилей для конструктора
    addDesignerStyles() {
        const styles = `
            <style>
            .designer-option {
                background: linear-gradient(45deg, rgba(79, 172, 254, 0.1), rgba(0, 242, 254, 0.1)) !important;
                border: 2px solid #4facfe !important;
            }

            .designer-tool-btn {
                padding: 12px 8px;
                background: var(--input-bg);
                border: 1px solid var(--border-color);
                border-radius: 10px;
                color: var(--text-color);
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
                font-size: 11px;
            }

            .designer-tool-btn:hover {
                background: var(--message-bg);
                color: white;
                transform: translateY(-2px);
            }

            .designer-tool-btn i {
                font-size: 16px;
            }

            .quick-theme-btn {
                padding: 10px 12px;
                background: var(--input-bg);
                border: 1px solid var(--border-color);
                border-radius: 20px;
                color: var(--text-color);
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 11px;
                white-space: nowrap;
                flex-shrink: 0;
            }

            .quick-theme-btn:hover {
                background: var(--message-bg);
                color: white;
                transform: scale(1.05);
            }

            .quick-theme-btn i {
                font-size: 12px;
            }

            /* Цветовая палитра */
            .color-palette {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 8px;
                padding: 10px;
            }

            .color-option {
                width: 100%;
                height: 40px;
                border-radius: 8px;
                cursor: pointer;
                border: 2px solid transparent;
                transition: all 0.3s ease;
            }

            .color-option:hover {
                transform: scale(1.1);
                border-color: white;
            }

            /* Адаптивность для мобильных */
            @media (max-width: 480px) {
                .designer-tool-btn {
                    padding: 10px 6px;
                    font-size: 10px;
                    gap: 4px;
                }

                .designer-tool-btn i {
                    font-size: 14px;
                }

                .quick-theme-btn {
                    padding: 8px 10px;
                    font-size: 10px;
                    gap: 4px;
                }
            }

            /* Анимации для конструктора */
            @keyframes designerSlideIn {
                from {
                    opacity: 0;
                    transform: translateY(50px) scale(0.9);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            #themeDesignerModal .modal-content {
                animation: designerSlideIn 0.3s ease-out;
            }

            /* Стили для перетаскивания на мобильных */
            .designer-element {
                transition: transform 0.2s ease;
            }

            .designer-element.dragging {
                opacity: 0.8;
                transform: scale(1.02);
            }
            </style>
        `;

        document.head.insertAdjacentHTML('beforeend', styles);
    }

    // Инициализация обработчиков событий
    initDesignerEvents() {
        const modal = document.getElementById('themeDesignerModal');
        const closeBtn = document.getElementById('closeDesignerBtn');
        const applyBtn = document.getElementById('applyDesignerBtn');
        const resetBtn = document.getElementById('resetDesignerBtn');
        const toolBtns = document.querySelectorAll('.designer-tool-btn');
        const themeBtns = document.querySelectorAll('.quick-theme-btn');

        // Закрытие модального окна
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        // Применение темы
        applyBtn.addEventListener('click', () => {
            this.applyCurrentTheme();
            this.showNotification('🎨 Тема применена ко всему мессенджеру!');
            modal.classList.remove('active');
        });

        // Сброс темы
        resetBtn.addEventListener('click', () => {
            this.resetTheme();
            this.showNotification('🔄 Тема сброшена к стандартной');
        });

        // Обработчики кнопок инструментов
        toolBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const element = e.currentTarget.dataset.element;
                this.showColorPicker(element);
            });
        });

        // Быстрые темы
        themeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.currentTarget.dataset.theme;
                this.applyQuickTheme(theme);
            });
        });

        // Инициализация перетаскивания для мобильных
        this.initTouchInteractions();
    }

    // Показать выбор цвета для элемента
    showColorPicker(elementType) {
        const colors = this.getColorsForElement(elementType);
        const elementNames = {
            'header': 'шапки',
            'background': 'фона',
            'messages': 'сообщений',
            'input': 'поля ввода', 
            'text': 'текста',
            'borders': 'границ'
        };

        let colorHTML = `
            <div style="padding: 15px;">
                <h4 style="text-align: center; margin-bottom: 15px;">Выберите цвет ${elementNames[elementType]}</h4>
                <div class="color-palette">
        `;
        
        colors.forEach(color => {
            colorHTML += `
                <div class="color-option" style="background: ${color};" 
                     onclick="themeDesigner.applyColorToElement('${elementType}', '${color}')">
                </div>
            `;
        });
        
        colorHTML += `
                </div>
                <div style="margin-top: 15px; display: flex; gap: 10px;">
                    <button class="modal-btn secondary" onclick="themeDesigner.closeColorPicker()" style="flex: 1;">Отмена</button>
                </div>
            </div>
        `;
        
        this.showCustomModal(`Цвет ${elementNames[elementType]}`, colorHTML);
    }

    // Получить цвета для элемента
    getColorsForElement(elementType) {
        const colorSets = {
            'header': ['#2c5364', '#203a43', '#0f2027', '#1a1a2e', '#16213e', '#0f3460', '#1b262c', '#0f4c75'],
            'background': ['#0f2027', '#203a43', '#2c5364', '#1a1a2e', '#16213e', '#0f3460', '#1b262c', '#0f4c75'],
            'messages': ['#4facfe', '#00f2fe', '#a0d2eb', '#7fdbda', '#6a9bd8', '#5d8bf4', '#4d77ff', '#3d5af1'],
            'input': ['#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6', '#ffffff', '#f5f7fa', '#e4e7eb', '#f1f3f6'],
            'text': ['#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6', '#2d3748', '#4a5568', '#718096', '#a0aec0'],
            'borders': ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0.3)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.3)']
        };
        
        return colorSets[elementType] || colorSets.background;
    }

    // Применить цвет к элементу
    applyColorToElement(elementType, color) {
        const themeUpdate = {};
        
        switch(elementType) {
            case 'header':
                themeUpdate.headerBg = color;
                break;
            case 'background':
                themeUpdate.primaryBg = color;
                break;
            case 'messages':
                themeUpdate.messageBg = color;
                break;
            case 'input':
                themeUpdate.inputBg = color;
                break;
            case 'text':
                themeUpdate.textColor = color;
                break;
            case 'borders':
                themeUpdate.borderColor = color;
                break;
        }
        
        this.saveTheme(themeUpdate);
        this.closeColorPicker();
        this.showNotification(`🎨 Цвет ${elementType} изменен`);
    }

    // Применить быструю тему
    applyQuickTheme(themeName) {
        const themes = {
            'default': {
                primaryBg: '',
                headerBg: '',
                messageBg: '',
                otherMsgBg: '',
                textColor: '',
                inputBg: '',
                borderColor: ''
            },
            'dark': {
                primaryBg: '#0f2027',
                headerBg: '#1a1a2e',
                messageBg: '#4facfe',
                otherMsgBg: 'rgba(255,255,255,0.1)',
                textColor: '#ffffff',
                inputBg: 'rgba(255,255,255,0.9)',
                borderColor: 'rgba(255,255,255,0.2)'
            },
            'light': {
                primaryBg: '#f5f7fa',
                headerBg: '#ffffff',
                messageBg: '#4facfe',
                otherMsgBg: '#ffffff',
                textColor: '#2d3748',
                inputBg: '#ffffff',
                borderColor: 'rgba(0,0,0,0.1)'
            },
            'blue': {
                primaryBg: '#1e3a8a',
                headerBg: '#1e40af',
                messageBg: '#60a5fa',
                otherMsgBg: 'rgba(255,255,255,0.15)',
                textColor: '#ffffff',
                inputBg: 'rgba(255,255,255,0.9)',
                borderColor: 'rgba(255,255,255,0.3)'
            },
            'green': {
                primaryBg: '#064e3b',
                headerBg: '#065f46',
                messageBg: '#10b981',
                otherMsgBg: 'rgba(255,255,255,0.1)',
                textColor: '#ffffff',
                inputBg: 'rgba(255,255,255,0.9)',
                borderColor: 'rgba(255,255,255,0.2)'
            },
            'purple': {
                primaryBg: '#4c1d95',
                headerBg: '#5b21b6',
                messageBg: '#8b5cf6',
                otherMsgBg: 'rgba(255,255,255,0.1)',
                textColor: '#ffffff',
                inputBg: 'rgba(255,255,255,0.9)',
                borderColor: 'rgba(255,255,255,0.2)'
            }
        };
        
        if (themes[themeName]) {
            this.saveTheme(themes[themeName]);
            this.showNotification(`🎨 Тема "${themeName}" применена`);
        }
    }

    // Сброс темы
    resetTheme() {
        this.saveTheme({
            primaryBg: '',
            headerBg: '',
            messageBg: '',
            otherMsgBg: '',
            textColor: '',
            inputBg: '',
            borderColor: ''
        });
    }

    // Инициализация тач-взаимодействий
    initTouchInteractions() {
        const preview = document.getElementById('themeDesignerModal');
        if (!preview) return;

        // Добавляем обработчики для перетаскивания элементов в превью
        const draggableElements = preview.querySelectorAll('.designer-message, .designer-header, .designer-input');
        draggableElements.forEach(el => {
            el.classList.add('designer-element');
            
            el.addEventListener('touchstart', (e) => {
                e.currentTarget.classList.add('dragging');
            }, { passive: true });
            
            el.addEventListener('touchend', (e) => {
                e.currentTarget.classList.remove('dragging');
            }, { passive: true });
        });
    }

    // Показать кастомное модальное окно
    showCustomModal(title, content) {
        const modalHTML = `
            <div class="modal" id="customDesignerModal" style="z-index: 3000;">
                <div class="modal-content" style="max-width: 90vw;">
                    <div style="padding: 15px; border-bottom: 1px solid var(--border-color);">
                        <h4 style="margin: 0; text-align: center;">${title}</h4>
                    </div>
                    <div>
                        ${content}
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const modal = document.getElementById('customDesignerModal');
        modal.classList.add('active');
    }

    // Закрыть кастомное модальное окно
    closeColorPicker() {
        const modal = document.getElementById('customDesignerModal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    }

    // Показать уведомление
    showNotification(message) {
        if (typeof showNotification === 'function') {
            showNotification(message);
        } else {
            // Простое уведомление для конструктора
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #4facfe;
                color: white;
                padding: 12px 20px;
                border-radius: 25px;
                z-index: 10000;
                animation: slideIn 0.3s ease;
                font-weight: 500;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                text-align: center;
                max-width: 80vw;
            `;
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 3000);
        }
    }

    // Открытие конструктора
    openDesigner() {
        const modal = document.getElementById('themeDesignerModal');
        if (modal) {
            modal.classList.add('active');
        }
    }
}

// Инициализация конструктора тем для мобильных
let themeDesigner;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        themeDesigner = new ThemeDesignerMobile();
        console.log('✅ Quantum Theme Designer Mobile v0.1 загружен!');
        console.log('📍 Доступен в меню: Бургер → Тема → Визуальный Конструктор');
    }, 1500);
});