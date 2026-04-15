document.addEventListener('DOMContentLoaded', async () => {

    let user = storage.getUser();
    
    // 🔄 If token exists but user data missing, refetch it
    if (!user && storage.getToken()) {
        try {
            user = await apiRequest('/auth/me');
            storage.setUser(user);
        } catch (error) {
            console.error('Token validation failed:', error);
            storage.clearToken();
            storage.clearUser();
            window.location.href = '/';
            return;
        }
    }

    // ❌ No user and no token = redirect to login
    if (!user) {
        window.location.href = '/';
        return;
    }

    // Elements
    const userEmail = document.getElementById('userEmail');
    const adminBadge = document.getElementById('adminBadge');
    const taskGrid = document.getElementById('taskGrid');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const taskModal = document.getElementById('taskModal');
    const closeModal = document.getElementById('closeModal');
    const taskForm = document.getElementById('taskForm');

    // State
    userEmail.textContent = `👤 ${user.email}`;
    if (user.role === 'admin') {
        adminBadge.style.display = 'inline-block';
    }

    console.log("User role:", user.role); // 🔥 interviewer bonus

    // 🚀 Load tasks
    async function loadTasks() {
        try {
            taskGrid.innerHTML = '<div class="empty-state">Loading tasks...</div>';
            const tasks = await apiRequest('/tasks/');
            renderTasks(tasks);
        } catch (error) {
            console.error(error);
            taskGrid.innerHTML = '<div class="empty-state"><h3>Error loading tasks</h3><p>Please refresh the page.</p></div>';
        }
    }

    function renderTasks(tasks) {
        taskGrid.innerHTML = ''; // ✅ FIX (important)

        if (tasks.length === 0) {
            taskGrid.innerHTML = `
                <div class="empty-state">
                    <h3>No tasks yet</h3>
                    <p>Start small. Build momentum. 🚀</p>
                </div>`;
            return;
        }

        tasks.forEach(task => {
            const card = document.createElement('div');
            card.className = 'glass-card task-card';

            card.innerHTML = `
                <span class="task-badge badge-${task.status}">${task.status}</span>
                <h3>${task.title}</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1rem;">
                    ${task.description || '<i style="opacity:0.6">No description</i>'}
                </p>

                <div class="task-meta">
                    <span style="
                        font-size: 0.75rem;
                        padding: 2px 6px;
                        border-radius: 6px;
                        background: ${
                            task.priority === 'high' ? '#ef4444' :
                            task.priority === 'medium' ? '#f59e0b' :
                            '#10b981'
                        };
                        color: black;
                    ">
                        ${task.priority}
                    </span>

                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-outline edit-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Edit</button>
                        <button class="btn btn-danger delete-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Delete</button>
                    </div>
                </div>
            `;

            card.querySelector('.edit-btn').addEventListener('click', () => openEditModal(task));
            card.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task._id));

            taskGrid.appendChild(card);
        });
    }

    // 🪟 Modal
    addTaskBtn.addEventListener('click', () => {
        taskForm.reset();
        document.getElementById('taskId').value = '';
        document.getElementById('modalTitle').textContent = 'Create Task';
        taskModal.style.display = 'flex';
    });

    closeModal.addEventListener('click', () => {
        taskModal.style.display = 'none';
    });

    // Close modal on outside click
    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) {
            taskModal.style.display = 'none';
        }
    });

    function openEditModal(task) {
        document.getElementById('taskId').value = task._id;
        document.getElementById('title').value = task.title;
        document.getElementById('description').value = task.description || '';
        document.getElementById('priority').value = task.priority;
        document.getElementById('status').value = task.status;
        document.getElementById('modalTitle').textContent = 'Edit Task';
        taskModal.style.display = 'flex';
    }

    // 🛠 CRUD
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        const id = document.getElementById('taskId').value;

        const taskData = {
            title: document.getElementById('title').value.trim(),
            description: document.getElementById('description').value.trim(),
            priority: document.getElementById('priority').value,
            status: document.getElementById('status').value,
        };

        try {
            if (id) {
                await apiRequest(`/tasks/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify(taskData)
                });
                showNotification('Task updated');
            } else {
                await apiRequest('/tasks/', {
                    method: 'POST',
                    body: JSON.stringify(taskData)
                });
                showNotification('Task created');
            }

            taskModal.style.display = 'none';
            loadTasks();

        } catch (error) {
            console.error('Save error:', error);
            showNotification(error.message || 'Failed to save task', 'error');
        } 
        finally {
            btn.disabled = false;
            btn.textContent = 'Save Task';
        }
    });

    async function deleteTask(id) {
        if (!confirm('Delete this task permanently?')) return;

        try {
            await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
            showNotification('Task deleted');
            loadTasks();
        } catch (error) {
            console.error('Delete error:', error);
            showNotification(error.message || 'Failed to delete task', 'error');
        }
    }

    logoutBtn.addEventListener('click', () => {
        storage.clear();
        window.location.href = '/';
    });

    loadTasks();
});