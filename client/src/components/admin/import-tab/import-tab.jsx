import { useState } from 'react';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { HelpText } from '@/components/ui/help-text/help-text';
import { useFlashMessage } from '@/hooks/use-flash-message';
import { useImportCsv } from '@/hooks/use-import';

export function ImportTab() {
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState(null);
  const importMut = useImportCsv();
  const { flash, success, error } = useFlashMessage();

  const handleFile = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      setCsvText(text);
      const lines = text.trim().split('\n');
      setPreview({ headers: lines[0], rows: lines.length - 1 });
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    try {
      const result = await importMut.mutateAsync(csvText);
      success(`Importados: ${result.importados}. Rechazados: ${result.rechazados.length}.`);
      if (result.rechazados.length > 0) {
        setCsvText('');
        setPreview({ ...preview, rechazados: result.rechazados });
      } else {
        setCsvText('');
        setPreview(null);
      }
    } catch (e) {
      error(e);
    }
  };

  return (
    <>
      <HelpText>
        Sube un fichero CSV con las cabeceras: <strong>idI, prueba, valor, fecha</strong> (y opcionalmente <em>observacion</em>). Los datos
        se importan como mediciones asociadas a los escolares existentes.
      </HelpText>
      <div>
        <input type="file" accept=".csv,text/csv" onChange={handleFile} />
      </div>
      {preview && (
        <p>
          <strong>{preview.rows}</strong> filas detectadas en el CSV.
        </p>
      )}
      {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
      {preview?.rechazados?.length > 0 && (
        <details>
          <summary>{preview.rechazados.length} filas rechazadas</summary>
          <ul>
            {preview.rechazados.map((r) => (
              <li key={r.linea}>
                Línea {r.linea}: {r.error}
              </li>
            ))}
          </ul>
        </details>
      )}
      <div>
        <Button onClick={handleImport} disabled={!csvText || importMut.isPending}>
          {importMut.isPending ? 'Importando...' : 'Importar CSV'}
        </Button>
      </div>
    </>
  );
}
