import { localDatabase } from './db';

export const processSyncQueue = async () => {
  console.log("EJECUTANDO SYNC MANAGER...");
  
  if (!navigator.onLine) {
    return;
  }

  try {
    const queue = await localDatabase.syncQueue.toArray();
    console.log("ELEMENTOS EN COLA:", queue.length);
    
    if (queue.length === 0) return;

    for (const item of queue) {
      try {
        console.log("ENVIANDO PETICION A API:", item.url);
        
        const response = await fetch(item.url, {
          method: item.method,
          headers: item.headers,
          body: item.body
        });

        console.log("RESPUESTA API:", response.status);

        if (response.ok) {
          await localDatabase.syncQueue.delete(item.id);
          console.log("CITA ENVIADA Y BORRADA DE LA COLA LOCAL");
        }
      } catch (error) {
        console.error("ERROR FETCH:", error);
      }
    }
  } catch (error) {
    console.error("ERROR DEXIE:", error);
  }
};