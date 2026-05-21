import React, { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag, User as UserIcon, LayoutDashboard, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/useApp';

interface NavbarProps {
  cartCount: number;
  onCartClick: () => void;
  onAuthClick: () => void;
  onViewChange: (view: 'home' | 'dashboard' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ cartCount, onCartClick, onAuthClick, onViewChange }) => {
  const { user, setUser } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Главная', href: '#hero', action: () => onViewChange('home') },
    { name: 'О продукте', href: '#about', action: () => onViewChange('home') },
    { name: 'Каталог', href: '#products', action: () => onViewChange('home') },
    { name: 'Контакты', href: '#contact', action: () => onViewChange('home') },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileMenuOpen ? 'bg-stone-50/90 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <button 
          onClick={() => onViewChange('home')}
          className="text-2xl font-bold text-stone-900 tracking-tight"
        >
          Garlique<span className="text-amber-700">.</span>
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href}
              onClick={() => {
                if (link.action) link.action();
              }}
              className="text-stone-600 hover:text-stone-900 transition-colors text-sm font-medium tracking-wide"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          <button 
            onClick={onCartClick}
            className="relative p-2 text-stone-800 hover:text-amber-700 transition-colors"
          >
            <ShoppingBag size={24} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 bg-amber-700 text-white text-[10px] flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="relative">
              <button 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1 pl-3 bg-white border border-stone-100 rounded-full hover:shadow-md transition-all"
              >
                <span className="text-sm font-medium text-stone-700 hidden sm:block">{user.name}</span>
                <div className="w-8 h-8 rounded-full bg-stone-900 flex items-center justify-center text-white text-xs">
                  {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full" /> : user.name[0]}
                </div>
              </button>

              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-stone-100 p-2 overflow-hidden"
                  >
                    <button 
                      onClick={() => {
                        onViewChange('dashboard');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 rounded-xl transition-colors"
                    >
                      <UserIcon size={18} className="text-stone-400" />
                      Личный кабинет
                    </button>
                    {user.role === 'ADMIN' && (
                      <button 
                        onClick={() => {
                          onViewChange('admin');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 rounded-xl transition-colors"
                      >
                        <LayoutDashboard size={18} className="text-stone-400" />
                        Панель управления
                      </button>
                    )}
                    <div className="h-px bg-stone-100 my-1" />
                    <button 
                      onClick={() => {
                        setUser(null);
                        onViewChange('home');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <LogOut size={18} />
                      Выйти
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button 
              onClick={onAuthClick}
              className="px-6 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-full hover:bg-stone-800 transition-all active:scale-95 shadow-lg shadow-stone-900/10"
            >
              Войти
            </button>
          )}

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-stone-800"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-stone-50 border-t border-stone-100 overflow-hidden"
          >
            <div className="flex flex-col p-6 space-y-4">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  className="text-lg text-stone-700 font-bold"
                  onClick={() => {
                    if (link.action) link.action();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  {link.name}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
