import { AsyncLocalStorage } from 'async_hooks';

// Creamos una única instancia que será usada en toda la aplicación.
// Esta instancia gestionará un almacenamiento diferente para cada petición.
export const requestContext = new AsyncLocalStorage<Map<string, any>>();