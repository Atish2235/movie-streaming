const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = import.meta.env.VITE_BASE_URL || 'https://www.omdbapi.com';

const TMDB_GENRE_MAP = {
  '28': 'Action',
  '12': 'Adventure',
  '16': 'Animation',
  '35': 'Comedy',
  '80': 'Crime',
  '99': 'Documentary',
  '18': 'Drama',
  '10751': 'Family',
  '14': 'Fantasy',
  '36': 'History',
  '27': 'Horror',
  '10402': 'Music',
  '9648': 'Mystery',
  '10749': 'Romance',
  '878': 'Sci-Fi',
  '10770': 'TV Movie',
  '53': 'Thriller',
  '10752': 'War',
  '37': 'Western',
  '10759': 'Action',
  '10762': 'Kids',
  '10763': 'News',
  '10764': 'Reality',
  '10765': 'Sci-Fi',
  '10766': 'Soap',
  '10767': 'Talk',
  '10768': 'War',
};

const mapType = (type) => {
  if (type === 'tv') return 'series';
  if (type === 'movie' || type === 'series' || type === 'episode') return type;
  return undefined;
};

const asDate = (year = '') => (/^\d{4}$/.test(year) ? `${year}-01-01` : '');
const asGenres = (genreText = '') =>
  genreText && genreText !== 'N/A'
    ? genreText.split(',').map((name, idx) => ({ id: idx + 1, name: name.trim() }))
    : [];

const toListItem = (item = {}) => ({
  ...item,
  id: item.imdbID,
  title: item.Title,
  name: item.Title,
  poster_path: item.Poster && item.Poster !== 'N/A' ? item.Poster : null,
  backdrop_path: item.Poster && item.Poster !== 'N/A' ? item.Poster : null,
  release_date: asDate(item.Year),
  first_air_date: asDate(item.Year),
  media_type: item.Type === 'series' ? 'tv' : item.Type,
});

const toDetails = (item = {}, fallbackType = 'movie') => ({
  ...item,
  id: item.imdbID,
  title: item.Title,
  name: item.Title,
  overview: item.Plot && item.Plot !== 'N/A' ? item.Plot : '',
  poster_path: item.Poster && item.Poster !== 'N/A' ? item.Poster : null,
  backdrop_path: item.Poster && item.Poster !== 'N/A' ? item.Poster : null,
  release_date: asDate(item.Year),
  first_air_date: asDate(item.Year),
  genres: asGenres(item.Genre),
  media_type: item.Type === 'series' ? 'tv' : item.Type || fallbackType,
});

const isNoResult = (error) => /not found/i.test(error?.message || '');

const omdbFetch = async (params = {}) => {
  if (!API_KEY) throw new Error('Missing VITE_OMDB_API_KEY in .env');

  const url = new URL(BASE_URL);
  url.searchParams.set('apikey', API_KEY);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

  const data = await response.json();
  if (data.Response === 'False') throw new Error(data.Error || 'OMDb request failed');

  return data;
};

const resolveGenreQuery = (genreId) => {
  const raw = String(genreId ?? '').trim();
  if (!raw) return '';
  return TMDB_GENRE_MAP[raw] || raw;
};

/**
 * Fetch content by genre
 * OMDb has no direct genre-discovery endpoint; this uses genre text search.
 */
export const fetchContentByGenre = async (type, genreId, page = 1) => {
  try {
    const validPage = Math.min(Math.max(1, Math.floor(page)), 100);
    const query = resolveGenreQuery(genreId);
    if (!query) return [];

    const data = await omdbFetch({
      s: query,
      type: mapType(type),
      page: validPage,
    });

    return (data.Search || []).map(toListItem);
  } catch (error) {
    if (isNoResult(error)) return [];
    const formattedType =
      typeof type === 'string' && type.length > 0
        ? type.charAt(0).toUpperCase() + type.slice(1)
        : 'Content';
    throw new Error(`${formattedType} fetch failed: ${error.message}`);
  }
};

/**
 * Fetch details for a specific movie by IMDb ID
 */
export const fetchMovieDetails = async (movieId) => {
  try {
    const data = await omdbFetch({ i: movieId, plot: 'full' });
    return toDetails(data, 'movie');
  } catch (error) {
    throw new Error(`Movie details fetch failed: ${error.message}`);
  }
};

/**
 * Fetch related movies (genre-based approximation)
 */
export const fetchRelatedMovies = async (movieId) => {
  try {
    const movie = await omdbFetch({ i: movieId, plot: 'short' });
    const primaryGenre = movie?.Genre?.split(',')[0]?.trim();
    if (!primaryGenre) return [];

    const data = await omdbFetch({ s: primaryGenre, type: 'movie', page: 1 });
    return (data.Search || [])
      .filter((item) => item.imdbID !== movieId)
      .map(toListItem);
  } catch (error) {
    if (isNoResult(error)) return [];
    throw new Error(`Related movies fetch failed: ${error.message}`);
  }
};

/**
 * Fetch details for a specific TV series by IMDb ID
 */
export const fetchSeriesDetails = async (tvId) => {
  try {
    const data = await omdbFetch({ i: tvId, type: 'series', plot: 'full' });
    return toDetails(data, 'tv');
  } catch (error) {
    throw new Error(`TV series details fetch failed: ${error.message}`);
  }
};

/**
 * Fetch details for all episodes of each season for a specific TV series
 */
export const fetchAllEpisodes = async (tvId) => {
  try {
    const seriesDetails = await omdbFetch({ i: tvId, type: 'series' });
    const totalSeasons = Number(seriesDetails.totalSeasons || 0);
    if (!totalSeasons) return [];

    const seasonDetailsPromises = Array.from({ length: totalSeasons }, (_, i) =>
      omdbFetch({ i: tvId, Season: i + 1 })
    );

    const allSeasons = await Promise.all(seasonDetailsPromises);
    return allSeasons.map((season) => ({
      ...season,
      season_number: Number(season.Season || 0),
      episodes: season.Episodes || [],
    }));
  } catch (error) {
    throw new Error(`All episodes fetch failed: ${error.message}`);
  }
};

/**
 * Fetch related series (genre-based approximation)
 */
export const fetchRelatedSeries = async (tvId) => {
  try {
    const series = await omdbFetch({ i: tvId, type: 'series' });
    const primaryGenre = series?.Genre?.split(',')[0]?.trim();
    if (!primaryGenre) return [];

    const data = await omdbFetch({ s: primaryGenre, type: 'series', page: 1 });
    return (data.Search || [])
      .filter((item) => item.imdbID !== tvId)
      .map(toListItem);
  } catch (error) {
    if (isNoResult(error)) return [];
    throw new Error(`Related TV series fetch failed: ${error.message}`);
  }
};
