/**
 * Упрощенное бургер-меню для Quantum Messenger
 * Удаляет ненужные разделы: Язык, Безопасность, Резервная копия, 
 * Хранилище, Приватность, Уведомления, Экспорт данных, О программе, Очистить чаты
 */

document.addEventListener('DOMContentLoaded', function() {
    // Удаляем ненужные пункты меню из DOM
    const itemsToRemove = [
        'languageBtn',
        'securityBtn', 
        'backupBtn',
        'storageBtn',
        'privacyBtn',
        'notificationsBtn',
        'exportDataBtn',
        'aboutBtn',
        'clearChatsBtn'
    ];

    itemsToRemove.forEach(itemId => {
        const element = document.getElementById(itemId);
        if (element) {
            element.remove();
        }
    });

    // Обновляем обработчики событий для оставшихся пунктов
    const profileBtn = document.getElementById('profileBtn');
    const statusBtn = document.getElementById('statusBtn');
    const themeBtn = document.getElementById('themeBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    // Удаляем старые обработчики и добавляем новые
    if (profileBtn) {
        profileBtn.replaceWith(profileBtn.cloneNode(true));
        document.getElementById('profileBtn').addEventListener('click', showProfile);
    }

    if (statusBtn) {
        statusBtn.replaceWith(statusBtn.cloneNode(true));
        document.getElementById('statusBtn').addEventListener('click', showStatusModal);
    }

    if (themeBtn) {
        themeBtn.replaceWith(themeBtn.cloneNode(true));
        document.getElementById('themeBtn').addEventListener('click', showThemeModal);
    }

    if (logoutBtn) {
        logoutBtn.replaceWith(logoutBtn.cloneNode(true));
        document.getElementById('logoutBtn').addEventListener('click', function() {
            if (confirm("Вы уверены, что хотите выйти?")) {
                removeAllListeners();
                
                if (userId) {
                    database.ref('profiles/' + userId).update({
                        isOnline: false,
                        lastOnline: Date.now(),
                        status: 'offline'
                    });
                }
                
                localStorage.removeItem('quantumUsername');
                localStorage.removeItem('quantumUserId');
                window.location.reload();
            }
        });
    }

    // Удаляем соответствующие модальные окна
    const modalsToRemove = [
        'languageModal',
        'securityModal',
        'backupModal', 
        'storageModal',
        'privacyModal',
        'notificationsModal',
        'aboutModal'
    ];

    modalsToRemove.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.remove();
        }
    });

    console.log('Бургер-меню упрощено: удалены ненужные разделы');
});