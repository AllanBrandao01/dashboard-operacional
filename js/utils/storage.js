const STORAGE_KEY = 'dashboard_tasks';

/** Retorna todas as tarefas salvas*/
function getTasks() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

/** Salva a lista de tarefas*/
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/** Adiciona uma nova tarefa*/
function addTask(task) {
  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);
}

/** Remove uma task pelo ID*/
function removeTask(taskId) {
  const tasks = getTasks().filter(task => task.id !== taskId);
  saveTasks(tasks);
}

/** Atualiza uma task já existente*/
function updateTask(updatedTask) {
  const tasks = getTasks().map(task =>
    task.id === updatedTask.id ? updatedTask : task
  );
  saveTasks(tasks);
}