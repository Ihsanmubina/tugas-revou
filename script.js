
        document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const todoInput = document.getElementById('todoInput');
            const dateInput = document.getElementById('dateInput');
            const addBtn = document.getElementById('addBtn');
            const filterSelect = document.getElementById('filterSelect');
            const clearCompletedBtn = document.getElementById('clearCompletedBtn');
            const todoList = document.getElementById('todoList');
            const inputError = document.getElementById('inputError');
            
            // Set today's date as the default value for the date input
            const today = new Date();
            const formattedDate = today.toISOString().split('T')[0];
            dateInput.value = formattedDate;
            
            // Load tasks from localStorage
            let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
            
            // Render tasks based on current filter
            function renderTasks() {
                const filter = filterSelect.value;
                const filteredTasks = filter === 'all' 
                    ? tasks 
                    : tasks.filter(task => 
                        filter === 'completed' ? task.completed : !task.completed
                    );
                
                todoList.innerHTML = '';
                
                if (filteredTasks.length === 0) {
                    const emptyState = document.createElement('li');
                    emptyState.className = 'empty-state';
                    emptyState.textContent = filter === 'all' 
                        ? 'No tasks yet. Add a task to get started!' 
                        : `No ${filter} tasks.`;
                    todoList.appendChild(emptyState);
                    return;
                }
                
                filteredTasks.forEach((task, index) => {
                    const li = document.createElement('li');
                    li.className = 'todo-item';
                    
                    const todoText = document.createElement('span');
                    todoText.className = `todo-text ${task.completed ? 'completed' : ''}`;
                    todoText.textContent = task.text;
                    todoText.addEventListener('click', () => toggleCompleted(index));
                    
                    const todoDate = document.createElement('span');
                    todoDate.className = 'todo-date';
                    todoDate.textContent = formatDate(task.date);
                    
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'delete-btn';
                    deleteBtn.textContent = 'Delete';
                    deleteBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        deleteTask(index);
                    });
                    
                    li.appendChild(todoText);
                    li.appendChild(todoDate);
                    li.appendChild(deleteBtn);
                    
                    todoList.appendChild(li);
                });
            }
            
            // Format date for display
            function formatDate(dateString) {
                const options = { year: 'numeric', month: 'short', day: 'numeric' };
                return new Date(dateString).toLocaleDateString(undefined, options);
            }
            
            // Add a new task
            function addTask() {
                const text = todoInput.value.trim();
                const date = dateInput.value;
                
                if (!text || !date) {
                    inputError.style.display = 'block';
                    return;
                }
                
                inputError.style.display = 'none';
                
                tasks.push({
                    text,
                    date,
                    completed: false
                });
                
                saveTasks();
                renderTasks();
                
                // Reset input fields
                todoInput.value = '';
                dateInput.value = formattedDate;
                todoInput.focus();
            }
            
            // Toggle task completion status
            function toggleCompleted(index) {
                // Find the actual index in the main tasks array
                const taskId = findTaskId(index);
                if (taskId !== -1) {
                    tasks[taskId].completed = !tasks[taskId].completed;
                    saveTasks();
                    renderTasks();
                }
            }
            
            // Delete a task
            function deleteTask(index) {
                // Find the actual index in the main tasks array
                const taskId = findTaskId(index);
                if (taskId !== -1) {
                    tasks.splice(taskId, 1);
                    saveTasks();
                    renderTasks();
                }
            }
            
            // Find the actual task index in the main tasks array based on filtered index
            function findTaskId(filteredIndex) {
                const filter = filterSelect.value;
                if (filter === 'all') return filteredIndex;
                
                const filteredTasks = tasks.filter(task => 
                    filter === 'completed' ? task.completed : !task.completed
                );
                
                const task = filteredTasks[filteredIndex];
                return tasks.findIndex(t => t.text === task.text && t.date === task.date);
            }
            
            // Clear all completed tasks
            function clearCompleted() {
                tasks = tasks.filter(task => !task.completed);
                saveTasks();
                renderTasks();
            }
            
            // Save tasks to localStorage
            function saveTasks() {
                localStorage.setItem('tasks', JSON.stringify(tasks));
            }
            
            // Event listeners
            addBtn.addEventListener('click', addTask);
            
            todoInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') addTask();
            });
            
            filterSelect.addEventListener('change', renderTasks);
            
            clearCompletedBtn.addEventListener('click', clearCompleted);
            
            // Initial render
            renderTasks();
        });

