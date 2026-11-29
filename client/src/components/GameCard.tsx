import Cover from './Cover';
import type { Game } from '../types';

interface GameCardProps {
  game: Game;
  onEdit: (game: Game) => void;
  onDelete: (game: Game) => void;
}

export default function GameCard({ game, onEdit, onDelete }: GameCardProps) {
  return (
    <div className="col">
      <article className="game-card h-100">
        <div className="game-card-cover">
          <Cover url={game.coverUrl} title={game.title} />
          <span className={`status-badge status-${game.status.toLowerCase()}`}>{game.status}</span>
          {game.rating !== null && (
            <span className="rating-badge" title={`Rating: ${game.rating} out of 10`}>
              ★ {game.rating}
            </span>
          )}
        </div>

        <div className="game-card-body">
          <h3 className="game-title" title={game.title}>
            {game.title}
          </h3>
          <p className="game-meta">
            {game.genre} · {game.releaseYear}
          </p>
          <p className="game-platform">{game.platform}</p>

          <div className="game-actions">
            <button type="button" className="btn btn-sm btn-outline-light" onClick={() => onEdit(game)} aria-label={`Edit ${game.title}`}>
              Edit
            </button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(game)} aria-label={`Delete ${game.title}`}>
              Delete
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
