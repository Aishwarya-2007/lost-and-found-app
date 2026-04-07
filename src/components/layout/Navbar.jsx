import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, Bell, Menu, X, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          <div className="flex items-center gap-4">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
              CampusHunt
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Home</Link>
            {user ? (
              <>
                <Link to="/post" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Post Item</Link>
                <Link to="/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Dashboard</Link>
                <div className="relative cursor-pointer text-slate-500 hover:text-indigo-600">
                  <Bell size={20} />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">2</span>
                </div>
                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-slate-200">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                      <User size={16} />
                    </div>
                    {user.name}
                  </div>
                  <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-red-500 transition-colors">Logout</button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4 ml-4 pl-4 border-l border-slate-200">
                <Link to="/login" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Log In</Link>
                <Link to="/signup" className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors font-medium">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-500 hover:text-indigo-600 focus:outline-none">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1">
          <Link to="/" className="block px-3 py-2 rounded-md font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600">Home</Link>
          {user ? (
            <>
              <Link to="/post" className="block px-3 py-2 rounded-md font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600">Post Item</Link>
              <Link to="/dashboard" className="block px-3 py-2 rounded-md font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600">Dashboard</Link>
              <div className="px-3 py-2 mt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <User size={16} />
                  </div>
                  {user.name}
                </div>
                <button onClick={handleLogout} className="text-sm text-red-500 font-medium">Logout</button>
              </div>
            </>
          ) : (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
              <Link to="/login" className="block px-3 py-2 rounded-md text-center font-medium text-indigo-600 bg-indigo-50">Log In</Link>
              <Link to="/signup" className="block px-3 py-2 rounded-md text-center font-medium text-white bg-indigo-600">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
