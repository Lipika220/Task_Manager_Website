const taskText = document.getElementById('task-text');
const taskDate = document.getElementById('task-date');
const addTaskBtn = document.getElementById('add-task');
const taskList = document.getElementById('task-list');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editingIndex = null; // Track which task is being edited

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function formatDate(dateString) {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US');
}

function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    return taskDate < today;
}

function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        if (!task.completed) {  // Only render incomplete tasks
            const li = document.createElement('li');
            li.className = 'task-item' + (isOverdue(task.dueDate) ? ' overdue' : '');
            const isEditing = editingIndex === index;
            li.innerHTML = `
                <span class="task-text" contenteditable="${isEditing ? 'true' : 'false'}">${task.text}</span>
                ${isEditing ? `<input type="date" class="task-date-input" value="${task.dueDate || ''}">` : `<span class="task-date">${formatDate(task.dueDate)}</span>`}
                <div class="task-actions">
                    <button class="edit-btn" data-index="${index}">${isEditing ? 'Save' : 'Edit'}</button>
                    <button class="complete-btn" data-index="${index}">Complete</button>
                    <button class="delete-btn" data-index="${index}">Delete</button>
                </div>
            `;
            taskList.appendChild(li);
        }
    });
    updateProgress();
}

function updateProgress() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    progressFill.style.width = percentage + '%';
    progressText.textContent = `${Math.round(percentage)}% Complete (${completed}/${total} tasks)`;
}

addTaskBtn.addEventListener('click', () => {
    const text = taskText.value.trim();
    const date = taskDate.value;
    if (text && date) {
        tasks.push({ text, dueDate: date, completed: false });
        taskText.value = '';
        taskDate.value = '';
        saveTasks();
        renderTasks();
    } else {
        alert('Please enter both task text and a due date.');
    }
});

taskList.addEventListener('click', (e) => {
    const index = e.target.dataset.index;
    if (e.target.classList.contains('delete-btn')) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    } else if (e.target.classList.contains('complete-btn')) {
        tasks[index].completed = true;  // Mark as completed and hide
        saveTasks();
        renderTasks();
    } else if (e.target.classList.contains('edit-btn')) {
        if (editingIndex === parseInt(index)) {
            // Saving
            const taskTextSpan = e.target.parentElement.previousElementSibling.previousElementSibling;
            const taskDateInput = e.target.parentElement.previousElementSibling;
            const newText = taskTextSpan.textContent.trim();
            const newDate = taskDateInput.value;
            if (newText && newDate) {
                tasks[index].text = newText;
                tasks[index].dueDate = newDate;
                saveTasks();
                editingIndex = null;
                renderTasks();
            } else {
                alert('Please provide both task text and a due date.');
            }
        } else {
            // Entering edit mode
            editingIndex = parseInt(index);
            renderTasks();
        }
    }
});

// Load tasks on page load
renderTasks();