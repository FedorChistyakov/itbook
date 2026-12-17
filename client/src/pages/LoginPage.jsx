import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth.js';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const login = useAuth((s) => s.login);
  const token = useAuth((s) => s.token);
  const navigate = useNavigate();

  if (token) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setPending(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Ошибка входа');
    } finally {
      setPending(false);
    }
  }

  function fillDemo(demoEmail, demoPassword) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  }

  return (
    <main className="login-page">
      <section className="login-brand" aria-hidden="true">
        <div className="login-brand__logo">IB</div>
        <p className="login-brand__eyebrow">ИТ ХАБ · расписание аудиторий</p>
        <h2 className="login-brand__title">ITBook</h2>
        <p className="login-brand__text">
          Бронируйте аудитории и переговорные по часам: свободные слоты,
          окно в 14 дней и подтверждение в один клик.
        </p>
        <ul className="login-brand__list">
          <li><span>08–19</span> часовые слоты каждый день</li>
          <li><span>14</span> дней — окно бронирования</li>
          <li><span>409</span> защита от двойной брони на уровне БД</li>
        </ul>
      </section>

      <section className="login">
        <p className="eyebrow">ВХОД В СИСТЕМУ</p>
        <h1 className="login__title">С возвращением</h1>
        <p className="muted login__lead">Войдите, чтобы бронировать аудитории и видеть свои записи.</p>
        <form className="login__form" onSubmit={onSubmit}>
          <label>
            Email
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="user@ithub.local" />
          </label>
          <label>
            Пароль
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
          </label>
          {error && <p className="login__error" role="alert">{error}</p>}
          <button type="submit" disabled={pending}>{pending ? 'Вход…' : 'Войти'}</button>
        </form>
        <div className="login__demo">
          <p>Демо-учётки — нажмите, чтобы подставить:</p>
          <div className="login__demo-btns">
            <button type="button" className="secondary" onClick={() => fillDemo('user@ithub.local', 'user123')}>
              Пользователь
            </button>
            <button type="button" className="secondary" onClick={() => fillDemo('admin@ithub.local', 'admin123')}>
              Администратор
            </button>
          </div>
        </div>
        <p className="login__hint">
          Демо-учётки: admin@ithub.local / admin123 | user@ithub.local / user123
        </p>
      </section>
    </main>
  );
}
