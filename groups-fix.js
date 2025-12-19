// groups-fix.js - Исправление работы групп

document.addEventListener('DOMContentLoaded', function() {
    // Ждем полной загрузки страницы
    setTimeout(function() {
        initGroupsFix();
    }, 1500);
});

function initGroupsFix() {
    console.log('Инициализация исправлений для групп...');
    
    // 1. Исправляем кнопку в бургер-меню
    fixBurgerMenuButton();
    
    // 2. Исправляем кнопки во вкладке групп
    fixGroupsTabButtons();
}

function fixBurgerMenuButton() {
    // Удаляем старую кнопку если есть
    const oldBtn = document.getElementById('createGroupBtnMenu');
    if (oldBtn) {
        oldBtn.remove();
    }
    
    // Создаем новую кнопку
    const createGroupItem = document.createElement('div');
    createGroupItem.className = 'burger-menu-item';
    createGroupItem.id = 'createGroupBtnMenu';
    createGroupItem.innerHTML = '<i class="fas fa-users"></i> Создать группу';
    createGroupItem.style.cursor = 'pointer';
    
    // Ищем бургер-меню
    const burgerMenu = document.querySelector('.burger-menu-content');
    if (burgerMenu) {
        // Вставляем перед кнопкой выхода
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn && logoutBtn.parentNode) {
            logoutBtn.parentNode.insertBefore(createGroupItem, logoutBtn);
        } else {
            burgerMenu.appendChild(createGroupItem);
        }
        
        console.log('Кнопка создания группы добавлена в меню');
    }
}

function fixGroupsTabButtons() {
    // Ждем пока вкладка групп будет создана
    setTimeout(function() {
        // Исправляем кнопку создания группы во вкладке
        const createBtn = document.getElementById('createGroupBtn');
        if (createBtn) {
            // Удаляем старые обработчики
            createBtn.replaceWith(createBtn.cloneNode(true));
            
            // Добавляем новый обработчик
            document.getElementById('createGroupBtn').addEventListener('click', function(e) {
                e.stopPropagation();
                console.log('Кнопка создания группы во вкладке нажата');
                if (typeof showCreateGroupModal === 'function') {
                    showCreateGroupModal();
                }
            });
            console.log('Обработчик для кнопки создания группы во вкладке добавлен');
        }
        
        // Исправляем кнопку поиска групп
        const searchBtn = document.getElementById('searchGroupBtn');
        const searchInput = document.getElementById('searchGroupInput');
        
        if (searchBtn) {
            // Удаляем старые обработчики
            searchBtn.replaceWith(searchBtn.cloneNode(true));
            
            document.getElementById('searchGroupBtn').addEventListener('click', function(e) {
                e.stopPropagation();
                console.log('Кнопка поиска групп нажата');
                if (typeof searchGroups === 'function') {
                    searchGroups();
                }
            });
            console.log('Обработчик для кнопки поиска групп добавлен');
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    console.log('Поиск групп по Enter');
                    if (typeof searchGroups === 'function') {
                        searchGroups();
                    }
                }
            });
            console.log('Обработчик Enter для поиска групп добавлен');
        }
    }, 500);
}

// Перехватываем создание модального окна и исправляем обработчики
let modalFixApplied = false;

// Сохраняем оригинальную функцию
const originalShowCreateGroupModal = window.showCreateGroupModal;

if (originalShowCreateGroupModal) {
    window.showCreateGroupModal = function() {
        console.log('Перехвачен вызов showCreateGroupModal');
        
        // Вызываем оригинальную функцию
        originalShowCreateGroupModal();
        
        // Ждем пока модальное окно создастся и исправляем обработчики
        setTimeout(fixModalHandlers, 100);
    };
}

function fixModalHandlers() {
    if (modalFixApplied) return;
    
    const cancelBtn = document.getElementById('cancelCreateGroupBtn');
    const confirmBtn = document.getElementById('confirmCreateGroupBtn');
    const modal = document.getElementById('createGroupModal');
    
    if (cancelBtn && !cancelBtn.hasAttribute('data-fixed')) {
        console.log('Исправляем кнопку отмены');
        
        // Удаляем старые обработчики
        cancelBtn.replaceWith(cancelBtn.cloneNode(true));
        
        // Добавляем новый обработчик
        const newCancelBtn = document.getElementById('cancelCreateGroupBtn');
        newCancelBtn.setAttribute('data-fixed', 'true');
        
        newCancelBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            e.preventDefault();
            console.log('Кнопка отмены нажата');
            const modal = document.getElementById('createGroupModal');
            if (modal) {
                modal.remove();
            }
        });
    }
    
    if (confirmBtn && !confirmBtn.hasAttribute('data-fixed')) {
        console.log('Исправляем кнопку создания');
        
        // Удаляем старые обработчики
        confirmBtn.replaceWith(confirmBtn.cloneNode(true));
        
        // Добавляем новый обработчик
        const newConfirmBtn = document.getElementById('confirmCreateGroupBtn');
        newConfirmBtn.setAttribute('data-fixed', 'true');
        
        newConfirmBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            e.preventDefault();
            console.log('Кнопка создания нажата');
            if (typeof createGroup === 'function') {
                createGroup();
            }
        });
    }
    
    if (modal && !modal.hasAttribute('data-fixed')) {
        modal.setAttribute('data-fixed', 'true');
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                console.log('Клик вне модального окна');
                modal.remove();
            }
        });
    }
    
    modalFixApplied = true;
    
    // Сбрасываем флаг когда модальное окно закрывается
    if (modal) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.removedNodes) {
                    for (let node of mutation.removedNodes) {
                        if (node === modal) {
                            modalFixApplied = false;
                            observer.disconnect();
                        }
                    }
                }
            });
        });
        
        observer.observe(document.body, { childList: true });
    }
}

console.log('Groups fix script loaded');