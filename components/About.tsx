import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ChefHat, Leaf, Zap, Clock, ShieldCheck, Globe, Sparkles } from 'lucide-react';

const features = [
  {
    icon: <Heart className="w-8 h-8" />,
    title: "Здоровье сердца",
    description: "Богат S-аллилцистеином, который помогает снизить уровень холестерина и укрепить сосуды.",
    size: "large"
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Антиоксидант",
    description: "В 10 раз больше антиоксидантов, чем в обычном чесноке.",
    size: "small"
  },
  {
    icon: <ChefHat className="w-6 h-6" />,
    title: "Взрыв вкуса",
    description: "Сложный вкус умами, напоминающий бальзамик и чернослив.",
    size: "small"
  },
  {
    icon: <Leaf className="w-8 h-8" />,
    title: "Натуральный состав",
    description: "Никакой химии. Ферментация происходит естественным путем в течение 60 дней.",
    size: "large"
  }
];

export const About: React.FC = () => {
  return (
    <section id="about" className="py-24 lg:py-32 bg-[#fafaf9] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center mb-20 md:mb-32">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-amber-700 font-bold tracking-[0.2em] uppercase text-xs mb-6 block">Искусство выдержки</span>
            <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-stone-900 leading-[0.9] tracking-tighter mb-8 md:mb-10 break-words">
              МАГИЯ <br /> 
              <span className="text-stone-300">ФЕРМЕНТАЦИИ</span>
            </h2>
            <div className="space-y-6 md:space-y-8 text-lg md:text-xl text-stone-600 leading-relaxed font-medium">
              <p>
                Мы берем отборный фермерский чеснок и подвергаем его длительной термической обработке. 
                В результате реакции Майяра рождается черный чеснок Garlique — деликатес высокой кухни.
              </p>
              <p>
                В процессе созревания чеснок теряет свой резкий запах и жгучесть, приобретая глубокий, сладковато-пряный вкус с нотками сухофруктов и лакрицы.
              </p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className={`p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] flex flex-col justify-between transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 ${
                  feature.size === 'large' ? 'bg-stone-900 text-white' : 'bg-white text-stone-900'
                }`}
              >
                <div className={`${feature.size === 'large' ? 'text-amber-400' : 'text-amber-700'} mb-6 md:mb-8`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 leading-tight">{feature.title}</h3>
                  <p className={`text-sm leading-relaxed ${feature.size === 'large' ? 'text-stone-400' : 'text-stone-500'}`}>
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Process Visual - Editorial Style */}
        <div className="relative bg-white rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-24 overflow-hidden shadow-sm border border-stone-100">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none hidden md:block">
            <Clock size={400} />
          </div>
          
          <div className="max-w-4xl relative z-10">
            <div className="flex items-center gap-4 mb-8 md:mb-12">
              <div className="w-8 md:w-12 h-px bg-amber-700" />
              <span className="text-amber-700 font-bold uppercase tracking-widest text-[10px] md:text-xs">Технологический процесс</span>
            </div>
            
            <h3 className="text-3xl sm:text-4xl md:text-6xl font-bold text-stone-900 mb-12 md:mb-16 leading-tight">
              60 дней до <br className="hidden sm:block" /> совершенства
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-12">
              {[
                { icon: <ShieldCheck />, title: "Отбор", desc: "Только лучшие головки высшего сорта" },
                { icon: <Globe />, title: "Выдержка", desc: "60 дней при 70°C и 80% влажности" },
                { icon: <Sparkles />, title: "Финал", desc: "Ручная сортировка и упаковка" }
              ].map((step, i) => (
                <div key={i} className="space-y-4">
                  <div className="text-amber-700">{step.icon}</div>
                  <h4 className="text-xl font-bold text-stone-900">{step.title}</h4>
                  <p className="text-stone-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-20 pt-20 border-t border-stone-200">
              <div className="flex justify-between items-end mb-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">Процесс ферментации</p>
                  <p className="text-2xl font-bold text-stone-900">Текущий прогресс</p>
                </div>
                <span className="text-5xl font-black text-amber-700">60д</span>
              </div>
              <div className="h-2 w-full bg-stone-200 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: '100%' }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                  className="h-full bg-stone-900"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
