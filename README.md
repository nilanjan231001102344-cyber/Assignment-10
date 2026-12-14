# Assignment 10 — Movie Search Application

Movie Search SPA built with React, OMDb API, debounced search, `AbortController`, in-memory query caching, pagination, and `localStorage` favorites.

## Features
- Debounced search input (`useDebounce`) + request cancellation (`AbortController`) + in-memory cache
- Poster display with graceful fallback
- Full movie details modal with IMDb, Rotten Tomatoes, and Metacritic ratings
- Pagination (10 results per page from OMDb)
- Add/remove Favorites persisted in `localStorage` and selectable to view details
- Optional built-in demo dataset when no OMDb API key is provided

## Run Locally
```bash
npm install
npm run dev
```
Set `VITE_OMDB_API_KEY` in `.env` or paste your free OMDb API key directly in the top bar.
