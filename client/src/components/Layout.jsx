import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth.js';

function initials(user) {
  const src = user?.name || user?.email || 'IT';
  return src.replace('@ithub.local', '').slice(0, 2).toUpperCase();
}

export function Layout() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  return (
    <div className="layout">
      <aside className="sidebar-wrap">
        <div className="brand">
          <span className="brand__logo" aria-hidden="true">IB</span>
          <span className="brand__text">
            <strong>ITBook</strong>
            <small>ИТ ХАБ · бронирование</small>
          </span>
        </div>

        <nav className="sidebar" aria-label="Разделы ITBook">
          <NavLink to="/" end>
            <span className="nav__icon" aria-hidden="true">▦</span> Аудитории
          </NavLink>
          <NavLink to="/my">
            <span className="nav__icon" aria-hidden="true">◷</span> Мои брони
          </NavLink>
          {user?.role === 'admin' && <>
            <p className="nav__group">Администрирование</p>
            <NavLink to="/admin/rooms">
              <span className="nav__icon" aria-hidden="true">✎</span> Управление аудиториями
            </NavLink>
            <NavLink to="/admin/bookings">
              <span className="nav__icon" aria-hidden="true">≣</span> Все брони
            </NavLink>
          </>}
        </nav>

        <div className="sidebar__foot">
          <div className="user-chip">
            <span className="user-chip__avatar" aria-hidden="true">{initials(user)}</span>
            <span className="user-chip__meta">
              <strong>{user?.name || user?.email}</strong>
              <small>{user?.email} · {user?.role === 'admin' ? 'администратор' : 'пользователь'}</small>
            </span>
          </div>
          <p className="sidebar__hint">Слоты: 08:00–19:00 · окно бронирования — 14 дней</p>
        </div>
      </aside>

      <div className="layout__main">
        <header className="header">
          <span className="header__title">ITBook - бронирование аудиторий ИТ ХАБ</span>
          <span className="header__user">{user?.email} ({user?.role})</span>
          <button className="header__logout" onClick={() => { logout(); navigate('/login'); }}>
            Выйти
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
        <footer className="footer">
          <span>ITBook · учебная практика ПМ.05 / ПМ.08</span>
          <span>Клиент: localhost:3337</span>
        </footer>
      </div>
    </div>
  );
}
