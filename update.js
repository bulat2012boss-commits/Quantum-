// Quantum Messenger - Version 2.0.1 Update System

// Добавляем стили для окна обновления
const updateStyles = document.createElement('style');
updateStyles.textContent = `
    .update-modal .modal-content {
        max-width: 500px;
        position: relative;
    }
    
    .close-update-btn {
        position: absolute;
        top: 15px;
        right: 15px;
        background: none;
        border: none;
        color: var(--text-color);
        font-size: 18px;
        cursor: pointer;
        opacity: 0.7;
        transition: opacity 0.2s;
        z-index: 10;
    }
    
    .close-update-btn:hover {
        opacity: 1;
    }
    
    .new-features-list {
        margin: 20px 0;
        max-height: 400px;
        overflow-y: auto;
        padding-right: 5px;
    }
    
    .new-features-list::-webkit-scrollbar {
        width: 4px;
    }
    
    .new-features-list::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 2px;
    }
    
    .new-features-list::-webkit-scrollbar-thumb {
        background: #4facfe;
        border-radius: 2px;
    }
    
    .new-feature-item {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 10px;
        margin-bottom: 8px;
        border-left: 4px solid #4facfe;
        transition: all 0.2s ease;
    }
    
    .new-feature-item:hover {
        background: rgba(255, 255, 255, 0.08);
        transform: translateX(3px);
    }
    
    .feature-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(to right, #4facfe, #00f2fe);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 18px;
        flex-shrink: 0;
    }
    
    .feature-info h4 {
        margin: 0;
        color: #4facfe;
        font-size: 15px;
    }
    
    .version-badge {
        display: inline-block;
        background: linear-gradient(to right, #4facfe, #00f2fe);
        color: white;
        padding: 3px 10px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: bold;
        margin-left: 10px;
    }
    
    @media (max-width: 480px) {
        .new-feature-item {
            flex-direction: column;
            text-align: center;
            gap: 10px;
            padding: 10px;
        }
        
        .feature-icon {
            width: 35px;
            height: 35px;
            font-size: 16px;
        }
        
        .feature-info h4 {
            font-size: 14px;
        }
        
        .version-badge {
            margin-left: 5px;
            padding: 2px 8px;
            font-size: 11px;
        }
    }
`;
document.head.appendChild(updateStyles);

// Основная функция
function initVersionUpdate() {
    const updateAccepted = localStorage.getItem('quantum_update_2.0.1_accepted');
    
    if (updateAccepted !== 'true') {
        setTimeout(showUpdateModal, 1500);
    }
}

// Показ модального окна
function showUpdateModal() {
    if (document.getElementById('updateModal')) {
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal update-modal active';
    modal.id = 'updateModal';
    
    modal.innerHTML = `
        <div class="modal-content update-modal-content">
            <button class="close-update-btn" id="closeUpdateBtn">
                <i class="fas fa-times"></i>
            </button>
            
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 48px; color: #4facfe; margin-bottom: 10px;">
                    <i class="fas fa-rocket"></i>
                </div>
                <h2 style="margin-bottom: 10px; color: #4facfe;">Что нового в версии 2.0.1</h2>
                <div class="version-badge">v2.0.1</div>
            </div>
            
            <div class="new-features-list">
                <div class="new-feature-item">
                    <div class="feature-icon">
                        <i class="fas fa-quote-right"></i>
                    </div>
                    <div class="feature-info">
                        <h4>Цитаты дня</h4>
                    </div>
                </div>
                
                <div class="new-feature-item">
                    <div class="feature-icon">
                        <i class="fas fa-comments"></i>
                    </div>
                    <div class="feature-info">
                        <h4>Дебаты</h4>
                    </div>
                </div>
                
                <div class="new-feature-item">
                    <div class="feature-icon">
                        <i class="fas fa-calendar-alt"></i>
                    </div>
                    <div class="feature-info">
                        <h4>Календарь активности в профиле</h4>
                    </div>
                </div>
                
                <div class="new-feature-item">
                    <div class="feature-icon">
                        <i class="fas fa-tags"></i>
                    </div>
                    <div class="feature-info">
                        <h4>Теги</h4>
                    </div>
                </div>
                
                <div class="new-feature-item">
                    <div class="feature-icon">
                        <i class="fas fa-file-alt"></i>
                    </div>
                    <div class="feature-info">
                        <h4>Суммаризация чатов</h4>
                    </div>
                </div>
                
                <div class="new-feature-item">
                    <div class="feature-icon">
                        <i class="fas fa-user-secret"></i>
                    </div>
                    <div class="feature-info">
                        <h4>Секретные чаты</h4>
                    </div>
                </div>
            </div>
            
            <div class="modal-buttons" style="margin-top: 20px;">
                <button class="modal-btn primary" id="acceptUpdateBtn" style="padding: 12px 30px;">
                    <i class="fas fa-check"></i> Хорошо
                </button>
            </div>
            
            <div style="text-align: center; margin-top: 15px; font-size: 12px; opacity: 0.6;">
                Нажмите "Хорошо", чтобы окно больше не появлялось
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Анимация появления
    setTimeout(() => {
        modal.style.opacity = "1";
    }, 10);
    
    // Обработчики событий
    document.getElementById('acceptUpdateBtn').addEventListener('click', function() {
        // Сохраняем, что пользователь принял обновление
        localStorage.setItem('quantum_update_2.0.1_accepted', 'true');
        
        // Анимация закрытия
        modal.style.opacity = "0";
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    });
    
    document.getElementById('closeUpdateBtn').addEventListener('click', function() {
        // При закрытии крестиком НЕ сохраняем флаг принятия
        // Окно будет появляться при следующем заходе
        
        // Анимация закрытия
        modal.style.opacity = "0";
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    });
    
    // Закрытие по клику на фон
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.opacity = "0";
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        }
    });
}

// Запускаем при загрузке страницы
document.addEventListener('DOMContentLoaded', initVersionUpdate);

// Экспортируем функцию для ручного вызова (если нужно)
window.showQuantumUpdate = function() {
    localStorage.removeItem('quantum_update_2.0.1_accepted');
    showUpdateModal();
};