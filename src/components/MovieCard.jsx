import { Heart, Film } from 'lucide-react';

export default function MovieCard({ movie, isFavorite, onToggleFavorite, onSelect }) {
  const hasPoster = movie.Poster && movie.Poster !== 'N/A';

  return (
    <article className="movie-card">
      <div className="poster-wrap" onClick={() => onSelect(movie.imdbID)}>
        {hasPoster ? (
          <img
            src={movie.Poster}
            alt={`${movie.Title} poster`}
            className="poster-img"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="poster-fallback">
            <Film size={40} />
            <span>No Poster</span>
          </div>
        )}
        <span className="year-pill">{movie.Year}</span>
      </div>

      <div className="movie-card-body">
        <h3 className="movie-title" onClick={() => onSelect(movie.imdbID)}>
          {movie.Title}
        </h3>
        <div className="movie-card-footer">
          <span className="type-badge">{movie.Type || 'movie'}</span>
          <div className="card-actions">
            <button
              type="button"
              className={`fav-btn ${isFavorite ? 'active' : ''}`}
              onClick={() => onToggleFavorite(movie)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="btn-small"
              onClick={() => onSelect(movie.imdbID)}
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
