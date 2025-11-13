               // DOM Elements
        const btnLoad = document.getElementById('load');
        const btnAdd = document.getElementById('add');
        const btnClear = document.getElementById('clear');
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const status = document.getElementById('status');
        const liste = document.getElementById('liste');
        const emptyState = document.getElementById('empty');
        const totalTasks = document.getElementById('total-tasks');
        const inProgressTasks = document.getElementById('in-progress-tasks');
        const completedTasks = document.getElementById('completed-tasks');
        const progressFill = document.getElementById('progress-fill');
        const progressPercent = document.getElementById('progress-percent');
        const filterButtons = document.querySelectorAll('.filter-btn');

        // Modal Elements
        const addModal = document.getElementById('add-modal');
        const editModal = document.getElementById('edit-modal');
        const taskTitle = document.getElementById('task-title');
        const taskDescription = document.getElementById('task-description');
        const taskStatus = document.getElementById('task-status');
        const editTaskTitle = document.getElementById('edit-task-title');
        const editTaskDescription = document.getElementById('edit-task-description');
        const editTaskStatus = document.getElementById('edit-task-status');
        const saveTaskBtn = document.getElementById('save-task');
        const updateTaskBtn = document.getElementById('update-task');
        const cancelAddBtn = document.getElementById('cancel-add');
        const cancelEditBtn = document.getElementById('cancel-edit');

        // Variables
        let currentEditingTask = null;
        let currentFilter = 'all';

        // Task Management Functions
        function updateStats() {
            const tasks = document.querySelectorAll('#liste li');
            const inProgress = document.querySelectorAll('#liste li.in-progress');
            const completed = document.querySelectorAll('#liste li.done');
            
            totalTasks.textContent = tasks.length;
            inProgressTasks.textContent = inProgress.length;
            completedTasks.textContent = completed.length;
            
            // Update progress bar
            const completionPercentage = tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0;
            progressFill.style.width = `${completionPercentage}%`;
            progressPercent.textContent = `${completionPercentage}%`;
            
            // Show/hide empty state
            emptyState.style.display = tasks.length === 0 ? 'block' : 'none';
        }

        function createTaskElement(taskData, isNew = false) {
            const li = document.createElement('li');
            li.dataset.id = taskData.id || Date.now();
            li.dataset.status = taskData.status || 'pending';
            
            // Set appropriate class based on status
            if (taskData.status === 'completed') {
                li.classList.add('done');
            } else if (taskData.status === 'in-progress') {
                li.classList.add('in-progress');
            }
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = taskData.status === 'completed';
            
            const textContainer = document.createElement('div');
            textContainer.className = 'task-text';
            
            const title = document.createElement('div');
            title.className = 'task-title';
            title.textContent = taskData.title;
            
            const description = document.createElement('div');
            description.className = 'task-description';
            description.textContent = taskData.description || '';
            description.style.fontSize = '0.85rem';
            description.style.color = '#666';
            description.style.marginTop = '5px';
            
            textContainer.appendChild(title);
            if (taskData.description) {
                textContainer.appendChild(description);
            }
            
            const statusBadge = document.createElement('div');
            statusBadge.className = 'task-status';
            
            // Set status badge text and class
            if (taskData.status === 'completed') {
                statusBadge.textContent = 'Terminée';
                statusBadge.classList.add('status-completed');
            } else if (taskData.status === 'in-progress') {
                statusBadge.textContent = 'En cours';
                statusBadge.classList.add('status-in-progress');
            } else {
                statusBadge.textContent = 'En attente';
                statusBadge.classList.add('status-pending');
            }
            
            const actions = document.createElement('div');
            actions.className = 'task-actions';
            
            const editBtn = document.createElement('button');
            editBtn.className = 'btn-secondary';
            editBtn.innerHTML = '<i class="fas fa-edit"></i> Modifier';
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-danger';
            deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Supprimer';
            
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);
            
            li.appendChild(checkbox);
            li.appendChild(textContainer);
            li.appendChild(statusBadge);
            li.appendChild(actions);
            
            // Event Listeners for the task
            checkbox.addEventListener('change', function() {
                if (this.checked) {
                    li.classList.remove('in-progress');
                    li.classList.add('done');
                    li.dataset.status = 'completed';
                    statusBadge.textContent = 'Terminée';
                    statusBadge.className = 'task-status status-completed';
                } else {
                    li.classList.remove('done');
                    li.dataset.status = 'pending';
                    statusBadge.textContent = 'En attente';
                    statusBadge.className = 'task-status status-pending';
                }
                updateStats();
                applyFilter(currentFilter);
                showStatus('Tâche mise à jour', 'success');
            });
            
            deleteBtn.addEventListener('click', function() {
                li.remove();
                updateStats();
                applyFilter(currentFilter);
                showStatus('Tâche supprimée', 'success');
            });
            
            editBtn.addEventListener('click', function() {
                openEditModal(li, taskData);
            });
            
            return li;
        }

        function showStatus(message, type = '') {
            status.textContent = message;
            status.className = 'status';
            if (type) status.classList.add(type);
        }

        function searchTasks() {
            const searchTerm = searchInput.value.toLowerCase().trim();
            const tasks = document.querySelectorAll('#liste li');
            
            if (searchTerm === '') {
                // Show all tasks if search is empty
                applyFilter(currentFilter);
                showStatus('Affichage de toutes les tâches', 'success');
                return;
            }
            
            let foundCount = 0;
            
            tasks.forEach(task => {
                const taskText = task.querySelector('.task-title').textContent.toLowerCase();
                const taskDescription = task.querySelector('.task-description')?.textContent.toLowerCase() || '';
                
                if (taskText.includes(searchTerm) || taskDescription.includes(searchTerm)) {
                    task.style.display = 'flex';
                    foundCount++;
                } else {
                    task.style.display = 'none';
                }
            });
            
            if (foundCount > 0) {
                showStatus(`${foundCount} tâche(s) trouvée(s) pour "${searchTerm}"`, 'success');
            } else {
                showStatus(`Aucune tâche trouvée pour "${searchTerm}"`, 'error');
            }
        }

        // Filter Functions
        function applyFilter(filter) {
            currentFilter = filter;
            const tasks = document.querySelectorAll('#liste li');
            
            tasks.forEach(task => {
                const status = task.dataset.status;
                
                if (filter === 'all' || 
                    (filter === 'pending' && status === 'pending') ||
                    (filter === 'in-progress' && status === 'in-progress') ||
                    (filter === 'completed' && status === 'completed')) {
                    task.style.display = 'flex';
                } else {
                    task.style.display = 'none';
                }
            });
            
            // Update active filter button
            filterButtons.forEach(btn => {
                if (btn.dataset.filter === filter) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            // Update status message
            let filterText = '';
            switch(filter) {
                case 'all': filterText = 'toutes les tâches'; break;
                case 'pending': filterText = 'les tâches en attente'; break;
                case 'in-progress': filterText = 'les tâches en cours'; break;
                case 'completed': filterText = 'les tâches terminées'; break;
            }
            
            const visibleTasks = document.querySelectorAll('#liste li[style="display: flex"]');
            showStatus(`${visibleTasks.length} ${filterText} affichées`, 'success');
        }

        // Modal Functions
        function openAddModal() {
            taskTitle.value = '';
            taskDescription.value = '';
            taskStatus.value = 'pending';
            addModal.classList.add('active');
            taskTitle.focus();
        }

        function closeAddModal() {
            addModal.classList.remove('active');
        }

        function openEditModal(taskElement, taskData) {
            currentEditingTask = taskElement;
            editTaskTitle.value = taskData.title;
            editTaskDescription.value = taskData.description || '';
            editTaskStatus.value = taskData.status || 'pending';
            editModal.classList.add('active');
            editTaskTitle.focus();
        }

        function closeEditModal() {
            editModal.classList.remove('active');
            currentEditingTask = null;
        }

        function saveNewTask() {
            const title = taskTitle.value.trim();
            const description = taskDescription.value.trim();
            const status = taskStatus.value;
            
            if (!title) {
                showStatus('Veuillez entrer un titre pour la tâche', 'error');
                taskTitle.focus();
                return;
            }
            
            const newTask = {
                id: Date.now(),
                title: title,
                description: description,
                status: status
            };
            
            const li = createTaskElement(newTask, true);
            liste.prepend(li);
            updateStats();
            applyFilter(currentFilter);
            closeAddModal();
            showStatus('Nouvelle tâche ajoutée', 'success');
        }

        function updateTask() {
            if (!currentEditingTask) return;
            
            const title = editTaskTitle.value.trim();
            const description = editTaskDescription.value.trim();
            const status = editTaskStatus.value;
            
            if (!title) {
                showStatus('Veuillez entrer un titre pour la tâche', 'error');
                editTaskTitle.focus();
                return;
            }
            
            // Update the task in the DOM
            const titleElement = currentEditingTask.querySelector('.task-title');
            const descriptionElement = currentEditingTask.querySelector('.task-description');
            const statusBadge = currentEditingTask.querySelector('.task-status');
            const checkbox = currentEditingTask.querySelector('.task-checkbox');
            
            titleElement.textContent = title;
            
            if (description) {
                if (!descriptionElement) {
                    const newDescriptionElement = document.createElement('div');
                    newDescriptionElement.className = 'task-description';
                    newDescriptionElement.style.fontSize = '0.85rem';
                    newDescriptionElement.style.color = '#666';
                    newDescriptionElement.style.marginTop = '5px';
                    titleElement.parentNode.appendChild(newDescriptionElement);
                }
                currentEditingTask.querySelector('.task-description').textContent = description;
            } else if (descriptionElement) {
                descriptionElement.remove();
            }
            
            // Update status
            currentEditingTask.dataset.status = status;
            currentEditingTask.classList.remove('done', 'in-progress');
            
            if (status === 'completed') {
                currentEditingTask.classList.add('done');
                statusBadge.textContent = 'Terminée';
                statusBadge.className = 'task-status status-completed';
                checkbox.checked = true;
            } else if (status === 'in-progress') {
                currentEditingTask.classList.add('in-progress');
                statusBadge.textContent = 'En cours';
                statusBadge.className = 'task-status status-in-progress';
                checkbox.checked = false;
            } else {
                statusBadge.textContent = 'En attente';
                statusBadge.className = 'task-status status-pending';
                checkbox.checked = false;
            }
            
            updateStats();
            applyFilter(currentFilter);
            closeEditModal();
            showStatus('Tâche modifiée', 'success');
        }

        // Event Listeners
        // Load tasks from API
        btnLoad.addEventListener('click', async () => {
            showStatus('⏳ Chargement des tâches...', 'loading');
            liste.innerHTML = '';
            
            try {
                const response = await fetch('https://jsonplaceholder.typicode.com/todos');
                if (!response.ok) throw new Error('Erreur réseau !');
                
                const data = await response.json();
                showStatus(`✅ ${data.slice(0, 10).length} tâches chargées`, 'success');
                
                data.slice(0, 10).forEach(tache => {
                    // Add random status to demo tasks
                    const statuses = ['pending', 'in-progress', 'completed'];
                    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
                    
                    const taskWithStatus = {
                        ...tache,
                        status: randomStatus
                    };
                    
                    const li = createTaskElement(taskWithStatus);
                    liste.appendChild(li);
                });
                
                updateStats();
                applyFilter(currentFilter);
            } catch (erreur) {
                showStatus('❌ Échec du chargement : ' + erreur.message, 'error');
            }
        });

        // Add new task
        btnAdd.addEventListener('click', openAddModal);

        // Clear all tasks
        btnClear.addEventListener('click', function() {
            if (liste.children.length > 0 && confirm('Êtes-vous sûr de vouloir effacer toutes les tâches?')) {
                liste.innerHTML = '';
                updateStats();
                applyFilter(currentFilter);
                showStatus('Toutes les tâches ont été effacées', 'success');
            }
        });

        // Search functionality
        searchBtn.addEventListener('click', searchTasks);
        
        searchInput.addEventListener('keyup', function(event) {
            if (event.key === 'Enter') {
                searchTasks();
            }
        });

        // Filter functionality
        filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                applyFilter(this.dataset.filter);
            });
        });

        // Modal event listeners
        saveTaskBtn.addEventListener('click', saveNewTask);
        updateTaskBtn.addEventListener('click', updateTask);
        cancelAddBtn.addEventListener('click', closeAddModal);
        cancelEditBtn.addEventListener('click', closeEditModal);

        // Close modals when clicking on overlay or close button
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.classList.remove('active');
                }
            });
            
            const closeBtn = modal.querySelector('.modal-close');
            closeBtn.addEventListener('click', function() {
                modal.classList.remove('active');
            });
        });

        // Close modals with Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay').forEach(modal => {
                    modal.classList.remove('active');
                });
            }
        });

        // Initialize
        updateStats();
        applyFilter('all');