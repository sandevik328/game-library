import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createGame, updateGame, ApiError } from '../api/api';
import { GENRES, PLATFORMS, STATUSES } from '../constants';
import type { Game } from '../types';
import Cover from './Cover';
import Modal from './Modal';

interface GameFormProps {
  game: Game | null;
  onSaved: () => void;
  onClose: () => void;
}

type FieldErrors = Record<string, string>;

const CURRENT_YEAR = new Date().getFullYear();

export default function GameForm({ game, onSaved, onClose }: GameFormProps) {
  const [title, setTitle] = useState(game?.title ?? '');
  const [coverUrl, setCoverUrl] = useState(game?.coverUrl ?? '');
  const [genre, setGenre] = useState<string>(game?.genre ?? '');
  const [platform, setPlatform] = useState<string>(game?.platform ?? '');
  const [releaseYear, setReleaseYear] = useState(game ? String(game.releaseYear) : String(CURRENT_YEAR));
  const [status, setStatus] = useState<string>(game?.status ?? 'Planned');
  const [rating, setRating] = useState(game?.rating ? String(game.rating) : '');

  const [previewUrl, setPreviewUrl] = useState(game?.coverUrl ?? '');
  useEffect(() => {
    const timer = setTimeout(() => setPreviewUrl(coverUrl.trim()), 500);
    return () => clearTimeout(timer);
  }, [coverUrl]);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverMessage, setServerMessage] = useState('');
  const [saving, setSaving] = useState(false);

  function validate(): FieldErrors {
    const found: FieldErrors = {};
    const year = Number(releaseYear);

    if (!title.trim()) found.title = 'Title is required';
    else if (title.trim().length > 100) found.title = 'Title must be 100 characters or less';

    if (coverUrl.trim() && !/^https?:\/\/\S+$/i.test(coverUrl.trim())) {
      found.coverUrl = 'Cover must be a link that starts with http:// or https://';
    }

    if (!genre) found.genre = 'Please choose a genre';
    if (!platform) found.platform = 'Please choose a platform';

    if (!Number.isInteger(year) || year < 1970 || year > CURRENT_YEAR + 2) {
      found.releaseYear = `Release year must be between 1970 and ${CURRENT_YEAR + 2}`;
    }

    return found;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerMessage('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const data = {
      title: title.trim(),
      coverUrl: coverUrl.trim(),
      genre,
      platform,
      releaseYear: Number(releaseYear),
      status,
      rating: rating ? Number(rating) : null,
    };

    setSaving(true);
    try {
      if (game) await updateGame(game._id, data);
      else await createGame(data);
      onSaved();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.fieldErrors);
        setServerMessage(error.message);
      } else {
        setServerMessage('Something went wrong. Please try again.');
      }
      setSaving(false);
    }
  }

  const invalid = (field: string) => (errors[field] ? 'is-invalid' : '');
  const errorText = (field: string) => (errors[field] ? <div className="invalid-feedback">{errors[field]}</div> : null);

  return (
    <Modal title={game ? 'Edit game' : 'Add a new game'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          {serverMessage && Object.keys(errors).length === 0 && <div className="alert alert-danger">{serverMessage}</div>}

          <div className="row g-3">
            <div className="col-12">
              <label htmlFor="title" className="form-label">
                Title
              </label>
              <input id="title" className={`form-control ${invalid('title')}`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} autoFocus />
              {errorText('title')}
            </div>

            <div className="col-12">
              <label htmlFor="coverUrl" className="form-label">
                Cover image link <span className="text-secondary">(optional)</span>
              </label>
              <div className="d-flex gap-3 align-items-start">
                <div className="form-cover-preview">
                  <Cover url={previewUrl} title={title} />
                </div>
                <div className="flex-grow-1">
                  <input
                    id="coverUrl"
                    type="url"
                    className={`form-control ${invalid('coverUrl')}`}
                    placeholder="https://example.com/cover.jpg"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                  />
                  {errorText('coverUrl')}
                </div>
              </div>
            </div>

            <div className="col-sm-6">
              <label htmlFor="genre" className="form-label">
                Genre
              </label>
              <select id="genre" className={`form-select ${invalid('genre')}`} value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="">Choose a genre...</option>
                {GENRES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errorText('genre')}
            </div>

            <div className="col-sm-6">
              <label htmlFor="platform" className="form-label">
                Platform
              </label>
              <select id="platform" className={`form-select ${invalid('platform')}`} value={platform} onChange={(e) => setPlatform(e.target.value)}>
                <option value="">Choose a platform...</option>
                {PLATFORMS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errorText('platform')}
            </div>

            <div className="col-sm-4">
              <label htmlFor="releaseYear" className="form-label">
                Release year
              </label>
              <input id="releaseYear" type="number" className={`form-control ${invalid('releaseYear')}`} value={releaseYear} onChange={(e) => setReleaseYear(e.target.value)} />
              {errorText('releaseYear')}
            </div>

            <div className="col-sm-4">
              <label htmlFor="status" className="form-label">
                Status
              </label>
              <select id="status" className={`form-select ${invalid('status')}`} value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errorText('status')}
            </div>

            <div className="col-sm-4">
              <label htmlFor="rating" className="form-label">
                Rating <span className="text-secondary">(optional)</span>
              </label>
              <select id="rating" className={`form-select ${invalid('rating')}`} value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value="">Not rated</option>
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} / 10
                  </option>
                ))}
              </select>
              {errorText('rating')}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-accent" disabled={saving}>
            {saving ? 'Saving...' : game ? 'Save changes' : 'Add game'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
