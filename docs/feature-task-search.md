# Incremento: búsqueda y filtros

La rama `feature/task-search` añade la búsqueda por texto y los filtros por estado al gestor. Este registro acompaña la integración del incremento en las ramas de desarrollo, control de calidad y entrega final.

## Alcance

- Localizar tareas por título o descripción.
- Filtrar la lista por estado sin perder las operaciones CRUD.
- Mantener una interfaz clara cuando no hay coincidencias.

## Revisión manual

1. Crear tareas con títulos y descripciones diferentes.
2. Buscar palabras presentes en ambos campos.
3. Cambiar entre pendientes, completadas y todas.
4. Editar o eliminar una tarea después de aplicar un filtro.
