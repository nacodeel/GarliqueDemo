import React from 'react';
import { motion } from 'framer-motion';
import { Product } from '../types';
import { Plus, Check } from 'lucide-react';
import { Button } from './Button';
import { useApp } from '../context/useApp';

export const ProductList: React.FC = () => {
  const { products, addToCart } = useApp();

  return (
    <section id="products" className="py-24 bg-[#fafaf9]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
          <div className="max-w-2xl">
            <span className="text-amber-700 font-medium tracking-wider uppercase text-sm">Наш ассортимент</span>
            <h2 className="mt-3 text-4xl font-bold text-stone-900">Коллекция Вкусов</h2>
          </div>
          <div className="hidden md:block">
            <a href="#contact" className="text-stone-600 hover:text-stone-900 border-b border-stone-300 hover:border-stone-900 transition-colors pb-1">
              Оптовые закупки →
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={() => addToCart(product)} />
          ))}
        </div>
      </div>
    </section>
  );
};

interface ProductCardProps {
  product: Product;
  onAdd: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd }) => {
  const [isAdded, setIsAdded] = React.useState(false);

  const handleAdd = () => {
    onAdd();
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full border border-stone-100"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-stone-900 mb-2">{product.name}</h3>
        <p className="text-sm text-stone-500 mb-4">{product.weight}</p>
        <p className="text-stone-600 text-sm leading-relaxed mb-6 flex-grow line-clamp-3">
          {product.description}
        </p>
        
        <div className="mt-auto">
            <div className="text-2xl font-bold text-stone-900 mb-4">{product.price.toLocaleString()} ₽</div>
            <Button 
              onClick={handleAdd} 
              variant={isAdded ? "secondary" : "primary"}
              className="w-full justify-center"
            >
              {isAdded ? (
                <span className="flex items-center">
                  <Check className="w-4 h-4 mr-2" /> Добавлено
                </span>
              ) : (
                <span className="flex items-center">
                  <Plus className="w-4 h-4 mr-2" /> Добавить в корзину
                </span>
              )}
            </Button>
        </div>
      </div>
    </motion.div>
  );
};
