import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AMStarNavbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setShowMobileMenu(false);
  };

  return (
    <>
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black via-black/95 to-transparent">
        <div className="flex items-center justify-between px-4 sm:px-8 lg:px-16 py-4">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <div 
              className="text-3xl font-bold text-red-600 cursor-pointer"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              AM<span className="text-white">Star</span>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              <button 
                onClick={() => scrollToSection('trending')}
                className="text-white hover:text-red-500 transition-colors text-sm font-medium"
              >
                Trending
              </button>
              <button 
                onClick={() => scrollToSection('movies')}
                className="text-white hover:text-red-500 transition-colors text-sm font-medium"
              >
                Movies
              </button>
              <button 
                onClick={() => scrollToSection('series')}
                className="text-white hover:text-red-500 transition-colors text-sm font-medium"
              >
                Series
              </button>
              <button 
                onClick={() => scrollToSection('my-list')}
                className="text-white hover:text-red-500 transition-colors text-sm font-medium"
              >
                My List
              </button>
              {isAdmin && (
                <button 
                  onClick={() => navigate('/admin')}
                  className="text-yellow-500 hover:text-yellow-400 transition-colors text-sm font-medium"
                >
                  Admin Panel
                </button>
              )}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <button className="text-white hover:text-red-500 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* Notifications */}
            <button className="text-white hover:text-red-500 transition-colors relative">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-2 text-white hover:text-red-500 transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-sm font-bold">
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-black/95 backdrop-blur-lg border border-gray-800 rounded-lg shadow-xl py-2">
                  <div className="px-4 py-2 border-b border-gray-800">
                    <p className="text-white text-sm font-medium">{user?.email}</p>
                    <p className="text-gray-400 text-xs">{user?.role}</p>
                  </div>
                  <button
                    onClick={() => scrollToSection('my-list')}
                    className="w-full text-left px-4 py-2 text-white hover:bg-gray-800 text-sm"
                  >
                    My List
                  </button>
                  <button
                    onClick={() => scrollToSection('settings')}
                    className="w-full text-left px-4 py-2 text-white hover:bg-gray-800 text-sm"
                  >
                    Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-white hover:bg-gray-800 text-sm"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="lg:hidden bg-black/95 backdrop-blur-lg border-t border-gray-800">
            <div className="px-4 py-4 space-y-3">
              <button 
                onClick={() => scrollToSection('trending')}
                className="block w-full text-left text-white hover:text-red-500 transition-colors text-sm font-medium py-2"
              >
                Trending
              </button>
              <button 
                onClick={() => scrollToSection('movies')}
                className="block w-full text-left text-white hover:text-red-500 transition-colors text-sm font-medium py-2"
              >
                Movies
              </button>
              <button 
                onClick={() => scrollToSection('series')}
                className="block w-full text-left text-white hover:text-red-500 transition-colors text-sm font-medium py-2"
              >
                Series
              </button>
              <button 
                onClick={() => scrollToSection('my-list')}
                className="block w-full text-left text-white hover:text-red-500 transition-colors text-sm font-medium py-2"
              >
                My List
              </button>
              {isAdmin && (
                <button 
                  onClick={() => navigate('/admin')}
                  className="block w-full text-left text-yellow-500 hover:text-yellow-400 transition-colors text-sm font-medium py-2"
                >
                  Admin Panel
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom Navigation for Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-lg border-t border-gray-800">
        <div className="flex items-center justify-around py-2">
          <button 
            onClick={() => scrollToSection('home')}
            className="flex flex-col items-center p-2 text-white hover:text-red-500 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-xs mt-1">Home</span>
          </button>
          <button 
            onClick={() => scrollToSection('movies')}
            className="flex flex-col items-center p-2 text-white hover:text-red-500 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 16h4m10 0h4" />
            </svg>
            <span className="text-xs mt-1">Movies</span>
          </button>
          <button 
            onClick={() => scrollToSection('series')}
            className="flex flex-col items-center p-2 text-white hover:text-red-500 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span className="text-xs mt-1">Series</span>
          </button>
          <button 
            onClick={() => scrollToSection('my-list')}
            className="flex flex-col items-center p-2 text-white hover:text-red-500 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span className="text-xs mt-1">My List</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default AMStarNavbar;
