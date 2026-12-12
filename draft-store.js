const databaseName = 'winter-tree-' + new URL('./', location.href).pathname;
function openDb() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(databaseName,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('draft');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
export async function readDraft() {
  try {
    const db=await openDb();
    return await new Promise((resolve,reject)=>{
      const request=db.transaction('draft').objectStore('draft').get('mine');
      request.onsuccess=()=>{db.close();resolve(request.result)};
      request.onerror=()=>{db.close();reject(request.error)};
    });
  } catch { return null; }
}
export async function saveDraft(value) {
  const db=await openDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('draft','readwrite');
    tx.objectStore('draft').put(value,'mine');
    tx.oncomplete=()=>{db.close();resolve()};
    tx.onabort=()=>{db.close();reject(tx.error||Error('浏览器存储空间不足'))};
  });
}
