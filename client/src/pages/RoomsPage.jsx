import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useResource } from '../api/useResource.js';

function RoomFilters({ search, onSearch }) {
  return (
    <form className="toolbar" onSubmit={(event) => {
      event.preventDefault();
      const params = new URLSearchParams();
      for (const [key, value] of new FormData(event.currentTarget)) {
        if (value.trim()) params.set(key, value.trim());
      }
      onSearch(params);
    }}>
      <label>Название или описание<input name="q" maxLength={100} defaultValue={search.get('q') ?? ''} /></label>
      <label>Минимум мест<input name="capacity" type="number" min="0" defaultValue={search.get('capacity') ?? ''} /></label>
      <label>Этаж<input name="floor" type="number" min="0" defaultValue={search.get('floor') ?? ''} /></label>
      <button>Найти</button>
      <button type="button" className="secondary" onClick={() => onSearch(new URLSearchParams())}>Сбросить</button>
    </form>
  );
}

export function RoomsPage() {
  const [search, setSearch] = useSearchParams();
  const [reset, setReset] = useState(0);
  const rooms = useResource(`/api/rooms?${search}`);

  const totalSeats = rooms.data?.reduce((sum, room) => sum + room.capacity, 0) ?? 0;
  return (
    <section>
      <div className="hero">
        <div className="hero__text">
          <p className="eyebrow">РАСПИСАНИЕ ИТ ХАБА</p>
          <h1>Аудитории и переговорные</h1>
          <p className="muted">Найдите подходящую аудиторию и выберите свободное время.</p>
        </div>
        <dl className="hero__stats" aria-label="Краткая статистика каталога">
          <div><dt>Аудиторий</dt><dd>{rooms.data?.length ?? '—'}</dd></div>
          <div><dt>Мест всего</dt><dd>{rooms.data ? totalSeats : '—'}</dd></div>
          <div><dt>Слоты</dt><dd>08–19</dd></div>
        </dl>
      </div>
      <RoomFilters key={`${search}:${reset}`} search={search} onSearch={(params) => {
        setSearch(params);
        setReset((value) => value + 1);
      }} />
      {rooms.loading && <p role="status">Загрузка каталога…</p>}
      {rooms.error && <p role="alert">{rooms.error} <button onClick={rooms.reload}>Повторить</button></p>}
      {rooms.data?.length === 0 && <p className="empty">Аудитории не найдены. Попробуйте изменить фильтры.</p>}
      <ul className="rooms">
        {rooms.data?.map((room) => (
          <li key={room.id} className="rooms__item">
            {room.photoUrl
              ? <img className="rooms__photo" src={room.photoUrl} alt={room.name} loading="lazy" />
              : <div className="rooms__photo rooms__placeholder" aria-hidden="true"><span>{room.name}</span><small>ИТ ХАБ</small></div>}
            <div className="rooms__details">
              <h2>{room.name}</h2>
              <p className="rooms__meta">
                <span className="chip">Этаж: {room.floor}</span>
                <span className="chip">Мест: {room.capacity}</span>
              </p>
              {room.description && <p>{room.description}</p>}
              <Link className="rooms__link" to={`/rooms/${room.id}`}>Открыть расписание →</Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
