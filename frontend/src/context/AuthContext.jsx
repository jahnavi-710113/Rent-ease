// @ts-nocheck
/* eslint-disable */
import { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, X, ShieldAlert } from 'lucide-react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authPrompt, setAuthPrompt] = useState({ open: false, message: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('user');
      }
    }
  }, []);

  const login = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setAuthPrompt({ open: false, message: '' });
  };

  const updateUser = (partial) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...partial };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('rentease_wishlist'); // remove old global wishlist
    setUser(null);
  };

  const requireAuth = (message = 'Please sign in or sign up to continue.') => {
    if (user) return true;
    setAuthPrompt({ open: true, message });
    return false;
  };

  const closeAuthPrompt = () => setAuthPrompt({ open: false, message: '' });

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUser, requireAuth, authPrompt, closeAuthPrompt }}
    >
      {children}

      {authPrompt.open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={closeAuthPrompt}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <ShieldAlert size={28} />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Sign In or Sign Up Required
            </h2>
            <p className="text-slate-600 text-sm mt-2">{authPrompt.message}</p>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => {
                  const current = window.location.pathname + window.location.search;
                  closeAuthPrompt();
                  navigate('/login?redirect=' + encodeURIComponent(current));
                }}
                className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-bold hover:opacity-95"
              >
                <LogIn size={17} /> Sign In
              </button>
              <button
                onClick={() => {
                  const current = window.location.pathname + window.location.search;
                  closeAuthPrompt();
                  navigate('/register?redirect=' + encodeURIComponent(current));
                }}
                className="flex items-center justify-center gap-1.5 border-2 border-blue-600 text-blue-700 py-2.5 rounded-xl font-bold hover:bg-blue-50"
              >
                <UserPlus size={17} /> Sign Up
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
