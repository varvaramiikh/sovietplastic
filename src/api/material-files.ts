export function uploadMaterialFile(
  request: XMLHttpRequest,
  materialId: number,
  file: File,
  onProgress: (percent: number | null) => void,
) {
  return new Promise<void>((resolve, reject) => {
    request.open('POST', `/api/admin/materials/${materialId}/files?name=${encodeURIComponent(file.name)}`);
    request.upload.onprogress = event =>
      onProgress(event.lengthComputable ? Math.round((event.loaded / event.total) * 100) : null);
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) return resolve();
      let message: string | undefined;
      try { message = JSON.parse(request.responseText)?.message; } catch {}
      reject(new Error(message || 'Не удалось загрузить файл.'));
    };
    request.onerror = () => reject(new Error('Ошибка соединения при загрузке.'));
    request.onabort = () => reject(new Error('Загрузка отменена.'));
    request.send(file);
  });
}

export async function deleteMaterialFile(id: number) {
  const response = await fetch('/api/admin/material-files/' + id, { method: 'DELETE' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message);
}
