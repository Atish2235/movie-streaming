import { useState, useEffect } from 'react';
import AMStarNavbar from '../../components/AMStarNavbar';
import HeroSection from '../../components/HeroSection';
import ContentRow from '../../components/ContentRow';
import { fetchContentByGenre } from './Fetcher';

const AMStarHome = () => {
  const [hoveredItem, setHoveredItem] = useState(null);
  const [trendingContent, setTrendingContent] = useState([]);
  const [moviesContent, setMoviesContent] = useState([]);
  const [seriesContent, setSeriesContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch trending content (Action genre as trending)
      const trending = await fetchContentByGenre('movie', 'Action');
      
      // Fetch popular movies (Drama genre)
      const movies = await fetchContentByGenre('movie', 'Drama');
      
      // Fetch popular series (Sci-Fi genre for series)
      const series = await fetchContentByGenre('series', 'Sci-Fi');

      setTrendingContent(trending.slice(0, 5));
      setMoviesContent(movies.slice(0, 5));
      setSeriesContent(series.slice(0, 5));
    } catch (err) {
      setError(err.message);
      console.error('Failed to load content:', err);
    } finally {
      setLoading(false);
    }
  };

  const transformContent = (items) => {
    return items.map((item, index) => ({
      id: item.id || `item-${index}`,
      title: item.title || 'Unknown Title',
      description: item.overview || 'No description available.',
      genre: item.genres?.[0]?.name || 'Unknown',
      year: item.release_date?.split('-')?.[0] || 'Unknown',
      duration: item.runtime ? `${Math.floor(item.runtime / 60)}h ${item.runtime % 60}min` : 'Unknown',
      rating: item.imdbRating ? (item.imdbRating / 2).toFixed(1) : '4.5',
      match: Math.floor(Math.random() * 20) + 80,
      thumbnail: item.poster_path,
      color1: `hsl(${index * 60}, 70%, 50%)`,
      color2: `hsl(${index * 60 + 30}, 70%, 60%)`
    }));
  };

  const myListContent = [
    {
      id: 'watched-recently',
      title: "Continue Watching",
      description: "Resume from where you left off",
      genre: "Mixed",
      year: "2024",
      duration: "Various",
      rating: "4.6",
      match: 90,
      color1: "#FF61D2",
      color2: "#FE9090"
    },
    {
      id: 'bookmarked',
      title: "My Watchlist",
      description: "Your saved content for later viewing",
      genre: "Mixed",
      year: "2024",
      duration: "Various",
      rating: "4.5",
      match: 88,
      color1: "#8E2DE2",
      color2: "#4A00E0"
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500 mb-4"></div>
          <p className="text-lg">Loading AMStar content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-2">Unable to Load Content</h2>
          <p className="text-gray-400 mb-4">{error}</p>
          <button 
            onClick={loadContent}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <AMStarNavbar />
      
      {/* Hero Section */}
      <HeroSection />

      {/* Content Sections */}
      <div className="pb-20 lg:pb-0">
        <section id="trending">
          <ContentRow 
            title="Trending Now" 
            items={transformContent(trendingContent)}
            onItemHover={setHoveredItem}
            hoveredItem={hoveredItem}
          />
        </section>

        <section id="movies">
          <ContentRow 
            title="Popular Movies" 
            items={transformContent(moviesContent)}
            onItemHover={setHoveredItem}
            hoveredItem={hoveredItem}
          />
        </section>

        <section id="series">
          <ContentRow 
            title="Binge-Worthy Series" 
            items={transformContent(seriesContent)}
            onItemHover={setHoveredItem}
            hoveredItem={hoveredItem}
          />
        </section>

        <section id="my-list">
          <ContentRow 
            title="My List" 
            items={myListContent}
            onItemHover={setHoveredItem}
            hoveredItem={hoveredItem}
          />
        </section>

        {/* Continue Watching Section */}
        <div className="px-4 sm:px-8 lg:px-16 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Continue Watching</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {transformContent(trendingContent).slice(0, 6).map((item) => (
              <div key={item.id} className="group cursor-pointer">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-800">
                  {item.thumbnail ? (
                    <img 
                      src={item.thumbnail} 
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.background = `linear-gradient(135deg, ${item.color1} 0%, ${item.color2} 100%)`;
                        e.target.style.display = 'block';
                      }}
                    />
                  ) : (
                    <div 
                      className="w-full h-full bg-cover bg-center"
                      style={{ background: `linear-gradient(135deg, ${item.color1} 0%, ${item.color2} 100%)` }}
                    />
                  )}
                  
                  {/* Progress Bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
                    <div className="h-full bg-red-600" style={{ width: `${Math.random() * 80 + 20}%` }}></div>
                  </div>
                  
                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all">
                      <svg className="w-5 h-5 text-black ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                      </svg>
                    </div>
                  </div>
                </div>
                <h3 className="text-white text-sm font-medium mt-2 line-clamp-1">{item.title}</h3>
                <p className="text-gray-400 text-xs">{item.duration}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Categories Section */}
        <div className="px-4 sm:px-8 lg:px-16 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Kids', 'Anime', 'International', 'Sports'].map((category) => (
              <button
                key={category}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg py-3 px-4 text-white text-sm font-medium transition-all hover:scale-105"
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AMStarHome;
