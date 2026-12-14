import { X, Star, Heart, Clock, Award } from 'lucide-react';

export default function MovieDetailsModal({
  movie,
  loading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        {loading ? (
          <div className="modal-state">
            <div className="spinner" />
            <p>Fetching full movie details &amp; ratings...</p>
          </div>
        ) : error ? (
          <div className="modal-state">
            <p className="error-text">{error}</p>
          </div>
        ) : movie ? (
          <div className="details-layout">
            <div className="details-poster">
              {movie.Poster && movie.Poster !== 'N/A' ? (
                <img src={movie.Poster} alt={movie.Title} />
              ) : (
                <div className="poster-fallback large">No Poster Available</div>
              )}
            </div>

            <div className="details-content">
              <div className="details-header">
                <h2>
                  {movie.Title} <span>({movie.Year})</span>
                </h2>
                <button
                  type="button"
                  className={`btn-fav-outline ${isFavorite ? 'active' : ''}`}
                  onClick={() => onToggleFavorite(movie)}
                >
                  <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                  {isFavorite ? 'Favorited' : 'Add to Favorites'}
                </button>
              </div>

              <div className="chips-row">
                {movie.Rated && movie.Rated !== 'N/A' && <span className="chip">{movie.Rated}</span>}
                {movie.Runtime && movie.Runtime !== 'N/A' && (
                  <span className="chip">
                    <Clock size={13} /> {movie.Runtime}
                  </span>
                )}
                {movie.Genre && <span className="chip">{movie.Genre}</span>}
              </div>

              <div className="ratings-grid">
                <div className="rating-box highlight">
                  <div className="rating-label">
                    <Star size={14} fill="currentColor" /> IMDb Rating
                  </div>
                  <div className="rating-value">{movie.imdbRating || 'N/A'} / 10</div>
                </div>
                {(movie.Ratings || []).map((r) => (
                  <div key={r.Source} className="rating-box">
                    <div className="rating-label">{r.Source}</div>
                    <div className="rating-value">{r.Value}</div>
                  </div>
                ))}
              </div>

              <p className="plot-text">{movie.Plot}</p>

              <div className="meta-list">
                <div>
                  <strong>Director:</strong> {movie.Director}
                </div>
                <div>
                  <strong>Actors:</strong> {movie.Actors}
                </div>
                {movie.Released && movie.Released !== 'N/A' && (
                  <div>
                    <strong>Released:</strong> {movie.Released}
                  </div>
                )}
                {movie.Awards && movie.Awards !== 'N/A' && (
                  <div className="awards-row">
                    <Award size={15} /> {movie.Awards}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
