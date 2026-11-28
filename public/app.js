const form = document.querySelector('#task-form');
const list = document.querySelector('#task-list');
const emptyState = document.querySelector('#empty-state');
const message = document.querySelector('#message');
const count = document.querySelector('#task-count');
const priorityLabels = { low: 'Baja', medium: 'Media', high: 'Alta' };
const searchInput = document.querySelector('#task-search');
const statusFilter = document.querySelector('#status-filter');
const editDialog = document.querySelector('#edit-dialog');
const editForm = document.querySelector('#edit-form');
let tasks = [];

async function request(path, options = {}) {
  const response = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'No se pudo completar la operación.');
  return payload;
}
function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? 'error' : 'success';
  window.setTimeout(() => { message.textContent = ''; message.className = ''; }, 3000);
}
function render() {
  list.replaceChildren();
  const query = searchInput.value.trim().toLocaleLowerCase('es');
  const status = statusFilter.value;
  const visibleTasks = tasks.filter(task => {
    const matchesText = `${task.title} ${task.description}`.toLocaleLowerCase('es').includes(query);
    const matchesStatus = status === 'all' || (status === 'completed' ? task.completed : !task.completed);
    return matchesText && matchesStatus;
  });
  emptyState.hidden = visibleTasks.length > 0;
  emptyState.textContent = tasks.length ? 'No hay tareas que coincidan con esos filtros.' : 'Aún no hay tareas. Agrega la primera arriba.';
  count.textContent = `${visibleTasks.length} de ${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'}`;
  for (const task of visibleTasks) {
    const item = document.createElement('li');
    item.className = `task${task.completed ? ' is-complete' : ''}`;
    const details = document.createElement('div');
    details.className = 'task-details';
    const title = document.createElement('h3'); title.textContent = task.title;
    const priority = document.createElement('span'); priority.className = priority priority-; priority.textContent = priorityLabels[task.priority] || priorityLabels.medium;
    const description = document.createElement('p'); description.textContent = task.description || 'Sin descripción';
    if (task.dueDate) { const dueDate = document.createElement('p'); dueDate.className = 'due-date'; dueDate.textContent = 'Vence: ' + new Date(task.dueDate + 'T00:00:00').toLocaleDateString('es'); details.append(title, priority, dueDate, description); } else { details.append(title, priority, description); }
    details.append(title, priority, description);
    const actions = document.createElement('div'); actions.className = 'actions';
    const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'secondary'; toggle.textContent = task.completed ? 'Reabrir' : 'Completar'; toggle.setAttribute('aria-label', `${task.completed ? 'Reabrir' : 'Completar'} ${task.title}`);
    toggle.addEventListener('click', () => updateTask(task, { completed: !task.completed }));
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'secondary'; edit.textContent = 'Editar'; edit.addEventListener('click', () => editTask(task));
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'danger'; remove.textContent = 'Eliminar'; remove.addEventListener('click', () => deleteTask(task));
    actions.append(toggle, edit, remove); item.append(details, actions); list.append(item);
  }
}async function loadTasks() {
  try { tasks = await request('/api/tasks'); render(); }
  catch (error) { showMessage(error.message, true); }
}
async function updateTask(task, changes) {
  try { await request(`/api/tasks/${encodeURIComponent(task.id)}`, { method: 'PUT', body: JSON.stringify(changes) }); showMessage('Tarea actualizada.'); await loadTasks(); }
  catch (error) { showMessage(error.message, true); }
}
function editTask(task) {
  editForm.elements.title.value = task.title;
  editForm.elements.description.value = task.description;
  editForm.elements.priority.value = task.priority || 'medium';
  editForm.elements.dueDate.value = task.dueDate || '';
  editForm.dataset.taskId = task.id;
  editDialog.showModal();
}async function deleteTask(task) {
  if (!window.confirm(`¿Eliminar «${task.title}»?`)) return;
  try { await request(`/api/tasks/${encodeURIComponent(task.id)}`, { method: 'DELETE' }); showMessage('Tarea eliminada.'); await loadTasks(); }
  catch (error) { showMessage(error.message, true); }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(form);
  try { await request('/api/tasks', { method: 'POST', body: JSON.stringify({ title: data.get('title'), description: data.get('description'), priority: data.get('priority'), dueDate: data.get('dueDate') }) }); form.reset(); showMessage('Tarea agregada.'); await loadTasks(); }
  catch (error) { showMessage(error.message, true); }
});
loadTasks();

searchInput.addEventListener('input', render);
statusFilter.addEventListener('change', render);





editForm.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(editForm);
  const taskId = editForm.dataset.taskId;
  try {
    await request(`/api/tasks/${encodeURIComponent(taskId)}`, { method: 'PUT', body: JSON.stringify({ title: data.get('title'), description: data.get('description'), priority: data.get('priority'), dueDate: data.get('dueDate') }) });
    editDialog.close();
    showMessage('Tarea actualizada.');
    await loadTasks();
  } catch (error) { showMessage(error.message, true); }
});
document.querySelector('#cancel-edit').addEventListener('click', () => editDialog.close());
