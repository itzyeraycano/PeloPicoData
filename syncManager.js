import { localDatabase } from './db';

export const processSyncQueue = async () => {
  console.log("Iniciando proceso de sincronizacion...");
  
  if (!navigator.onLine) {
    return;
  }

  try {
    const queue = await localDatabase.syncQueue.toArray();
    
    if (queue.length === 0) return;

    for (const item of queue) {
      try {
        const response = await fetch(item.url, {
          method: item.method,
          headers: item.headers,
          body: item.body
        });

        if (response.ok) {
          await localDatabase.syncQueue.delete(item.id);
          console.log("Sincronizacion completada con exito.");
        } else {
          console.error(response.status);
        }
      } catch (error) {
        console.error(error);
      }
    }
  } catch (error) {
    console.error(error);
  }
};