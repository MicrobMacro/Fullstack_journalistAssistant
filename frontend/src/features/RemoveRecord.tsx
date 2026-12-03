import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import type { Entry, Kind } from '../entities/repository';

export default function RemoveRecord({ kind, item, onCancel, onRemove }: {
  kind: Kind; item: Entry; onCancel: () => void; onRemove: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function remove() {
    setBusy(true);
    setMessage('');
    try {
      await onRemove();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось удалить запись.');
      setBusy(false);
    }
  }

  return <Dialog open aria-labelledby="remove-title" onClose={busy ? undefined : onCancel}>
    <DialogTitle id="remove-title">Удалить запись?</DialogTitle>
    <DialogContent>
      {message && <Alert severity="error">{message}</Alert>}
      <p>Будет удалена запись «{item.title}».</p>
      {kind === 'investigations' && <p>Источники, связи, события и материалы дела тоже будут удалены.</p>}
      {kind === 'sources' && <p>Связи с этим источником тоже будут удалены.</p>}
    </DialogContent>
    <DialogActions>
      <Button onClick={onCancel} color="inherit" autoFocus disabled={busy}>Отмена</Button>
      <Button onClick={remove} variant="contained" disabled={busy}>{busy ? 'Удаляем…' : 'Удалить'}</Button>
    </DialogActions>
  </Dialog>;
}
