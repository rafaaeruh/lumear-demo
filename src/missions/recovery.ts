/** One immutable recovery point before the first normalization of an existing profile.
 * Runs in the caller's transaction: a failed copy aborts the profile update too.
 * PDFs retain their original Blob/File bytes, including unpublished materials.
 */
export const recoveryKey = 'recovery.before-universe-v2';
export function preserveProfile(tx: IDBTransaction, profile: unknown) {
  if (!profile) return;
  const content = tx.objectStore('content');
  const previous = content.get(recoveryKey);
  previous.onsuccess = () => {
    if (previous.result) return;
    const local: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('lumear.')) local[key] = localStorage.getItem(key)!;
    }
    const materials: {key: IDBValidKey, value: unknown}[] = [];
    const cursor = tx.objectStore('pdf').openCursor();
    cursor.onsuccess = () => {
      const entry = cursor.result;
      if (entry) {
        materials.push({key: entry.key, value: entry.value});
        entry.continue();
      } else {
        content.add({schema: 1, created: Date.now(), profile, local, materials}, recoveryKey);
      }
    };
  };
}
