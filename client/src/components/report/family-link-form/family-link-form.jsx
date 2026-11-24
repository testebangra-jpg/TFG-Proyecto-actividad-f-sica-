import { useState } from 'react';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { TextField } from '@/components/ui/text-field/text-field';
import { Toolbar } from '@/components/ui/toolbar/toolbar';
import { useLinkFamily } from '@/hooks/use-family';

export function FamilyLinkForm() {
  const [code, setCode] = useState('');
  const link = useLinkFamily();

  const handleSubmit = (event) => {
    event.preventDefault();
    link.mutate(code, { onSuccess: () => setCode('') });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Toolbar>
        <TextField label="Código de vinculación entregado por el centro" value={code} onChange={(event) => setCode(event.target.value)} />
        <Button type="submit" variant="secondary" disabled={link.isPending}>
          Vincular
        </Button>
      </Toolbar>
      {link.isError && <Alert variant="error">{link.error.message}</Alert>}
    </form>
  );
}
