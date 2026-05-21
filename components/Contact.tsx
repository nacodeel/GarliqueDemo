import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from './Button';

export const Contact: React.FC = () => {
  return (
    <section id="contact" className="py-24 bg-stone-900 text-stone-50 rounded-t-[3rem] mt-[-3rem] relative z-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Info */}
          <div>
            <span className="text-amber-500 font-medium tracking-wider uppercase text-sm">Контакты</span>
            <h2 className="mt-3 text-4xl font-bold text-white mb-6">Свяжитесь с нами</h2>
            <p className="text-stone-400 mb-10 max-w-md">
              У вас есть вопросы о продукте или вы хотите обсудить оптовые поставки для вашего ресторана? Мы всегда на связи.
            </p>

            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-stone-800 flex items-center justify-center flex-shrink-0 text-amber-500">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Телефон / Telegram</h4>
                  <p className="text-stone-400 mt-1">+7 (999) 123-45-67</p>
                  <a href="#" className="text-amber-500 text-sm mt-1 hover:text-amber-400 inline-block">Написать в Telegram →</a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-stone-800 flex items-center justify-center flex-shrink-0 text-amber-500">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Email</h4>
                  <p className="text-stone-400 mt-1">hello@garlique.ru</p>
                  <p className="text-stone-400">sales@garlique.ru (Опт)</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-stone-800 flex items-center justify-center flex-shrink-0 text-amber-500">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Производство</h4>
                  <p className="text-stone-400 mt-1">Краснодарский край, г. Сочи</p>
                  <p className="text-stone-500 text-sm">Доставка по всей России</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-stone-50 text-stone-900 rounded-3xl p-8 md:p-10 shadow-2xl">
            <h3 className="text-2xl font-bold mb-6">Оставить заявку</h3>
            <form className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-stone-700">Имя</label>
                  <input 
                    type="text" 
                    id="name"
                    className="w-full px-4 py-3 rounded-lg bg-stone-100 border-transparent focus:bg-white focus:ring-2 focus:ring-amber-600 outline-none transition-all"
                    placeholder="Иван"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-medium text-stone-700">Телефон</label>
                  <input 
                    type="tel" 
                    id="phone"
                    className="w-full px-4 py-3 rounded-lg bg-stone-100 border-transparent focus:bg-white focus:ring-2 focus:ring-amber-600 outline-none transition-all"
                    placeholder="+7..."
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-stone-700">Email</label>
                <input 
                  type="email" 
                  id="email"
                  className="w-full px-4 py-3 rounded-lg bg-stone-100 border-transparent focus:bg-white focus:ring-2 focus:ring-amber-600 outline-none transition-all"
                  placeholder="example@mail.ru"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium text-stone-700">Сообщение</label>
                <textarea 
                  id="message"
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg bg-stone-100 border-transparent focus:bg-white focus:ring-2 focus:ring-amber-600 outline-none transition-all resize-none"
                  placeholder="Интересует пробная партия..."
                ></textarea>
              </div>

              <Button type="submit" className="w-full justify-center mt-4">
                Отправить <Send className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-stone-400 text-center mt-4">
                Нажимая кнопку, вы соглашаетесь с политикой конфиденциальности.
              </p>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};