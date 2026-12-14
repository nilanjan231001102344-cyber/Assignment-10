import { useEffect, useMemo, useState } from 'react';
import { Search, Heart, Film, KeyRound, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useDebounce } from './hooks/useDebounce';
import { getMovieDetails, searchMovies } from './api/omdbApi';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';

const FAVORITES_KEY = 'omdb_movie_favorites_v1';
const API_KEY_STORAGE = 'omdb_api_key_v1';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [query, setQuery] = useState('Inception');
  const debouncedQuery = useDebounce(query, 450);

  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(API_KEY_STORAGE) || import.meta.env.VITE_OMDB_API_KEY || ''
  );
  const [useDemoMode, setUseDemoMode] = useState(() => !(localStorage.getItem(API_KEY_STORAGE) || import.meta.env.VITE_OMDB_API_KEY));

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [error, setError] = useState('');

  const [favorites, setFavorites] = useState(loadFavorites);
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'favorites'

  const [selectedImdbId, setSelectedImdbId] = useState(null);
  const [detailsMovie, setDetailsMovie] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (apiKey.trim()) {
      localStorage.setItem(API_KEY_STORAGE, apiKey.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  }, [apiKey]);

  // Reset to page 1 when search text changes
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery]);

  // Debounced + AbortController-protected OMDb search
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setMovies([]);
      setTotalResults(0);
      setError('');
      return;
    }

    const controller = new AbortController();
    let ignore = false;

    async function runSearch() {
      setLoading(true);
      setError('');
      try {
        const res = await searchMovies({
          query: debouncedQuery,
          page,
          apiKey: apiKey.trim(),
          signal: controller.signal,
          useDemo: useDemoMode || !apiKey.trim(),
        });
        if (!ignore) {
          setMovies(res.results);
          setTotalResults(res.totalResults);
          setFromCache(Boolean(res.fromCache));
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !ignore) {
          setError(err.message || 'Search failed.');
          setMovies([]);
          setTotalResults(0);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    runSearch();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [debouncedQuery, page, apiKey, useDemoMode]);

  const handleOpenDetails = async (imdbID) => {
    setSelectedImdbId(imdbID);
    setDetailsLoading(true);
    setDetailsError('');
    setDetailsMovie(null);
    try {
      const data = await getMovieDetails({
        imdbID,
        apiKey: apiKey.trim(),
        useDemo: useDemoMode || !apiKey.trim(),
      });
      setDetailsMovie(data);
    } catch (err) {
      setDetailsError(err.message || 'Could not load details.');
    } finally {
      setDetailsLoading(false);
    }
  };

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.imdbID)), [favorites]);

  const toggleFavorite = (movie) => {
    setFavorites((prev) => {
      const exists = prev.some((m) => m.imdbID === movie.imdbID);
      if (exists) return prev.filter((m) => m.imdbID !== movie.imdbID);
      return [
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Type: movie.Type,
          Poster: movie.Poster,
        },
        ...prev,
      ];
    });
  };

  const totalPages = Math.max(1, Math.ceil(totalResults / 10));
  const displayedMovies = activeTab === 'favorites' ? favorites : movies;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <Film size={28} color="#f59e0b" />
          <div>
            <h1>CineFind — Movie Search</h1>
            <p>Debounced OMDb API search, pagination, ratings, details &amp; favorites</p>
          </div>
        </div>

        <div className="tab-switch">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
            onClick={() => setActiveTab('search')}
          >
            Search Results
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            <Heart size={15} />
            Favorites ({favorites.length})
          </button>
        </div>
      </header>

      <section className="api-bar">
        <div className="api-key-group">
          <KeyRound size={16} />
          <input
            type="text"
            className="api-input"
            placeholder="Enter OMDb API Key (free at omdbapi.com)..."
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              if (e.target.value.trim()) setUseDemoMode(false);
            }}
          />
        </div>
        <label className="demo-toggle">
          <input
            type="checkbox"
            checked={useDemoMode || !apiKey.trim()}
            onChange={(e) => setUseDemoMode(e.target.checked)}
          />
          <span>
            <Sparkles size={14} /> Built-in Demo Dataset {!apiKey.trim() ? '(no key entered)' : ''}
          </span>
        </label>
      </section>

      {activeTab === 'search' && (
        <section className="search-section">
          <div className="search-box">
            <Search size={19} className="search-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search movies by title (e.g., Inception, Matrix, Dark Knight)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query !== debouncedQuery && <span className="debounce-tag">Debouncing...</span>}
            {fromCache && !loading && <span className="cache-tag">Cached</span>}
          </div>

          {totalResults > 0 && !loading && (
            <p className="results-meta">
              Found <strong>{totalResults}</strong> results for &ldquo;{debouncedQuery}&rdquo; — Page{' '}
              {page} of {totalPages}
            </p>
          )}
        </section>
      )}

      {activeTab === 'favorites' && (
        <section className="favorites-banner">
          <h2>Your Favorite Movies ({favorites.length})</h2>
          <p>Select any movie below to view full plot, cast, and ratings.</p>
        </section>
      )}

      {error && activeTab === 'search' && <div className="error-banner">{error}</div>}

      {loading && activeTab === 'search' ? (
        <div className="state-center">
          <div className="spinner" />
          <p>Searching OMDb...</p>
        </div>
      ) : displayedMovies.length === 0 ? (
        <div className="state-center">
          <Film size={40} color="#64748b" />
          <h3>
            {activeTab === 'favorites'
              ? 'No favorites saved yet'
              : debouncedQuery.trim()
              ? `No movies found for "${debouncedQuery}"`
              : 'Type a movie title to start searching'}
          </h3>
        </div>
      ) : (
        <>
          <div className="movies-grid">
            {displayedMovies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isFavorite={favoriteIds.has(movie.imdbID)}
                onToggleFavorite={toggleFavorite}
                onSelect={handleOpenDetails}
              />
            ))}
          </div>

          {activeTab === 'search' && totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button
                type="button"
                className="page-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span className="page-info">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </>
      )}

      {selectedImdbId && (
        <MovieDetailsModal
          movie={detailsMovie}
          loading={detailsLoading}
          error={detailsError}
          isFavorite={favoriteIds.has(selectedImdbId)}
          onToggleFavorite={toggleFavorite}
          onClose={() => {
            setSelectedImdbId(null);
            setDetailsMovie(null);
          }}
        />
      )}
    </div>
  );
}
