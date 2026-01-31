// Seleção de elementos
const openTaskModalBtn = document.getElementById('openTaskModalBtn');
const taskModal = document.getElementById('taskModal');
const cancelTaskBtn = document.getElementById('cancelTaskBtn');

const taskForm = document.getElementById('taskForm');
const taskFormTitle = document.getElementById('taskFormTitle');

const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');
const responsibleFilter = document.getElementById('responsibleFilter');

const tasksTableBody = document.getElementById('tasksTableBody');

// Campos do formulário
const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskResponsible = document.getElementById('taskResponsible');
const taskPriority = document.getElementById('taskPriority');

let editingTaskId = null;

const TASK_STATUS = {
  PENDENTE: 'pendente',
  EM_ANDAMENTO: 'em_andamento',
  CONCLUIDA: 'concluida'
};

const STATUS_FLOW = {
  [TASK_STATUS.PENDENTE]: TASK_STATUS.EM_ANDAMENTO,
  [TASK_STATUS.EM_ANDAMENTO]: TASK_STATUS.CONCLUIDA,
  [TASK_STATUS.CONCLUIDA]: TASK_STATUS.PENDENTE
};

const FILTERS_STORAGE_KEY = 'task_filters';

const STATUS_ORDER = {
  [TASK_STATUS.PENDENTE]: 1,
  [TASK_STATUS.EM_ANDAMENTO]: 2,
  [TASK_STATUS.CONCLUIDA]: 3
};

const PRIORITY_ORDER = {
  alta: 1,
  media: 2,
  baixa: 3
};

// Funções

function openModal() {
  taskModal.removeAttribute('hidden');
}

function renderTasks() {
  const tasks = getFilteredTasks();
  tasksTableBody.innerHTML = '';

  tasks.forEach(task => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${task.title}</td>
      <td>${task.responsible || '-'}</td>
      <td>${task.priority}</td>
      <td>
        <button
          class="status-btn status-${task.status}"
          data-id="${task.id}"
          data-status="${task.status}">
          ${task.status.replace('_', ' ')}
        </button>
      </td>
      <td>
        <button data-id="${task.id}" class="edit-btn">Editar</button>
        <button data-id="${task.id}" class="delete-btn">Excluir</button>
      </td>
    `;

    tasksTableBody.appendChild(tr);
  });
}

function closeModal() {
  taskModal.setAttribute('hidden', true);
  taskForm.reset();
  editingTaskId = null;
  taskFormTitle.textContent = 'Nova Tarefa';
}

function toggleTaskStatus(taskId) {
  const tasks = getTasks();

  const task = tasks.find(task => task.id === taskId);
  if (!task) return;

  task.status = STATUS_FLOW[task.status];

  updateTask(task);
}

function getFilteredTasks() {
  const tasks = getTasks();

  const status = statusFilter.value;
  const priority = priorityFilter.value;
  const responsible = responsibleFilter.value;

  const filtered = tasks.filter(task => {
    if (status && task.status !== status) return false;
    if (priority && task.priority !== priority) return false;
    if (responsible && task.responsible !== responsible) return false;
    return true;
  });

  return sortTasks(filtered);
}

// modo edição modal
function openEditModal(task) {
  editingTaskId = task.id;

  taskFormTitle.textContent = 'Editar Tarefa';

  taskTitle.value = task.title;
  taskDescription.value = task.description;
  taskResponsible.value = task.responsible;
  taskPriority.value = task.priority;

  openModal();
}

function saveFilters() {
  const filters = {
    status: statusFilter.value,
    priority: priorityFilter.value,
    responsible: responsibleFilter.value
  };

  localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
}

function loadFilters() {
  const saved = localStorage.getItem(FILTERS_STORAGE_KEY);
  if (!saved) return;

  const filters = JSON.parse(saved);

  statusFilter.value = filters.status || '';
  priorityFilter.value = filters.priority || '';
  responsibleFilter.value = filters.responsible || '';
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    // 1. Status
    if (STATUS_ORDER[a.status] !== STATUS_ORDER[b.status]) {
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    }

    // 2. Prioridade
    if (PRIORITY_ORDER[a.priority] !== PRIORITY_ORDER[b.priority]) {
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }

    // 3. Data (mais recente primeiro)
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

// Eventos

openTaskModalBtn.addEventListener('click', openModal);
cancelTaskBtn.addEventListener('click', closeModal);

statusFilter.addEventListener('change', () => {
  saveFilters();
  renderTasks();
});

priorityFilter.addEventListener('change', () => {
  saveFilters();
  renderTasks();
});

responsibleFilter.addEventListener('change', () => {
  saveFilters();
  renderTasks();
});

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();


  if (editingTaskId) {
    const tasks = getTasks();
    const taskOriginal = tasks.find(task => task.id === editingTaskId);

    const updatedTask = {
      ...taskOriginal,
      title: taskTitle.value.trim(),
      description: taskDescription.value.trim(),
      responsible: taskResponsible.value.trim(),
      priority: taskPriority.value
    };

    updateTask(updatedTask);
  } else {
    const newTask = {
      id: crypto.randomUUID(),
      title: taskTitle.value.trim(),
      description: taskDescription.value.trim(),
      responsible: taskResponsible.value.trim(),
      priority: taskPriority.value,
      status: TASK_STATUS.PENDENTE,
      createdAt: new Date().toISOString()
    };

    addTask(newTask);
  }

  editingTaskId = null;
  taskFormTitle.textContent = 'Nova Tarefa';

  renderTasks();
  closeModal();
});

tasksTableBody.addEventListener('click', (event) => {
  const target = event.target;
  const taskId = target.dataset.id;

  if (!taskId) return;

  // Excluir
  if (target.classList.contains('delete-btn')) {
  const confirmed = confirm('Tem certeza que deseja excluir esta tarefa?');

  if (!confirmed) return;

  removeTask(taskId);
  renderTasks();
  return;
}

  // Editar
  if (target.classList.contains('edit-btn')) {
    const tasks = getTasks();
    const taskToEdit = tasks.find(task => task.id === taskId);
    openEditModal(taskToEdit);
    return;
  }

  // Status
  if (target.classList.contains('status-btn')) {
    toggleTaskStatus(taskId);
    renderTasks();
  }
});

loadFilters();
renderTasks();

