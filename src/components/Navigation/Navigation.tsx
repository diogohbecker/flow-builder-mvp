import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Building2, 
  Play, 
  Settings, 
  Search,
  Bell,
  User,
  ChevronDown,
  Home,
  BarChart3,
  Archive
} from 'lucide-react';

const Navigation: React.FC = () => {
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  
  const isBuilder = location.pathname.startsWith('/builder');
  const isFlow = location.pathname.startsWith('/flow/');

  return (
    <header className="bg-white border-gray-200 text-gray-900 border-b shadow-sm transition-colors">
      <div className="w-full px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-gray-900">
                Flow Builder
              </span>
              <span className="text-xs text-gray-500 block leading-none">Discovery</span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search flows, steps, or fields..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Navigation Items */}
            <nav className="flex items-center space-x-1">
              <Link
                to="/"
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  location.pathname === '/'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                title="Home"
              >
                <Home className="w-4 h-4" />
                <span className="hidden lg:inline">Home</span>
              </Link>

              <Link
                to="/dashboard"
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  location.pathname === '/dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                title="Dashboard"
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden lg:inline">Dashboard</span>
              </Link>

              <Link
                to="/builder"
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  isBuilder
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span className="hidden lg:inline">Construtor</span>
              </Link>

              <Link
                to="/analytics"
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  location.pathname === '/analytics'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                title="Analytics"
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden lg:inline">Analytics</span>
              </Link>

              {!isFlow && (
                <button
                  onClick={() => {
                    window.open('/flow/demo', '_blank');
                  }}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  title="Preview Flow"
                >
                  <Play className="w-4 h-4" />
                  <span className="hidden lg:inline">Preview</span>
                </button>
              )}
            </nav>

            {/* Notifications */}
            <button
              className="p-2 rounded-lg transition-colors text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
            </button>



            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  userMenuOpen 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <div className="w-7 h-7 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-white">A</span>
                </div>
                <span className="hidden lg:inline font-medium">Admin User</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-lg shadow-lg border bg-white border-gray-200 py-1 z-50">
                  <button
                    className="w-full text-left block px-4 py-2 text-sm transition-colors text-gray-700 hover:bg-gray-100"
                  >
                    <User className="w-4 h-4 inline mr-2" />
                    Profile Settings
                  </button>
                  <button
                    className="w-full text-left block px-4 py-2 text-sm transition-colors text-gray-700 hover:bg-gray-100"
                  >
                    <Archive className="w-4 h-4 inline mr-2" />
                    Templates
                  </button>
                  <hr className="my-1 border-gray-200" />
                  <button
                    className="w-full text-left block px-4 py-2 text-sm transition-colors text-red-600 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navigation;
