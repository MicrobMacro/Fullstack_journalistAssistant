import { useState, type FormEvent } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { Heart, KeyRound, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthPage({ register = false, onSubmit }: {
  register?: boolean; onSubmit: (email: string, password: string, register: boolean) => Promise<void>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const cleanEmail = email.trim();
    const problems = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ? '' : 'Введите действительный адрес почты.',
      password: password.length >= 8 ? '' : 'Введите хотя бы 8 символов.',
    };
    setFieldErrors(problems);
    setError('');
    if (problems.email || problems.password) return;

    setBusy(true);
    try {
      await onSubmit(cleanEmail, password, register);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Не удалось войти.');
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <div className="auth-card">
      <section className="auth-banner">
        <div className="brand"><span className="brand-mark"><Heart size={23} strokeWidth={3} /></span><span>ФАКТУРА<small>Ассистент журналиста</small></span></div>
        <div className="auth-heart"><Heart /><span>{register ? <UserPlus /> : <KeyRound />}</span></div>
      </section>
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>{register ? 'Регистрация' : 'Вход в редакцию'}</h1>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField autoFocus label="Электронная почта" type="email" autoComplete="email" value={email}
          disabled={busy} onChange={(event) => setEmail(event.target.value)} error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email} slotProps={{ htmlInput: { maxLength: 254 } }} />
        <TextField label="Пароль" type="password" autoComplete={register ? 'new-password' : 'current-password'}
          value={password} disabled={busy} onChange={(event) => setPassword(event.target.value)}
          error={Boolean(fieldErrors.password)} helperText={fieldErrors.password} slotProps={{ htmlInput: { maxLength: 128 } }} />
        <Button type="submit" variant="contained" disabled={busy}>
          {busy ? 'Подождите…' : register ? 'Создать аккаунт' : 'Войти'}
        </Button>
        <Link to={register ? '/login' : '/register'}>{register ? 'Уже есть аккаунт? Войти' : 'Зарегистрироваться'}</Link>
      </form>
    </div>
  </main>;
}
