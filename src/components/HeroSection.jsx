import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  
  const featuredContent = [
    {
      id: 1,
      title: "Cosmic Warriors",
      description: "An epic space adventure where humanity's last hope lies in the hands of unlikely heroes.",
      genre: "Sci-Fi Action",
      rating: "4.8",
      year: "2024",
      maturity: "13+",
      duration: "2h 24min",
      backgroundImage: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
      id: 2,
      title: "Midnight Chronicles",
      description: "A thrilling mystery that unfolds in the darkest hours of the night.",
      genre: "Crime Thriller",
      rating: "4.6",
      year: "2024",
      maturity: "16+",
      duration: "1h 58min",
      backgroundImage: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    {
      id: 3,
      title: "Royal Hearts",
      description: "A romantic tale of love, duty, and sacrifice in the modern monarchy.",
      genre: "Romance",
      rating: "4.5",
      year: "2024",
      maturity: "All",
      duration: "2h 5min",
      backgroundImage: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredContent.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const currentContent = featuredContent[currentSlide];

  return (
    <div className="relative h-screen lg:h-[85vh] overflow-hidden">
      {/* Background with gradient overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ background: currentContent.backgroundImage }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4 sm:px-8 lg:px-16">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="flex items-center space-x-4 mb-4">
              <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded">
                NEW EPISODE
              </span>
              <span className="text-white text-sm opacity-75">{currentContent.year}</span>
              <span className="text-white text-sm opacity-75">{currentContent.maturity}</span>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              {currentContent.title}
            </h1>

            {/* Meta Info */}
            <div className="flex items-center space-x-6 mb-6">
              <div className="flex items-center space-x-2">
                <span className="text-yellow-400">⭐</span>
                <span className="text-white font-medium">{currentContent.rating}</span>
              </div>
              <span className="text-white opacity-75">{currentContent.genre}</span>
              <span className="text-white opacity-75">{currentContent.duration}</span>
            </div>

            {/* Description */}
            <p className="text-white text-lg mb-8 opacity-90 leading-relaxed">
              {currentContent.description}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <button 
                onClick={() => navigate('/watch/movie/1')}
                className="group flex items-center space-x-2 bg-white text-black px-8 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-all transform hover:scale-105"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                </svg>
                <span>Play Now</span>
              </button>
              
              <button className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/30 transition-all border border-white/50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>More Info</span>
              </button>
            </div>

            {/* Additional Info */}
            <div className="mt-8 flex items-center space-x-6 text-white text-sm opacity-75">
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Trailer Available</span>
              </div>
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Coming Soon</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
        {featuredContent.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-12 h-1 rounded-full transition-all ${
              index === currentSlide 
                ? 'bg-white w-24' 
                : 'bg-white/50 hover:bg-white/75'
            }`}
          />
        ))}
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 right-8 text-white opacity-50 animate-bounce">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </div>
  );
};

export default HeroSection;
