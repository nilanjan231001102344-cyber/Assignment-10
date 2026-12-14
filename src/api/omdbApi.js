import { DEMO_MOVIES } from '../data/demoMovies';

const OMDB_BASE_URL = 'https://www.omdbapi.com/';

// In-memory cache to optimize repeated searches & movie detail lookups
const searchCache = new Map();
const detailCache = new Map();

export async function searchMovies({ query, page = 1, apiKey, signal, useDemo = false }) {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return { results: [], totalResults: 0, fromCache: false };
  }

  if (useDemo || !apiKey) {
    const matches = DEMO_MOVIES.filter((m) =>
      m.Title.toLowerCase().includes(cleanQuery.toLowerCase())
    );
    const pageSize = 10;
    const start = (page - 1) * pageSize;
    return {
      results: matches.slice(start, start + pageSize),
      totalResults: matches.length,
      fromCache: false,
      isDemo: true,
    };
  }

  const cacheKey = `${apiKey}::${cleanQuery.toLowerCase()}::${page}`;
  if (searchCache.has(cacheKey)) {
    return { ...searchCache.get(cacheKey), fromCache: true };
  }

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('s', cleanQuery);
  url.searchParams.set('page', String(page));

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) {
    throw new Error(`OMDb request failed with HTTP ${res.status}`);
  }
  const data = await res.json();

  if (data.Response === 'False') {
    if (data.Error === 'Movie not found!') {
      return { results: [], totalResults: 0, fromCache: false };
    }
    throw new Error(data.Error || 'Failed to fetch movies from OMDb.');
  }

  const payload = {
    results: data.Search || [],
    totalResults: Number(data.totalResults) || 0,
    fromCache: false,
  };
  searchCache.set(cacheKey, payload);
  return payload;
}

export async function getMovieDetails({ imdbID, apiKey, signal, useDemo = false }) {
  if (useDemo || !apiKey) {
    const found = DEMO_MOVIES.find((m) => m.imdbID === imdbID);
    if (!found) throw new Error('Movie details not found in demo dataset.');
    return found;
  }

  const cacheKey = `${apiKey}::${imdbID}`;
  if (detailCache.has(cacheKey)) {
    return detailCache.get(cacheKey);
  }

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('i', imdbID);
  url.searchParams.set('plot', 'full');

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) {
    throw new Error(`OMDb details failed with HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data.Response === 'False') {
    throw new Error(data.Error || 'Could not load movie details.');
  }

  detailCache.set(cacheKey, data);
  return data;
}
