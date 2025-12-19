// custom-css.js
// Простая система кастомного CSS для Quantum Messenger

class QuantumCustomCSS {
    constructor() {
        this.customCSS = '';
        this.isEnabled = false;
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.applyCustomCSS();
        this.injectCSSEditor();
        console.log('Quantum Custom CSS system initialized');
    }

    // Загрузка из localStorage
    loadFromStorage() {
        try {
            const saved = localStorage.getItem('quantum_custom_css');
            if (saved) {
                const data = JSON.parse(saved);
                this.customCSS = data.css || '';
                this.isEnabled = data.enabled || false;
            }
        } catch (error) {
            console.error('Error loading custom CSS:', error);
        }
    }

    // Сохранение в localStorage
    saveToStorage() {
        const data = {
            css: this.customCSS,
            enabled: this.isEnabled
        };
        localStorage.setItem('quantum_custom_css', JSON.stringify(data));
    }

    // Применение кастомного CSS
    applyCustomCSS() {
        if (!this.isEnabled || !this.customCSS) return;

        let style = document.getElementById('quantum-custom-css');
        if (!style) {
            style = document.createElement('style');
            style.id = 'quantum-custom-css';
            document.head.appendChild(style);
        }
        style.textContent = this.customCSS;
    }

    // Удаление кастомного CSS
    removeCustomCSS() {
        const style = document.getElementById('quantum-custom-css');
        if (style) {
            style.remove();
        }
        this.isEnabled = false;
        this.saveToStorage();
    }

    // Инжект редактора в модальное окно темы
    injectCSSEditor() {
        // Ждем пока загрузится DOM
        setTimeout(() => {
            this.modifyThemeModal();
        }, 1000);
    }

    // Модификация модального окна темы
    modifyThemeModal() {
        const themeModal = document.getElementById('themeModal');
        if (!themeModal) return;

        // Добавляем обработчик для открытия модального окна
        const originalThemeBtn = document.getElementById('themeBtn');
        if (originalThemeBtn) {
            const originalClick = originalThemeBtn.onclick;
            originalThemeBtn.onclick = (e) => {
                if (originalClick) originalClick.call(originalThemeBtn, e);
                setTimeout(() => {
                    this.injectEditorIntoModal();
                }, 100);
            };
        }

        // Также перехватываем открытие через существующие обработчики
        this.overrideThemeModal();
    }

    // Переопределение модального окна темы
    overrideThemeModal() {
        const showThemeModal = window.showThemeModal;
        if (showThemeModal) {
            window.showThemeModal = () => {
                showThemeModal();
                setTimeout(() => {
                    this.injectEditorIntoModal();
                }, 100);
            };
        }
    }

    // Инжект редактора в модальное окно
    injectEditorIntoModal() {
        const themeModal = document.getElementById('themeModal');
        if (!themeModal) return;

        // Проверяем, не добавлен ли уже редактор
        if (document.getElementById('cssEditorSection')) return;

        const modalContent = themeModal.querySelector('.modal-content');
        if (!modalContent) return;

        // Создаем секцию для редактора CSS
        const editorSection = document.createElement('div');
        editorSection.id = 'cssEditorSection';
        editorSection.style.cssText = `
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid var(--border-color);
        `;

        editorSection.innerHTML = `
            <h4 style="margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-code"></i> Кастомный CSS
            </h4>
            
            <div style="margin-bottom: 15px;">
                <textarea id="cssEditor" placeholder="Введите ваш CSS код здесь..." 
                         style="width: 100%; height: 150px; padding: 12px; border-radius: 8px; 
                                border: 1px solid var(--border-color); background: var(--input-bg); 
                                color: var(--input-color); font-family: 'Courier New', monospace; 
                                font-size: 13px; resize: vertical;">${this.customCSS}</textarea>
            </div>

            <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                <label class="switch">
                    <input type="checkbox" id="cssToggle" ${this.isEnabled ? 'checked' : ''}>
                    <span class="slider"></span>
                </label>
                <span>Включить кастомный CSS</span>
                
                <div style="flex: 1;"></div>
                
                <button class="modal-btn secondary" id="resetCSS">
                    <i class="fas fa-undo"></i> Сбросить
                </button>
                <button class="modal-btn primary" id="applyCSS">
                    <i class="fas fa-check"></i> Применить
                </button>
            </div>

            <div style="margin-top: 10px; font-size: 12px; opacity: 0.7;">
                <i class="fas fa-info-circle"></i> CSS применяется сразу после сохранения
            </div>

            <div id="cssPreview" style="margin-top: 15px; display: none;">
                <div style="background: var(--other-msg-bg); padding: 10px; border-radius: 8px; font-size: 12px;">
                    <strong>Пример элементов для стилизации:</strong>
                    <div style="margin-top: 5px;">
                        .header - шапка мессенджера<br>
                        .message - сообщения<br>
                        .my-message - ваши сообщения<br>
                        .other-message - сообщения других<br>
                        .input-area - область ввода<br>
                        .chat-item - элементы списка чатов
                    </div>
                </div>
            </div>
        `;

        modalContent.appendChild(editorSection);

        // Показываем подсказку при фокусе на текстовом поле
        const textarea = editorSection.querySelector('#cssEditor');
        textarea.addEventListener('focus', () => {
            editorSection.querySelector('#cssPreview').style.display = 'block';
        });

        textarea.addEventListener('blur', () => {
            setTimeout(() => {
                editorSection.querySelector('#cssPreview').style.display = 'none';
            }, 200);
        });

        // Обработчики событий
        this.setupEditorEvents(editorSection);
    }

    // Настройка обработчиков событий редактора
    setupEditorEvents(editorSection) {
        // Переключатель
        const toggle = editorSection.querySelector('#cssToggle');
        toggle.addEventListener('change', (e) => {
            this.isEnabled = e.target.checked;
            this.saveToStorage();
            
            if (this.isEnabled && this.customCSS) {
                this.applyCustomCSS();
                this.showNotification('Кастомный CSS включен', 'success');
            } else {
                this.removeCustomCSS();
                this.showNotification('Кастомный CSS выключен', 'info');
            }
        });

        // Кнопка применения
        const applyBtn = editorSection.querySelector('#applyCSS');
        applyBtn.addEventListener('click', () => {
            const css = editorSection.querySelector('#cssEditor').value;
            this.customCSS = css;
            this.isEnabled = true;
            this.saveToStorage();
            this.applyCustomCSS();
            this.showNotification('CSS применен успешно', 'success');
            
            // Обновляем переключатель
            editorSection.querySelector('#cssToggle').checked = true;
        });

        // Кнопка сброса
        const resetBtn = editorSection.querySelector('#resetCSS');
        resetBtn.addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите сбросить кастомный CSS?')) {
                editorSection.querySelector('#cssEditor').value = '';
                this.customCSS = '';
                this.isEnabled = false;
                this.saveToStorage();
                this.removeCustomCSS();
                this.showNotification('CSS сброшен', 'info');
                
                // Обновляем переключатель
                editorSection.querySelector('#cssToggle').checked = false;
            }
        });

        // Сохранение при нажатии Ctrl+Enter в текстовом поле
        const textarea = editorSection.querySelector('#cssEditor');
        textarea.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                applyBtn.click();
            }
        });
    }

    // Показать уведомление
    showNotification(message, type = 'info') {
        // Используем существующую систему уведомлений
        if (window.showNotification) {
            window.showNotification(message);
        } else {
            // Простая реализация уведомления
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'error' ? '#ff4757' : type === 'success' ? '#2ed573' : '#3742fa'};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                z-index: 10000;
                max-width: 300px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideIn 0.3s ease;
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
}

// CSS для улучшения внешнего вида редактора
const editorCSS = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    #cssEditor {
        transition: all 0.3s ease;
    }

    #cssEditor:focus {
        border-color: #4facfe !important;
        box-shadow: 0 0 0 2px rgba(79, 172, 254, 0.2) !important;
    }

    .css-editor-buttons {
        display: flex;
        gap: 10px;
        margin-top: 10px;
    }

    @media (max-width: 768px) {
        #cssEditor {
            height: 120px !important;
            font-size: 14px !important;
        }
        
        .css-editor-buttons {
            flex-direction: column;
        }
        
        .css-editor-buttons button {
            width: 100%;
        }
    }

    @media (max-width: 480px) {
        #cssEditor {
            height: 100px !important;
        }
    }
`;

// Добавляем CSS в документ
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = editorCSS;
    document.head.appendChild(style);
});

// Инициализация системы
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.quantumCSS = new QuantumCustomCSS();
    }, 500);
});

// Примеры готовых CSS тем для быстрого использования
const exampleThemes = {
    'Темная тема улучшенная': `
        /* Улучшенная темная тема */
        :root {
            --primary-bg: linear-gradient(135deg, #0a0a0a, #1a1a1a, #2a2a2a);
            --message-bg: linear-gradient(to right, #667eea, #764ba2);
            --text-color: #e8e8e8;
            --input-bg: rgba(255, 255, 255, 0.08);
            --input-color: #ffffff;
            --other-msg-bg: rgba(102, 126, 234, 0.15);
            --header-bg: rgba(10, 10, 10, 0.95);
            --border-color: rgba(255, 255, 255, 0.1);
        }
        
        .message {
            border-radius: 18px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        
        .my-message {
            border-bottom-right-radius: 6px;
        }
        
        .other-message {
            border-bottom-left-radius: 6px;
        }
        
        .chat-item:hover {
            background: rgba(102, 126, 234, 0.1);
            transform: translateX(5px);
            transition: all 0.3s ease;
        }
    `,

    'Светлая тема улучшенная': `
        /* Улучшенная светлая тема */
        :root {
            --primary-bg: linear-gradient(135deg, #ffffff, #f8f9fa, #e9ecef);
            --message-bg: linear-gradient(to right, #4facfe, #00f2fe);
            --text-color: #2d3748;
            --input-bg: #ffffff;
            --input-color: #2d3748;
            --other-msg-bg: #ffffff;
            --header-bg: #ffffff;
            --border-color: rgba(0, 0, 0, 0.1);
        }
        
        .message {
            border: 1px solid var(--border-color);
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .header {
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .chat-item {
            border: 1px solid transparent;
        }
        
        .chat-item:hover {
            border-color: #4facfe;
            background: rgba(79, 172, 254, 0.05);
        }
    `,

    'Компактный режим': `
        /* Компактный режим для большего количества контента */
        .header {
            padding: 8px 12px !important;
            font-size: 16px !important;
        }
        
        .chat-item {
            padding: 8px 10px !important;
            margin-bottom: 5px !important;
        }
        
        .chat-item-avatar {
            width: 32px !important;
            height: 32px !important;
            font-size: 14px !important;
        }
        
        .message {
            padding: 8px 10px !important;
            font-size: 13px !important;
            max-width: 90% !important;
        }
        
        .input-area {
            padding: 8px 10px !important;
        }
        
        .input-area input {
            padding: 10px !important;
        }
        
        .user-avatar {
            width: 32px !important;
            height: 32px !important;
            font-size: 14px !important;
        }
    `
};

// Функция для быстрой вставки примера темы
window.insertExampleTheme = function(themeName) {
    const themeCSS = exampleThemes[themeName];
    if (themeCSS) {
        const editor = document.getElementById('cssEditor');
        if (editor) {
            editor.value = themeCSS;
            // Автоматически применяем
            setTimeout(() => {
                const applyBtn = document.getElementById('applyCSS');
                if (applyBtn) applyBtn.click();
            }, 100);
        }
    }
};