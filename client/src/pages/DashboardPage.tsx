import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, getStats } from '../api/api';
import Cover from '../components/Cover';
import { STATUSES } from '../constants';
import { useAuth } from '../context/AuthContext';
import type { CountItem, Game, Stats } from '../types';

function BarList({ title, items }: { title: string; items: CountItem[] }) {
  const max = items.length > 0 ? items[0].count : 1;

  return (
    <div className="panel h-100">
      <h2 className="panel-title">{title}</h2>
      {items.length === 0 && <p className="text-secondary mb-0">No data yet.</p>}
      {items.slice(0, 6).map((item) => (
        <div key={item.name} className="bar-row">
          <div className="d-flex justify-content-between small mb-1">
            <span>{item.name}</span>
            <span className="text-secondary">{item.count}</span>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }}></div>
          </div>
        </div>
      ))}
    </div>
  );
}

function GameList({ title, games, showRating }: { title: string; games: Game[]; showRating: boolean }) {
  return (
    <div className="panel h-100">
      <h2 className="panel-title">{title}</h2>
      {games.length === 0 && <p className="text-secondary mb-0">No games yet.</p>}
      {games.map((game) => (
        <div key={game._id} className="mini-game">
          <Cover url={game.coverUrl} title={game.title} className="mini-cover" />
          <div className="flex-grow-1 text-truncate">
            <div className="fw-semibold text-truncate">{game.title}</div>
            <div className="small text-secondary">
              {game.genre} · {game.platform}
            </div>
          </div>
          {showRating && game.rating !== null ? <span className="rating-pill">★ {game.rating}</span> : <span className={`status-pill status-${game.status.toLowerCase()}`}>{game.status}</span>}
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load statistics'));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;

  if (!stats) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-info" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (stats.totalGames === 0) {
    return (
      <div className="empty-state">
        <h1 className="h3">Welcome, {user?.name}!</h1>
        <p className="text-secondary">Your library is empty. Add your first game to see statistics here.</p>
        <Link to="/library" className="btn btn-accent">
          Go to My Games
        </Link>
      </div>
    );
  }

  const completedPercent = Math.round((stats.byStatus.Completed / stats.totalGames) * 100);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h2 mb-1">Dashboard</h1>
          <p className="text-secondary mb-0">Welcome back, {user?.name}. Here is your collection at a glance.</p>
        </div>
        <Link to="/library" className="btn btn-accent">
          Open My Games
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="stat-tile">
            <div className="stat-label">Total games</div>
            <div className="stat-value">{stats.totalGames}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-tile">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{completedPercent}%</div>
            <div className="stat-note">
              {stats.byStatus.Completed} of {stats.totalGames} games
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-tile">
            <div className="stat-label">Average rating</div>
            <div className="stat-value">{stats.averageRating !== null ? `★ ${stats.averageRating}` : '-'}</div>
            <div className="stat-note">{stats.ratedCount} rated</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-tile">
            <div className="stat-label">Favorite genre</div>
            <div className="stat-value stat-value-text">{stats.favoriteGenre ?? '-'}</div>
          </div>
        </div>
      </div>

      <div className="panel mb-4">
        <h2 className="panel-title">Games by status</h2>
        <div className="status-stack mb-3">
          {STATUSES.map((status) =>
            stats.byStatus[status] > 0 ? (
              <div key={status} className={`status-segment status-${status.toLowerCase()}`} style={{ width: `${(stats.byStatus[status] / stats.totalGames) * 100}%` }} title={`${status}: ${stats.byStatus[status]}`}></div>
            ) : null
          )}
        </div>
        <div className="row g-3">
          {STATUSES.map((status) => (
            <div key={status} className="col-6 col-md-3">
              <div className="status-count">
                <span className={`status-dot status-${status.toLowerCase()}`}></span>
                <span className="text-secondary">{status}</span>
                <strong className="ms-auto">{stats.byStatus[status]}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <BarList title="Top genres" items={stats.byGenre} />
        </div>
        <div className="col-md-6">
          <BarList title="Top platforms" items={stats.byPlatform} />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <GameList title="Top rated" games={stats.topRated} showRating={true} />
        </div>
        <div className="col-lg-6">
          <GameList title="Recently added" games={stats.recentlyAdded} showRating={false} />
        </div>
      </div>
    </>
  );
}
