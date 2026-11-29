import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, deleteGame, getGames } from '../api/api';
import GameCard from '../components/GameCard';
import GameForm from '../components/GameForm';
import Modal from '../components/Modal';
import { GENRES, PLATFORMS, SORT_OPTIONS, STATUSES } from '../constants';
import type { Game, GameFilters } from '../types';

const DEFAULT_FILTERS: GameFilters = { search: '', genre: '', platform: '', status: '', sort: 'newest' };

export default function LibraryPage() {
  const [filters, setFilters] = useState<GameFilters>(DEFAULT_FILTERS);
  const [searchText, setSearchText] = useState('');

  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [gameToEdit, setGameToEdit] = useState<Game | null>(null);
  const [gameToDelete, setGameToDelete] = useState<Game | null>(null);
  const [deleting, setDeleting] = useState(false);

  const latestRequest = useRef(0);

  const loadGames = useCallback(async () => {
    const requestNumber = ++latestRequest.current;
    try {
      const result = await getGames(filters);
      if (requestNumber !== latestRequest.current) return;
      setGames(result);
      setError('');
    } catch (err) {
      if (requestNumber !== latestRequest.current) return;
      setError(err instanceof ApiError ? err.message : 'Could not load games');
    } finally {
      if (requestNumber === latestRequest.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchText.trim();
      setFilters((current) => (current.search === search ? current : { ...current, search }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  function changeFilter(name: keyof GameFilters, value: string) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function clearFilters() {
    setSearchText('');
    setFilters(DEFAULT_FILTERS);
  }

  function openAddForm() {
    setGameToEdit(null);
    setShowForm(true);
  }

  function openEditForm(game: Game) {
    setGameToEdit(game);
    setShowForm(true);
  }

  const closeForm = useCallback(() => setShowForm(false), []);
  const closeDeleteDialog = useCallback(() => setGameToDelete(null), []);

  function handleSaved() {
    setShowForm(false);
    loadGames();
  }

  async function handleDelete() {
    if (!gameToDelete) return;

    setDeleting(true);
    try {
      await deleteGame(gameToDelete._id);
      setGameToDelete(null);
      await loadGames();
    } catch (err) {
      setGameToDelete(null);
      await loadGames();
      setError(err instanceof ApiError ? err.message : 'Could not delete the game');
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = filters.search !== '' || filters.genre !== '' || filters.platform !== '' || filters.status !== '' || filters.sort !== 'newest';

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h2 mb-1">My Games</h1>
          <p className="text-secondary mb-0">Search, filter and sort your collection.</p>
        </div>
        <button type="button" className="btn btn-accent" onClick={openAddForm}>
          + Add game
        </button>
      </div>

      <div className="panel filter-bar mb-4">
        <div className="row g-2">
          <div className="col-12 col-lg-4">
            <input type="search" className="form-control" placeholder="Search by title..." aria-label="Search by title" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <select className="form-select" aria-label="Filter by genre" value={filters.genre} onChange={(e) => changeFilter('genre', e.target.value)}>
              <option value="">All genres</option>
              {GENRES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <select className="form-select" aria-label="Filter by platform" value={filters.platform} onChange={(e) => changeFilter('platform', e.target.value)}>
              <option value="">All platforms</option>
              {PLATFORMS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <select className="form-select" aria-label="Filter by status" value={filters.status} onChange={(e) => changeFilter('status', e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <select className="form-select" aria-label="Sort games" value={filters.sort} onChange={(e) => changeFilter('sort', e.target.value)}>
              {SORT_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <span className="text-secondary small">
            {loading ? 'Loading...' : `${games.length} ${games.length === 1 ? 'game' : 'games'}`}
          </span>
          {hasFilters && (
            <button type="button" className="btn btn-sm btn-link text-info p-0" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading && (
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border text-info" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {!loading && !error && games.length === 0 && (
        <div className="empty-state">
          {hasFilters ? (
            <>
              <h2 className="h4">No games found</h2>
              <p className="text-secondary">Try a different search or clear the filters.</p>
              <button type="button" className="btn btn-outline-light" onClick={clearFilters}>
                Clear filters
              </button>
            </>
          ) : (
            <>
              <h2 className="h4">Your library is empty</h2>
              <p className="text-secondary">Add your first game to start your collection.</p>
              <button type="button" className="btn btn-accent" onClick={openAddForm}>
                + Add game
              </button>
            </>
          )}
        </div>
      )}

      {!loading && games.length > 0 && (
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3 g-md-4">
          {games.map((game) => (
            <GameCard key={game._id} game={game} onEdit={openEditForm} onDelete={setGameToDelete} />
          ))}
        </div>
      )}

      {showForm && <GameForm game={gameToEdit} onSaved={handleSaved} onClose={closeForm} />}

      {gameToDelete && (
        <Modal title="Delete game" onClose={closeDeleteDialog}>
          <div className="modal-body text-break">
            Are you sure you want to delete <strong>{gameToDelete.title}</strong>? This cannot be undone.
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={closeDeleteDialog} disabled={deleting}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
