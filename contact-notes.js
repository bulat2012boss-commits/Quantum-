// contact-notes.js v2.1 - Система приватных заметок с отображением в информации о чате

class SimpleContactNotes {
    constructor() {
        this.notes = {};
        this.contacts = {};
        this.init();
    }

    init() {
        this.loadData();
        this.injectStyles();
        this.setupEventListeners();
        console.log('Simple Contact Notes v2.1 initialized');
    }

    // Загрузка данных
    loadData() {
        const savedNotes = localStorage.getItem('simpleContactNotes');
        const savedContacts = localStorage.getItem('simpleContactNotesContacts');
        
        if (savedNotes) this.notes = JSON.parse(savedNotes);
        if (savedContacts) this.contacts = JSON.parse(savedContacts);
    }

    // Сохранение данных
    saveData() {
        localStorage.setItem('simpleContactNotes', JSON.stringify(this.notes));
        localStorage.setItem('simpleContactNotesContacts', JSON.stringify(this.contacts));
    }

    // Внедрение стилей
    injectStyles() {
        if (document.getElementById('contact-notes-styles')) return;
        
        const styles = `
        <style id="contact-notes-styles">
        /* Стили для кнопки заметки */
        #contactNoteMenuItem {
            display: flex !important;
            opacity: 1 !important;
            cursor: pointer !important;
        }
        
        #contactNoteMenuItem.disabled {
            opacity: 0.6 !important;
            cursor: not-allowed !important;
        }
        
        #contactNoteMenuItem i {
            margin-right: 8px;
        }
        
        /* Модальное окно заметки */
        .contact-notes-modal .modal-content {
            max-width: 450px;
        }
        
        .contact-note-textarea {
            width: 100%;
            min-height: 120px;
            padding: 12px;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            background: var(--input-bg);
            color: var(--input-color);
            font-size: 14px;
            font-family: inherit;
            resize: vertical;
            margin-bottom: 10px;
        }
        
        .contact-note-textarea:focus {
            outline: none;
            border-color: #4facfe;
            box-shadow: 0 0 0 2px rgba(79, 172, 254, 0.2);
        }
        
        .note-char-counter {
            text-align: right;
            font-size: 12px;
            opacity: 0.7;
            margin-bottom: 15px;
        }
        
        .note-char-counter.warning {
            color: #ffa726;
        }
        
        .note-char-counter.error {
            color: #ff6b6b;
        }
        
        .contact-notes-header {
            text-align: center;
            margin-bottom: 20px;
        }
        
        .contact-notes-header .user-avatar {
            width: 60px;
            height: 60px;
            margin: 0 auto 10px;
            border-radius: 50%;
            background: linear-gradient(135deg, #4facfe, #00f2fe);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
            color: white;
        }
        
        /* Стили для отображения заметки в информации о чате */
        .chat-info-note-section {
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid var(--border-color);
        }
        
        .chat-info-note-label {
            font-weight: 500;
            margin-bottom: 8px;
            color: var(--text-color);
            display: flex;
            align-items: center;
            gap: 6px;
        }
        
        .chat-info-note-label i {
            color: #ffa726;
        }
        
        .chat-info-note-content {
            background: rgba(255, 167, 38, 0.1);
            border: 1px solid rgba(255, 167, 38, 0.2);
            border-radius: 8px;
            padding: 12px;
            font-size: 13px;
            line-height: 1.4;
            color: var(--text-color);
            max-height: 150px;
            overflow-y: auto;
            word-break: break-word;
        }
        
        .chat-info-note-empty {
            text-align: center;
            padding: 20px;
            color: var(--text-color);
            opacity: 0.7;
            font-style: italic;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 8px;
            border: 1px dashed var(--border-color);
        }
        
        .chat-info-note-actions {
            display: flex;
            gap: 8px;
            margin-top: 10px;
        }
        
        .note-action-btn {
            flex: 1;
            padding: 6px 12px;
            border: none;
            border-radius: 6px;
            font-size: 12px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            transition: all 0.2s ease;
        }
        
        .note-action-btn.edit {
            background: rgba(79, 172, 254, 0.2);
            color: #4facfe;
        }
        
        .note-action-btn.edit:hover {
            background: rgba(79, 172, 254, 0.3);
            transform: translateY(-1px);
        }
        
        .note-action-btn.delete {
            background: rgba(255, 107, 107, 0.2);
            color: #ff6b6b;
        }
        
        .note-action-btn.delete:hover {
            background: rgba(255, 107, 107, 0.3);
            transform: translateY(-1px);
        }
        
        /* Индикатор наличия заметки */
        .has-note-indicator {
            display: inline-flex;
            align-items: center;
            margin-left: 8px;
            color: #ffa726;
            font-size: 12px;
        }
        
        .has-note-indicator i {
            animation: notePulse 2s infinite;
        }
        
        @keyframes notePulse {
            0%, 100% { opacity: 0.7; }
            50% { opacity: 1; }
        }
        </style>
        `;
        
        document.head.insertAdjacentHTML('beforeend', styles);
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        // Мониторинг открытия меню чата
        document.addEventListener('click', (e) => {
            if (e.target.closest('#chatMenuBtn')) {
                setTimeout(() => this.addNoteButtonToMenu(), 50);
            }
        });
        
        // Мониторинг открытия чатов
        const originalOpenChat = window.openChat;
        if (originalOpenChat) {
            window.openChat = (...args) => {
                originalOpenChat(...args);
                setTimeout(() => this.updateCurrentContact(), 100);
            };
        }
        
        // Модифицируем функцию showChatInfo для добавления заметки
        this.modifyChatInfoFunction();
    }

    // Модификация функции showChatInfo
    modifyChatInfoFunction() {
        const originalShowChatInfo = window.showChatInfo;
        if (originalShowChatInfo) {
            window.showChatInfo = () => {
                originalShowChatInfo();
                setTimeout(() => this.addNoteToChatInfo(), 100);
            };
        }
    }

    // Добавление заметки в информацию о чате
    addNoteToChatInfo() {
        const chatInfoModal = document.getElementById('chatInfoModal');
        if (!chatInfoModal || !chatInfoModal.classList.contains('active')) return;
        
        // Проверяем, уже ли добавили раздел заметки
        if (document.getElementById('chatInfoNoteSection')) {
            this.updateNoteInChatInfo();
            return;
        }
        
        const profileInfo = document.querySelector('.profile-info');
        if (!profileInfo) return;
        
        // Создаем раздел для заметки
        const noteSection = document.createElement('div');
        noteSection.className = 'chat-info-note-section';
        noteSection.id = 'chatInfoNoteSection';
        
        const hasNote = this.hasNote(currentChatWith);
        
        noteSection.innerHTML = `
            <div class="chat-info-note-label">
                <i class="fas fa-sticky-note"></i>
                <span>Заметка:</span>
                ${hasNote ? '<span class="has-note-indicator"><i class="fas fa-circle"></i> Есть заметка</span>' : ''}
            </div>
            ${hasNote ? 
                `<div class="chat-info-note-content" id="chatInfoNoteContent">${this.getNoteForDisplay(currentChatWith)}</div>
                 <div class="chat-info-note-actions">
                    <button class="note-action-btn edit" id="editNoteFromChatInfo">
                        <i class="fas fa-edit"></i> Редактировать
                    </button>
                    <button class="note-action-btn delete" id="deleteNoteFromChatInfo">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                 </div>` :
                `<div class="chat-info-note-empty">
                    <i class="far fa-sticky-note"></i>
                    <div>Нет заметки к этому контакту</div>
                    <button class="note-action-btn edit" id="addNoteFromChatInfo" style="margin-top: 10px;">
                        <i class="fas fa-plus"></i> Добавить заметку
                    </button>
                 </div>`
            }
        `;
        
        // Добавляем после информации о профиле
        profileInfo.parentNode.insertBefore(noteSection, profileInfo.nextSibling);
        
        // Добавляем обработчики кнопок
        this.setupChatInfoNoteButtons();
    }

    // Обновление заметки в информации о чате
    updateNoteInChatInfo() {
        const noteSection = document.getElementById('chatInfoNoteSection');
        if (!noteSection) return;
        
        const hasNote = this.hasNote(currentChatWith);
        
        noteSection.innerHTML = `
            <div class="chat-info-note-label">
                <i class="fas fa-sticky-note"></i>
                <span>Заметка:</span>
                ${hasNote ? '<span class="has-note-indicator"><i class="fas fa-circle"></i> Есть заметка</span>' : ''}
            </div>
            ${hasNote ? 
                `<div class="chat-info-note-content" id="chatInfoNoteContent">${this.getNoteForDisplay(currentChatWith)}</div>
                 <div class="chat-info-note-actions">
                    <button class="note-action-btn edit" id="editNoteFromChatInfo">
                        <i class="fas fa-edit"></i> Редактировать
                    </button>
                    <button class="note-action-btn delete" id="deleteNoteFromChatInfo">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                 </div>` :
                `<div class="chat-info-note-empty">
                    <i class="far fa-sticky-note"></i>
                    <div>Нет заметки к этому контакту</div>
                    <button class="note-action-btn edit" id="addNoteFromChatInfo" style="margin-top: 10px;">
                        <i class="fas fa-plus"></i> Добавить заметку
                    </button>
                 </div>`
            }
        `;
        
        // Добавляем обработчики кнопок
        this.setupChatInfoNoteButtons();
    }

    // Настройка кнопок в информации о чате
    setupChatInfoNoteButtons() {
        // Кнопка редактирования
        const editBtn = document.getElementById('editNoteFromChatInfo');
        if (editBtn) {
            editBtn.addEventListener('click', () => {
                document.getElementById('chatInfoModal').classList.remove('active');
                setTimeout(() => this.showNoteModal(), 300);
            });
        }
        
        // Кнопка добавления
        const addBtn = document.getElementById('addNoteFromChatInfo');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                document.getElementById('chatInfoModal').classList.remove('active');
                setTimeout(() => {
                    if (!this.isContact(currentChatWith)) {
                        this.addToContacts(currentChatWith, currentChatWithName);
                    }
                    this.showNoteModal();
                }, 300);
            });
        }
        
        // Кнопка удаления
        const deleteBtn = document.getElementById('deleteNoteFromChatInfo');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                if (confirm("Удалить заметку к этому контакту?")) {
                    this.deleteNote(currentChatWith);
                    this.updateNoteInChatInfo();
                    this.updateButtonState();
                    showNotification("✅ Заметка удалена");
                }
            });
        }
    }

    // Получение заметки для отображения (с форматированием)
    getNoteForDisplay(userId) {
        const note = this.getNote(userId);
        if (!note) return '';
        
        // Заменяем переносы строк на <br>
        return note.replace(/\n/g, '<br>');
    }

    // Добавление кнопки заметки в меню
    addNoteButtonToMenu() {
        const chatMenu = document.getElementById('chatMenuContent');
        if (!chatMenu || !currentChatWith) return;
        
        // Удаляем старую кнопку если есть
        const oldBtn = document.getElementById('contactNoteMenuItem');
        if (oldBtn) oldBtn.remove();
        
        // Создаем новую кнопку
        const noteBtn = document.createElement('div');
        noteBtn.className = 'chat-menu-item';
        noteBtn.id = 'contactNoteMenuItem';
        
        const hasNote = this.hasNote(currentChatWith);
        const isContact = this.isContact(currentChatWith);
        
        noteBtn.innerHTML = `
            <i class="${hasNote ? 'fas fa-sticky-note' : 'far fa-sticky-note'}"></i>
            ${hasNote ? 'Редактировать заметку' : 'Добавить заметку'}
            ${hasNote ? '<span style="margin-left: auto; font-size: 10px; color: #ffa726;"><i class="fas fa-circle"></i></span>' : ''}
        `;
        
        // Добавляем в меню
        const clearChatBtn = document.getElementById('clearChatBtn');
        if (clearChatBtn) {
            chatMenu.insertBefore(noteBtn, clearChatBtn);
        } else {
            chatMenu.appendChild(noteBtn);
        }
        
        // Обработчик клика
        noteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleNoteClick();
        });
        
        // Обновляем состояние
        this.updateButtonState();
    }

    // Обработчик клика по кнопке заметки
    handleNoteClick() {
        if (!currentChatWith || !currentChatWithName) {
            showNotification("Сначала откройте чат с пользователем");
            return;
        }
        
        // Если пользователь не в контактах, спрашиваем
        if (!this.isContact(currentChatWith)) {
            if (confirm("Хотите добавить этого пользователя в контакты для заметок?")) {
                this.addToContacts(currentChatWith, currentChatWithName);
            } else {
                return;
            }
        }
        
        // Показываем окно заметки
        this.showNoteModal();
    }

    // Добавление в контакты
    addToContacts(userId, userName) {
        this.contacts[userId] = {
            id: userId,
            name: userName,
            originalName: userName,
            addedAt: Date.now()
        };
        
        // Создаем пустую заметку
        if (!this.notes[userId]) {
            this.notes[userId] = {
                id: userId,
                text: '',
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
        }
        
        this.saveData();
        showNotification("✅ Пользователь добавлен в контакты");
        this.updateButtonState();
    }

    // Показ модального окна заметки
    showNoteModal() {
        if (!currentChatWith) return;
        
        const contact = this.contacts[currentChatWith];
        if (!contact) return;
        
        const note = this.notes[currentChatWith] || { text: '' };
        
        // Создаем модальное окно
        const modal = document.createElement('div');
        modal.className = 'modal contact-notes-modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="contact-notes-header">
                    <div class="user-avatar">
                        ${contact.name.charAt(0).toUpperCase()}
                    </div>
                    <h3 style="margin-bottom: 5px;">${contact.name}</h3>
                    <p style="font-size: 14px; opacity: 0.7;">Исходное имя: ${contact.originalName}</p>
                </div>
                
                <div>
                    <textarea id="contactNoteInput" class="contact-note-textarea" 
                        placeholder="Ваша приватная заметка к этому контакту...">${note.text}</textarea>
                    <div class="note-char-counter" id="noteCharCounter">0/1000</div>
                </div>
                
                <div class="modal-buttons">
                    <button class="modal-btn primary" id="saveNoteBtn">
                        <i class="fas fa-save"></i> Сохранить
                    </button>
                    <button class="modal-btn secondary" id="cancelNoteBtn">
                        <i class="fas fa-times"></i> Отмена
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Настройка счетчика символов
        this.setupCharCounter();
        
        // Обработчики кнопок
        document.getElementById('saveNoteBtn').addEventListener('click', () => this.saveNote());
        document.getElementById('cancelNoteBtn').addEventListener('click', () => {
            modal.remove();
            // Обновляем информацию о чате если она открыта
            this.updateNoteInChatInfo();
        });
        
        // Закрытие по клику вне окна
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
                this.updateNoteInChatInfo();
            }
        });
        
        // Фокус на текстовом поле
        setTimeout(() => {
            const textarea = document.getElementById('contactNoteInput');
            if (textarea) {
                textarea.focus();
                textarea.selectionStart = textarea.value.length;
            }
        }, 100);
        
        // Сохранение по Ctrl+Enter
        document.getElementById('contactNoteInput').addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.saveNote();
            }
        });
    }

    // Настройка счетчика символов
    setupCharCounter() {
        const textarea = document.getElementById('contactNoteInput');
        const counter = document.getElementById('noteCharCounter');
        
        if (!textarea || !counter) return;
        
        const updateCounter = () => {
            const length = textarea.value.length;
            counter.textContent = `${length}/1000`;
            counter.className = 'note-char-counter';
            
            if (length > 1000) {
                counter.classList.add('error');
            } else if (length > 800) {
                counter.classList.add('warning');
            }
        };
        
        textarea.addEventListener('input', updateCounter);
        updateCounter(); // Инициализация
    }

    // Сохранение заметки
    saveNote() {
        if (!currentChatWith) return;
        
        const textarea = document.getElementById('contactNoteInput');
        if (!textarea) return;
        
        const text = textarea.value.trim();
        
        if (text.length > 1000) {
            showNotification("Заметка не может превышать 1000 символов");
            return;
        }
        
        this.notes[currentChatWith] = {
            id: currentChatWith,
            text: text,
            createdAt: this.notes[currentChatWith]?.createdAt || Date.now(),
            updatedAt: Date.now()
        };
        
        this.saveData();
        showNotification("✅ Заметка сохранена");
        
        // Закрываем модальное окно
        const modal = document.querySelector('.contact-notes-modal');
        if (modal) modal.remove();
        
        // Обновляем кнопку в меню
        this.updateButtonState();
        
        // Обновляем заметку в информации о чате
        this.updateNoteInChatInfo();
    }

    // Удаление заметки
    deleteNote(userId) {
        if (this.notes[userId]) {
            delete this.notes[userId];
            this.saveData();
            return true;
        }
        return false;
    }

    // Обновление состояния кнопки
    updateButtonState() {
        const noteBtn = document.getElementById('contactNoteMenuItem');
        if (!noteBtn || !currentChatWith) return;
        
        const hasNote = this.hasNote(currentChatWith);
        const isContact = this.isContact(currentChatWith);
        
        if (hasNote) {
            noteBtn.innerHTML = `<i class="fas fa-sticky-note" style="color: #ffa726;"></i> Редактировать заметку`;
            noteBtn.classList.remove('disabled');
        } else if (isContact) {
            noteBtn.innerHTML = `<i class="far fa-sticky-note"></i> Добавить заметку`;
            noteBtn.classList.remove('disabled');
        } else {
            noteBtn.innerHTML = `<i class="far fa-sticky-note"></i> Добавить в контакты с заметкой`;
            noteBtn.classList.remove('disabled');
        }
    }

    // Обновление текущего контакта
    updateCurrentContact() {
        if (!currentChatWith || !currentChatWithName) return;
        
        // Если у нас уже есть контакт с этим ID, но имя изменилось, обновляем его
        if (this.contacts[currentChatWith] && 
            this.contacts[currentChatWith].originalName !== currentChatWithName) {
            this.contacts[currentChatWith].originalName = currentChatWithName;
            this.saveData();
        }
    }

    // Проверка, есть ли заметка
    hasNote(userId) {
        return this.notes[userId] && this.notes[userId].text.trim() !== '';
    }

    // Проверка, является ли контактом
    isContact(userId) {
        return !!this.contacts[userId];
    }

    // Получение заметки
    getNote(userId) {
        return this.notes[userId] ? this.notes[userId].text : '';
    }

    // Получение имени контакта
    getContactName(userId) {
        return this.contacts[userId] ? this.contacts[userId].name : null;
    }

    // Экспорт всех заметок
    exportNotes() {
        const exportData = {
            version: '2.1',
            exportedAt: new Date().toISOString(),
            contacts: this.contacts,
            notes: this.notes
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `quantum_notes_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification("✅ Заметки экспортированы");
    }
}

// Инициализация системы
let contactNotes;

// Ждем загрузки страницы
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        contactNotes = new SimpleContactNotes();
        console.log('✅ Simple Contact Notes v2.1 loaded');
        
        // Также модифицируем существующую функцию showChatInfo если она еще не модифицирована
        setTimeout(() => {
            contactNotes.modifyChatInfoFunction();
        }, 1000);
    });
} else {
    contactNotes = new SimpleContactNotes();
    console.log('✅ Simple Contact Notes v2.1 loaded (DOM already ready)');
}

// Глобальные функции для отладки
window.debugNotes = function() {
    if (!contactNotes) {
        console.error('Contact Notes not initialized');
        return;
    }
    
    console.log('=== Contact Notes Debug ===');
    console.log('Current chat:', currentChatWith, currentChatWithName);
    console.log('Is contact:', contactNotes.isContact(currentChatWith));
    console.log('Has note:', contactNotes.hasNote(currentChatWith));
    console.log('Note text:', contactNotes.getNote(currentChatWith));
    console.log('Contacts count:', Object.keys(contactNotes.contacts).length);
    console.log('Notes count:', Object.keys(contactNotes.notes).length);
};

window.addTestNote = function() {
    if (!currentChatWith) {
        console.error('No active chat');
        return;
    }
    
    contactNotes.addToContacts(currentChatWith, currentChatWithName);
    contactNotes.showNoteModal();
};

// Добавляем пункт экспорта в главное меню
setTimeout(() => {
    const burgerMenu = document.getElementById('burgerMenuContent');
    if (burgerMenu && !document.getElementById('exportNotesItem')) {
        const exportItem = document.createElement('div');
        exportItem.className = 'burger-menu-item';
        exportItem.id = 'exportNotesItem';
        exportItem.innerHTML = '<i class="fas fa-file-export"></i> Экспорт заметок';
        exportItem.style.display = 'flex';
        
        // Вставляем перед "О программе"
        const aboutBtn = document.getElementById('aboutBtn');
        if (aboutBtn) {
            burgerMenu.insertBefore(exportItem, aboutBtn);
        } else {
            burgerMenu.appendChild(exportItem);
        }
        
        exportItem.addEventListener('click', () => {
            if (contactNotes) {
                contactNotes.exportNotes();
            }
        });
    }
}, 2000);

// Также добавляем обработчик для открытия информации о чате
document.addEventListener('click', function(e) {
    if (e.target.closest('#chatInfoBtn')) {
        // Даем время на открытие модального окна
        setTimeout(() => {
            if (contactNotes) {
                contactNotes.addNoteToChatInfo();
            }
        }, 300);
    }
});