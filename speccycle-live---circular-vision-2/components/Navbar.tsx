
import React from 'react';
import { User } from '../types';

interface NavbarProps {
  // Fix: Added 'admin' to currentView to match App.tsx ViewType
  currentView: 'home' | 'marketplace' | 'sell' | 'cart' | 'login' | 'profile' | 'admin';
  // Fix: Added 'admin' to setView parameter to match App.tsx ViewType
  setView: (view: 'home' | 'marketplace' | 'sell' | 'cart' | 'login' | 'profile' | 'admin') => void;
  cartCount: number;
  user: User | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView, cartCount, user, onLogout }) => {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div 
            className="flex-shrink-0 flex items-center cursor-pointer group"
            onClick={() => setView('home')}
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl mr-2 group-hover:bg-indigo-700 transition-colors shadow-sm">
              S
            </div>
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-cyan-600">
              SpecCycle
            </span>
          </div>
          
          <div className="hidden md:flex space-x-8">
            <button 
              onClick={() => setView('marketplace')}
              className={`${currentView === 'marketplace' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-600 hover:text-indigo-600'} py-2 font-medium transition-all`}
            >
              Shop
            </button>
            <button 
              onClick={() => setView('sell')}
              className={`${currentView === 'sell' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-600 hover:text-indigo-600'} py-2 font-medium transition-all`}
            >
              Sell Your Pair
            </button>
          </div>

          <div className="flex items-center space-x-2 md:space-x-6">
            <button 
              onClick={() => setView('cart')}
              className="relative p-2 text-slate-600 hover:text-indigo-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-[10px] font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView('profile')}
                  className={`flex items-center gap-2 p-1 pr-3 rounded-full hover:bg-slate-50 transition-colors border ${currentView === 'profile' ? 'border-indigo-200 bg-indigo-50/50' : 'border-slate-100'}`}
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs uppercase overflow-hidden border border-white">
                    {user.avatar ? (
                      <img src={user.avatar} className="w-full h-full object-cover" alt={user.name} />
                    ) : user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 hidden sm:inline">{user.name.split(' ')[0]}</span>
                </button>
                <button 
                  onClick={onLogout}
                  className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-wider"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setView('login')}
                className="px-5 py-2 bg-slate-900 text-white text-sm font-bold rounded-full hover:bg-slate-800 transition-all shadow-sm active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
