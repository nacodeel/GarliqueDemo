import React from 'react';
import { Instagram, Facebook, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-950 text-stone-400 py-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <a href="#" className="text-2xl font-bold text-stone-100 tracking-tight">
            Garlique<span className="text-amber-700">.</span>
          </a>
          <p className="text-sm mt-2">© 2024 Garlique. Все права защищены.</p>
        </div>
        
        <div className="flex items-center space-x-6">
          <a href="#" className="hover:text-amber-500 transition-colors"><Instagram size={20} /></a>
          <a href="#" className="hover:text-amber-500 transition-colors"><Send size={20} /></a>
          <a href="#" className="hover:text-amber-500 transition-colors"><Facebook size={20} /></a>
        </div>

        <div className="flex items-center space-x-6 text-sm">
          <a href="#" className="hover:text-stone-100 transition-colors">Политика</a>
          <a href="#" className="hover:text-stone-100 transition-colors">Доставка</a>
          <a href="#" className="hover:text-stone-100 transition-colors">FAQ</a>
        </div>
      </div>
    </footer>
  );
};