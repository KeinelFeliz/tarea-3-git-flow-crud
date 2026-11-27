# Gestor de tareas - Tarea 3

CRUD de tareas con Node.js y una interfaz web en español. No necesita dependencias externas.

## Requisitos

- Node.js 18 o posterior

## Uso local

```bash
npm start
```

Abre http://localhost:3000. Las tareas se guardan en `data/tasks.json`, creado al guardar la primera tarea.

## API

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | `/api/tasks` | Lista tareas |
| POST | `/api/tasks` | Crea una tarea (`title`, `description`) |
| PUT | `/api/tasks/:id` | Edita título, descripción o estado |
| DELETE | `/api/tasks/:id` | Elimina una tarea |

## Flujo Git

El ejercicio organiza cinco incrementos en ramas `feature/` o `hotfix/` y contempla PR hacia `dev/developer`, `qa` y `main`. Consulta `docs/flujo-git.md` para la bitácora de integración.
