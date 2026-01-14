const API_URL = '/api/contacts';
let contacts = [];
let filteredContacts = [];
let currentContactId = null;
let deleteContactId = null;
let deleteContactName = '';
let sortColumn = null;
let sortDirection = 'asc';

// Загрузка контактов при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница загружена, начинаем загрузку контактов...');
    loadContacts();
});

// Загрузка всех контактов
async function loadContacts() {
    showLoading(true);
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Ошибка загрузки контактов: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        console.log('Загружены контакты:', data);
        contacts = Array.isArray(data) ? data : [];
        filteredContacts = [...contacts];
        renderContacts();
        showToast('Контакты успешно загружены', 'success');
    } catch (error) {
        console.error('Ошибка загрузки контактов:', error);
        contacts = [];
        filteredContacts = [];
        renderContacts();
        showToast('Не удалось загрузить контакты: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

// Отображение контактов в таблице
function renderContacts() {
    const tbody = document.getElementById('contactsTableBody');
    if (!tbody) {
        console.error('Элемент contactsTableBody не найден');
        return;
    }
    
    tbody.innerHTML = '';

    const contactsToRender = filteredContacts.length > 0 ? filteredContacts : contacts;
    const count = contactsToRender.length;
    const totalCount = contacts.length;

    // Обновляем счетчик
    updateContactsCount(count, totalCount);

    if (!contactsToRender || contactsToRender.length === 0) {
        const message = totalCount === 0 ? 'Нет контактов' : 'Контакты не найдены';
        tbody.innerHTML = `<tr><td colspan="5" class="no-contacts">${message}</td></tr>`;
        return;
    }

    contactsToRender.forEach((contact, index) => {
        try {
            // Поддержка как camelCase, так и PascalCase
            const name = contact.name || contact.Name || '';
            const mobilePhone = contact.mobilePhone || contact.MobilePhone || '';
            const jobTitle = contact.jobTitle || contact.JobTitle || '';
            const contactId = contact.id || contact.Id || 0;
            const birthDate = (contact.birthDate || contact.BirthDate) ? formatDate(contact.birthDate || contact.BirthDate) : '';
            
            const row = document.createElement('tr');
            const nameEscaped = escapeHtml(name).replace(/'/g, "\\'");
            row.innerHTML = `
                <td>${escapeHtml(name)}</td>
                <td>${escapeHtml(mobilePhone)}</td>
                <td>${escapeHtml(jobTitle)}</td>
                <td>${birthDate}</td>
                <td>
                    <button class="btn btn-sm btn-edit" onclick="editContact(${contactId})" title="Изменить">✏️ Изменить</button>
                    <button class="btn btn-sm btn-delete" onclick="deleteContact(${contactId}, '${nameEscaped}')" title="Удалить">🗑️ Удалить</button>
                </td>
            `;
            tbody.appendChild(row);
        } catch (error) {
            console.error(`Ошибка при отображении контакта ${index + 1}:`, error, contact);
        }
    });
}

// Обновление счетчика контактов
function updateContactsCount(filtered, total) {
    const countElement = document.getElementById('contactsCount');
    if (countElement) {
        if (filtered === total) {
            countElement.textContent = `Всего: ${total}`;
        } else {
            countElement.textContent = `Показано: ${filtered} из ${total}`;
        }
    }
}

// Фильтрация контактов
function filterContacts() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        filteredContacts = [...contacts];
    } else {
        filteredContacts = contacts.filter(contact => {
            const name = (contact.name || contact.Name || '').toLowerCase();
            const mobilePhone = (contact.mobilePhone || contact.MobilePhone || '').toLowerCase();
            const jobTitle = (contact.jobTitle || contact.JobTitle || '').toLowerCase();
            
            return name.includes(searchTerm) || 
                   mobilePhone.includes(searchTerm) || 
                   jobTitle.includes(searchTerm);
        });
    }
    
    renderContacts();
}

// Сортировка таблицы
function sortTable(column) {
    // Определяем направление сортировки
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }
    
    // Обновляем иконки сортировки
    document.querySelectorAll('.sort-icon').forEach(icon => {
        icon.textContent = '⇅';
    });
    
    const sortIcon = document.getElementById(`sort-${column}`);
    if (sortIcon) {
        sortIcon.textContent = sortDirection === 'asc' ? '↑' : '↓';
    }
    
    // Сортируем контакты
    const contactsToSort = filteredContacts.length > 0 ? filteredContacts : contacts;
    
    contactsToSort.sort((a, b) => {
        let valueA, valueB;
        
        switch(column) {
            case 'name':
                valueA = (a.name || a.Name || '').toLowerCase();
                valueB = (b.name || b.Name || '').toLowerCase();
                break;
            case 'mobilePhone':
                valueA = (a.mobilePhone || a.MobilePhone || '').toLowerCase();
                valueB = (b.mobilePhone || b.MobilePhone || '').toLowerCase();
                break;
            case 'jobTitle':
                valueA = (a.jobTitle || a.JobTitle || '').toLowerCase();
                valueB = (b.jobTitle || b.JobTitle || '').toLowerCase();
                break;
            case 'birthDate':
                valueA = a.birthDate || a.BirthDate || '';
                valueB = b.birthDate || b.BirthDate || '';
                break;
            default:
                return 0;
        }
        
        if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
        if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    
    if (filteredContacts.length > 0) {
        filteredContacts = contactsToSort;
    } else {
        contacts = contactsToSort;
    }
    
    renderContacts();
}

// Показать/скрыть индикатор загрузки
function showLoading(show) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const table = document.getElementById('contactsTable');
    
    if (loadingIndicator && table) {
        loadingIndicator.style.display = show ? 'flex' : 'none';
        table.style.opacity = show ? '0.5' : '1';
    }
}

// Toast уведомления
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    // Анимация появления
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Автоматическое удаление через 3 секунды
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            container.removeChild(toast);
        }, 300);
    }, 3000);
}

// Открытие модального окна для добавления контакта
function openAddContactModal() {
    currentContactId = null;
    document.getElementById('modalTitle').textContent = 'Добавить контакт';
    document.getElementById('contactForm').reset();
    clearErrors();
    document.getElementById('contactModal').style.display = 'block';
}

// Открытие модального окна для редактирования контакта
async function editContact(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) {
            throw new Error('Ошибка загрузки контакта');
        }
        const contact = await response.json();
        
        // Поддержка как camelCase, так и PascalCase
        const contactId = contact.id || contact.Id || 0;
        const name = contact.name || contact.Name || '';
        const mobilePhone = contact.mobilePhone || contact.MobilePhone || '';
        const jobTitle = contact.jobTitle || contact.JobTitle || '';
        const birthDate = contact.birthDate || contact.BirthDate || null;
        
        currentContactId = contactId;
        document.getElementById('modalTitle').textContent = 'Изменить контакт';
        document.getElementById('contactId').value = contactId;
        document.getElementById('name').value = name;
        document.getElementById('mobilePhone').value = mobilePhone;
        document.getElementById('jobTitle').value = jobTitle;
        
        // Обработка даты рождения
        let birthDateValue = '';
        if (birthDate) {
            try {
                const date = new Date(birthDate);
                if (!isNaN(date.getTime())) {
                    birthDateValue = date.toISOString().split('T')[0];
                }
            } catch (error) {
                console.error('Ошибка обработки даты:', error);
            }
        }
        document.getElementById('birthDate').value = birthDateValue;
        
        clearErrors();
        document.getElementById('contactModal').style.display = 'block';
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Не удалось загрузить контакт');
    }
}

// Закрытие модального окна контакта
function closeContactModal() {
    document.getElementById('contactModal').style.display = 'none';
    document.getElementById('contactForm').reset();
    clearErrors();
    currentContactId = null;
}

// Сохранение контакта (добавление или обновление)
async function saveContact(event) {
    event.preventDefault();
    
    if (!validateForm()) {
        return;
    }

    const jobTitleValue = document.getElementById('jobTitle').value.trim();
    const birthDateValue = document.getElementById('birthDate').value;
    
    const contact = {
        name: document.getElementById('name').value.trim(),
        mobilePhone: document.getElementById('mobilePhone').value.trim(),
        jobTitle: jobTitleValue === '' ? null : jobTitleValue,
        birthDate: birthDateValue === '' ? null : birthDateValue
    };
    
    // Добавляем id только при обновлении
    if (currentContactId) {
        contact.id = currentContactId;
    }
    
    console.log('Сохранение контакта:', contact);

    try {
        let response;
        if (currentContactId) {
            // Обновление существующего контакта
            contact.id = currentContactId;
            response = await fetch(`${API_URL}/${currentContactId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(contact)
            });
        } else {
            // Добавление нового контакта
            response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(contact)
            });
        }

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Ошибка сервера:', errorText);
            throw new Error('Ошибка сохранения контакта');
        }

        closeContactModal();
        const action = currentContactId ? 'обновлен' : 'добавлен';
        showToast(`Контакт успешно ${action}`, 'success');
        await loadContacts();
    } catch (error) {
        console.error('Ошибка:', error);
        showToast('Не удалось сохранить контакт', 'error');
    }
}

// Удаление контакта
function deleteContact(id, name = '') {
    deleteContactId = id;
    deleteContactName = name;
    const nameElement = document.getElementById('deleteContactName');
    if (nameElement) {
        nameElement.textContent = name || 'этот контакт';
    }
    document.getElementById('deleteModal').style.display = 'block';
}

// Подтверждение удаления
async function confirmDelete() {
    if (!deleteContactId) return;

    try {
        const response = await fetch(`${API_URL}/${deleteContactId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Ошибка удаления контакта');
        }

        closeDeleteModal();
        showToast(`Контакт "${deleteContactName}" успешно удален`, 'success');
        await loadContacts();
    } catch (error) {
        console.error('Ошибка:', error);
        showToast('Не удалось удалить контакт', 'error');
    }
}

// Закрытие модального окна удаления
function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
    deleteContactId = null;
    deleteContactName = '';
}

// Валидация формы
function validateForm() {
    let isValid = true;
    clearErrors();

    // Валидация имени
    const name = document.getElementById('name').value.trim();
    if (!name) {
        showError('nameError', 'Имя обязательно для заполнения');
        isValid = false;
    } else if (name.length < 2) {
        showError('nameError', 'Имя должно содержать минимум 2 символа');
        isValid = false;
    } else if (name.length > 100) {
        showError('nameError', 'Имя не должно превышать 100 символов');
        isValid = false;
    } else if (!/^[а-яА-ЯёЁa-zA-Z\s-]+$/.test(name)) {
        showError('nameError', 'Имя может содержать только буквы, пробелы и дефисы');
        isValid = false;
    }

    // Валидация мобильного телефона
    const mobilePhone = document.getElementById('mobilePhone').value.trim();
    if (!mobilePhone) {
        showError('mobilePhoneError', 'Мобильный телефон обязателен для заполнения');
        isValid = false;
    } else {
        // Удаляем все символы кроме цифр, +, -, пробелов и скобок для проверки
        const phoneDigits = mobilePhone.replace(/[^\d]/g, '');
        if (phoneDigits.length < 10 || phoneDigits.length > 15) {
            showError('mobilePhoneError', 'Номер телефона должен содержать от 10 до 15 цифр');
            isValid = false;
        } else if (!/^[\d\s\-\+\(\)]+$/.test(mobilePhone)) {
            showError('mobilePhoneError', 'Номер телефона содержит недопустимые символы');
            isValid = false;
        }
    }

    // Валидация должности
    const jobTitle = document.getElementById('jobTitle').value.trim();
    if (jobTitle && jobTitle.length > 100) {
        showError('jobTitleError', 'Должность не должна превышать 100 символов');
        isValid = false;
    }

    // Валидация даты рождения
    const birthDate = document.getElementById('birthDate').value;
    if (birthDate) {
        const date = new Date(birthDate);
        const today = new Date();
        if (date > today) {
            showError('birthDateError', 'Дата рождения не может быть в будущем');
            isValid = false;
        } else {
            const age = today.getFullYear() - date.getFullYear();
            if (age > 150) {
                showError('birthDateError', 'Некорректная дата рождения');
                isValid = false;
            }
        }
    }

    return isValid;
}

// Показать ошибку
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

// Очистить все ошибки
function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}.${month}.${year}`;
    } catch (error) {
        console.error('Ошибка форматирования даты:', error);
        return '';
    }
}

// Экранирование HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Закрытие модальных окон при клике вне их
window.onclick = function(event) {
    const contactModal = document.getElementById('contactModal');
    const deleteModal = document.getElementById('deleteModal');
    
    if (event.target === contactModal) {
        closeContactModal();
    }
    if (event.target === deleteModal) {
        closeDeleteModal();
    }
}

