import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from './Button';
import heroImage from '../чеснок.png';

export const Hero: React.FC = () => {
  return (
    <section id="hero" className="relative min-h-[100svh] flex flex-col justify-center pt-32 pb-32 lg:pt-40 lg:pb-40 overflow-hidden bg-[#fafaf9]">
      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center relative z-10">
        
        {/* Text Content */}
        <div className="space-y-8 md:space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black text-stone-900 leading-[0.85] tracking-tighter mb-6 md:mb-8 break-words">
              ЧЕРНОЕ <br /> 
              <span className="text-amber-700 italic">ЗОЛОТО</span>
            </h1>
            
            <p className="text-lg md:text-xl text-stone-600 leading-relaxed max-w-md font-medium">
              Ферментированный чеснок 60-дневной выдержки. Уникальный вкус умами, мягкая текстура и в 10 раз больше антиоксидантов.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row flex-wrap gap-4 md:gap-6"
          >
            <Button size="lg" className="px-8 md:px-12 py-4 md:py-6 text-base md:text-lg rounded-2xl shadow-2xl shadow-stone-900/20 w-full sm:w-auto" onClick={() => document.getElementById('products')?.scrollIntoView({behavior: 'smooth'})}>
              Заказать сейчас
            </Button>
            <button 
              onClick={() => document.getElementById('about')?.scrollIntoView({behavior: 'smooth'})}
              className="flex items-center justify-center sm:justify-start gap-4 text-stone-900 font-bold uppercase tracking-widest text-xs md:text-sm group w-full sm:w-auto mt-4 sm:mt-0"
            >
              Узнать больше 
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-stone-200 flex items-center justify-center group-hover:bg-stone-900 group-hover:text-white transition-all">
                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </motion.div>
        </div>

        {/* Hero Image Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="relative mt-8 lg:mt-0 mb-16 lg:mb-0"
        >
          <div className="relative aspect-[4/5] w-full max-w-sm md:max-w-md lg:max-w-lg mx-auto overflow-hidden rounded-[2rem] md:rounded-[3rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] md:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]">
            <img
              src={heroImage}
              alt="Черный чеснок Garlique"
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000 ease-in-out scale-110 hover:scale-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 to-transparent pointer-events-none" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
