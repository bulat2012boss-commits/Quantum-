// send-fix.js
// Простое исправление отправки сообщений

document.addEventListener('DOMContentLoaded', function() {
    // Ждем, пока загрузится DOM
    setTimeout(function() {
        if (typeof sendBtn !== 'undefined' && sendBtn) {
            const originalOnClick = sendBtn.onclick;
            
            sendBtn.onclick = function(e) {
                if (messageInput && messageInput.value.trim() !== '') {
                    // Сохраняем текст сообщения
                    const text = messageInput.value;
                    
                    // Очищаем поле сразу
                    messageInput.value = '';
                    sendBtn.disabled = true;
                    
                    // Вызываем оригинальную функцию
                    if (originalOnClick) {
                        originalOnClick.call(this, e);
                    }
                    
                    // Если через 100мс поле не очистилось, очищаем принудительно
                    setTimeout(function() {
                        if (messageInput && messageInput.value === text) {
                            messageInput.value = '';
                            sendBtn.disabled = true;
                        }
                    }, 100);
                }
                return false;
            };
            
            console.log('Send button fix applied');
        }
    }, 1000);
});