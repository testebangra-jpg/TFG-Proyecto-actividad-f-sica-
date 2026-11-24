export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  if (!filename) {
    window.open(url, '_blank');
    return;
  }
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
}
