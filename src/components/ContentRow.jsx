import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ContentRow = ({ title, items, onItemHover, hoveredItem }) => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const navigate = useNavigate();

  const scrollLeft = () => {
    const container = document.getElementById(`scroll-container-${title.replace(/\s+/g, '-')}`);
    if (container) {
      container.scrollBy({ left: -300, behavior: 'smooth' });
      setScrollPosition(Math.max(0, scrollPosition - 300));
    }
  };

  const scrollRight = () => {
    const container = document.getElementById(`scroll-container-${title.replace(/\s+/g, '-')}`);
    if (container) {
      container.scrollBy({ left: 300, behavior: 'smooth' });
      setScrollPosition(scrollPosition + 300);
    }
  };

  const handleItemClick = (item) => {
    const type = item.media_type === 'tv' ? 'series' : 'movie';
    navigate(`/watch/${type}/${item.id}`);
  };

  return (
    <div className="relative mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 px-4 sm:px-8 lg:px-16">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <div className="flex space-x-2">
          <button
            onClick={scrollLeft}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
            disabled={scrollPosition === 0}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={scrollRight}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content Carousel */}
      <div className="relative">
        <div
          id={`scroll-container-${title.replace(/\s+/g, '-')}`}
          className="flex space-x-4 overflow-x-auto scrollbar-hide scroll-smooth px-4 sm:px-8 lg:px-16"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="flex-none w-40 sm:w-48 md:w-56 lg:w-64 transform transition-all duration-300 hover:scale-105 hover:z-10 cursor-pointer"
              onMouseEnter={() => onItemHover(item)}
              onMouseLeave={() => onItemHover(null)}
              onClick={() => handleItemClick(item)}
            >
              <div className="relative group cursor-pointer">
                {/* Thumbnail */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-800">
                  <div 
                    className="w-full h-full bg-cover bg-center"
                    style={{ 
                      background: item.thumbnail || `linear-gradient(135deg, ${item.color1 || '#667eea'} 0%, ${item.color2 || '#764ba2'} 100%)`
                    }}
                  >
                    {/* Overlay with play button */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all">
                        <svg className="w-6 h-6 text-black ml-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Hover Details Card */}
                  {hoveredItem?.id === item.id && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg rounded-lg p-4 transform translate-y-full group-hover:translate-y-0 transition-transform">
                      <h3 className="text-white font-semibold text-sm mb-1 line-clamp-1">{item.title}</h3>
                      <p className="text-gray-300 text-xs mb-2 line-clamp-2">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400 text-xs font-medium">{item.match}% Match</span>
                          <span className="text-gray-400 text-xs">{item.year}</span>
                          <span className="text-gray-400 text-xs">{item.duration}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <button className="p-1 bg-white/20 rounded hover:bg-white/30 transition-colors">
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                          </button>
                          <button className="p-1 bg-white/20 rounded hover:bg-white/30 transition-colors">
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.032 4.026a9.001 9.001 0 01-7.432 0m9.032-4.026A9.001 9.001 0 0112 3c-4.474 0-8.268 3.12-9.032 7.326m0 0A9.001 9.001 0 0012 21c4.474 0 8.268-3.12 9.032-7.326" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Content Info */}
                <div className="mt-2">
                  <h3 className="text-white text-sm font-medium line-clamp-1">{item.title}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-gray-400 text-xs">{item.year}</span>
                    <span className="text-gray-400 text-xs">•</span>
                    <span className="text-gray-400 text-xs">{item.genre}</span>
                    {item.rating && (
                      <>
                        <span className="text-gray-400 text-xs">•</span>
                        <span className="text-green-400 text-xs font-medium">{item.rating}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gradient Edges */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black via-black/50 to-transparent pointer-events-none"></div>
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black via-black/50 to-transparent pointer-events-none"></div>
    </div>
  );
};

export default ContentRow;
