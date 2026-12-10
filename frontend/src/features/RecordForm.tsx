import { useState, type FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { levels, statuses, type ConnectionEndpoints, type Source } from '../entities/data';
import type { Entry, Kind, Payload } from '../entities/repository';

type Props = {
  kind: Kind;
  item?: Entry;
  endpoints?: ConnectionEndpoints;
  sources: Source[];
  onCancel: () => void;
  onSave: (payload: Payload) => Promise<void>;
};

function initialValues(item?: Entry | ConnectionEndpoints): Record<string, string> {
  const values = { title: '', description: '', status: statuses[0], trust: levels[0], date: '', url: '', from_id: '', to_id: '' };
  if (!item) return values;
  return { ...values, ...Object.fromEntries(Object.entries(item).map(([field, value]) => [field, String(value)])) };
}

function validUrl(value: string) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export default function RecordForm({ kind, item, endpoints, sources, onCancel, onSave }: Props) {
  const [values, setValues] = useState(() => initialValues(item ?? endpoints));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const title = values.title.trim();
    const description = values.description.trim();
    const url = values.url.trim();
    const problems: Record<string, string> = {};
    if (!title) problems.title = 'Введите название.';
    if (kind === 'events' && !values.date) problems.date = 'Укажите дату.';
    if (kind === 'evidence' && !validUrl(url)) problems.url = 'Укажите действительную ссылку http:// или https://.';
    if (kind === 'connections') {
      if (!values.from_id) problems.from_id = 'Выберите источник.';
      if (!values.to_id || values.to_id === values.from_id) problems.to_id = 'Выберите другой источник.';
    }
    setErrors(problems);
    setFailure('');
    if (Object.keys(problems).length) return;

    const details = { title, description };
    let payload: Payload;
    switch (kind) {
      case 'investigations': payload = { ...details, status: values.status }; break;
      case 'sources': payload = { ...details, trust: values.trust }; break;
      case 'events': payload = { ...details, date: values.date }; break;
      case 'evidence': payload = { ...details, url }; break;
      case 'connections': payload = { title, from_id: Number(values.from_id), to_id: Number(values.to_id) }; break;
    }
    setBusy(true);
    try {
      await onSave(payload);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Не удалось сохранить запись.');
      setBusy(false);
    }
  }

  function field(name: string, label: string, options?: { value: string; label: string }[]) {
    const limit = { title: 160, description: 2000, url: 2083 }[name];
    return <TextField
      label={label}
      value={values[name]}
      type={name === 'date' ? 'date' : 'text'}
      multiline={name === 'description'}
      minRows={name === 'description' ? 3 : undefined}
      select={Boolean(options)}
      autoFocus={name === 'title'}
      disabled={busy}
      error={Boolean(errors[name])}
      helperText={errors[name]}
      onChange={(event) => {
        setValues({ ...values, [name]: event.target.value });
        setErrors({ ...errors, [name]: '' });
      }}
      slotProps={{ inputLabel: name === 'date' ? { shrink: true } : undefined, htmlInput: { maxLength: limit } }}
    >
      {options?.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
    </TextField>;
  }

  const sourceOptions = sources.map((source) => ({ value: String(source.id), label: source.title }));
  const options = (values: string[]) => values.map((value) => ({ value, label: value }));

  return <Dialog open onClose={busy ? undefined : onCancel} fullWidth maxWidth="sm" aria-labelledby="record-title">
    <form onSubmit={submit} noValidate>
      <DialogTitle id="record-title">{item ? 'Редактировать запись' : 'Новая запись'}</DialogTitle>
      <DialogContent className="form-fields">
        {failure && <Alert severity="error">{failure}</Alert>}
        {field('title', 'Название')}
        {kind !== 'connections' && field('description', 'Описание')}
        {kind === 'investigations' && field('status', 'Статус', options(statuses))}
        {kind === 'sources' && field('trust', 'Уровень доверия', options(levels))}
        {kind === 'events' && field('date', 'Дата')}
        {kind === 'evidence' && field('url', 'Ссылка')}
        {kind === 'connections' && <>
          {field('from_id', 'От источника', sourceOptions)}
          {field('to_id', 'К источнику', sourceOptions)}
        </>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} color="inherit" disabled={busy}>Отмена</Button>
        <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить'}</Button>
      </DialogActions>
    </form>
  </Dialog>;
}
