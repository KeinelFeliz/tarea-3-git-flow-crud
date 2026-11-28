const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const port = Number(process.env.PORT || 3000);
const dataPath = path.join(__dirname, 'data', 'tasks.json');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8' };

function readTasks() {
  try { return JSON.parse(fs.readFileSync(dataPath, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}
function saveTasks(tasks) {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  fs.writeFileSync(dataPath, JSON.stringify(tasks, null, 2));
}
function send(response, status, body, type = 'application/json; charset=utf-8') {
  response.writeHead(status, { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' });
  response.end(typeof body === 'string' ? body : JSON.stringify(body));
}
function bodyOf(request) {
  return new Promise((resolve, reject) => {
    let raw = '';
    request.on('data', chunk => { raw += chunk; if (raw.length > 1_000_000) reject(new Error('Solicitud demasiado grande')); });
    request.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('JSON inválido')); } });
    request.on('error', reject);
  });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  if (request.method === 'OPTIONS') { response.writeHead(204, { 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }); return response.end(); }
  if (url.pathname.startsWith('/api/tasks')) {
    const tasks = readTasks();
    const id = decodeURIComponent(url.pathname.slice('/api/tasks'.length).replace(/^\//, ''));
    if (request.method === 'GET') return send(response, 200, tasks);
    if (request.method === 'POST') {
      try {
        const input = await bodyOf(request);
        const title = String(input.title || '').trim();
        if (!title) return send(response, 400, { error: 'El título es obligatorio.' });
        const priority = ['low', 'medium', 'high'].includes(input.priority) ? input.priority : 'medium';
        const task = { id: randomUUID(), title, description: String(input.description || '').trim(), priority, dueDate: input.dueDate || null, completed: false, createdAt: new Date().toISOString() };
        tasks.unshift(task); saveTasks(tasks); return send(response, 201, task);
      } catch (error) { return send(response, 400, { error: error.message }); }
    }
    const index = tasks.findIndex(task => task.id === id);
    if (index < 0) return send(response, 404, { error: 'Tarea no encontrada.' });
    if (request.method === 'PUT') {
      try {
        const input = await bodyOf(request);
        tasks[index] = { ...tasks[index], title: String(input.title ?? tasks[index].title).trim(), description: String(input.description ?? tasks[index].description).trim(), completed: input.completed ?? tasks[index].completed, priority: ['low', 'medium', 'high'].includes(input.priority) ? input.priority : (tasks[index].priority || 'medium'), dueDate: input.dueDate === undefined ? (tasks[index].dueDate || null) : (input.dueDate || null) };
        if (!tasks[index].title) return send(response, 400, { error: 'El título es obligatorio.' });
        saveTasks(tasks); return send(response, 200, tasks[index]);
      } catch (error) { return send(response, 400, { error: error.message }); }
    }
    if (request.method === 'DELETE') { tasks.splice(index, 1); saveTasks(tasks); return send(response, 200, { deleted: true }); }
    return send(response, 405, { error: 'Método no permitido.' });
  }
  if (request.method !== 'GET') return send(response, 405, { error: 'Método no permitido.' });
  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = path.resolve(__dirname, 'public', `.${requested}`);
  if (!filePath.startsWith(path.resolve(__dirname, 'public') + path.sep)) return send(response, 403, { error: 'Acceso denegado.' });
  fs.readFile(filePath, (error, content) => error ? send(response, 404, 'No encontrado', 'text/plain; charset=utf-8') : send(response, 200, content, mime[path.extname(filePath)] || 'application/octet-stream'));
});
server.listen(port, () => console.log(`CRUD disponible en http://localhost:${port}`));


