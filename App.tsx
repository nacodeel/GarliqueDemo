import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { ProductList } from './components/ProductList';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Admin } from './components/Admin';
import { useApp } from './context/useApp';
import { X, Trash2, ShoppingBag, ArrowRight, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './components/Button';
import { Address, DeliveryType } from './types';

const App: React.FC = () => {
  const { 
    user, 
    setUser,
    updateUser,
    cart, 
    addToCart, 
    removeFromCart, 
    clearCart, 
    addOrder, 
    products 
  } = useApp();
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'dashboard' | 'admin'>('home');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isCheckoutFormOpen, setIsCheckoutFormOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({ type: 'OZON' });
  const [orderComment, setOrderComment] = useState('');

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    
    if (!isCheckoutFormOpen) {
      setIsCheckoutFormOpen(true);
      if (user.addresses && user.addresses.length > 0) {
        setSelectedAddressId(user.addresses[0].id);
        setIsAddingNewAddress(false);
      } else {
        setIsAddingNewAddress(true);
      }
      return;
    }

    let finalAddress: Address | undefined;

    if (isAddingNewAddress) {
      if (!newAddress.address || !newAddress.phone || !newAddress.recipientName) {
        alert('Пожалуйста, заполните все поля адреса');
        return;
      }
      finalAddress = {
        id: Math.random().toString(36).substr(2, 9),
        type: newAddress.type as DeliveryType,
        address: newAddress.address,
        phone: newAddress.phone,
        recipientName: newAddress.recipientName,
      };
      
      const updatedAddresses = [...(user.addresses || []), finalAddress];
      updateUser(user.id, { addresses: updatedAddresses });
      setUser({ ...user, addresses: updatedAddresses });
    } else {
      if (!selectedAddressId) {
        alert('Пожалуйста, выберите адрес доставки');
        return;
      }
      finalAddress = user.addresses?.find(a => a.id === selectedAddressId);
    }

    if (!orderComment.trim()) {
      alert('Пожалуйста, оставьте комментарий к заказу');
      return;
    }
    
    setIsCheckingOut(true);
    
    // Simulate checkout process
    setTimeout(() => {
      const newOrder = {
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        userId: user.id,
        items: [...cart],
        total: totalAmount,
        status: 'AWAITING_PAYMENT' as const,
        createdAt: new Date().toISOString(),
        address: finalAddress ? finalAddress.address : 'Не указан',
        deliveryType: finalAddress?.type,
        recipientName: finalAddress?.recipientName,
        recipientPhone: finalAddress?.phone,
        comment: orderComment
      };
      
      addOrder(newOrder);
      clearCart();
      setIsCheckingOut(false);
      setIsCartOpen(false);
      setIsCheckoutFormOpen(false);
      setOrderComment('');
      setNewAddress({ type: 'OZON' });
      setCurrentView('dashboard');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] selection:bg-amber-200 selection:text-stone-900">
      {currentView !== 'admin' && (
        <Navbar 
          cartCount={cart.reduce((a, b) => a + b.quantity, 0)} 
          onCartClick={() => setIsCartOpen(true)}
          onAuthClick={() => setIsAuthOpen(true)}
          onViewChange={setCurrentView}
        />
      )}
      
      <main className={currentView === 'admin' ? '' : 'pt-0'}>
        <AnimatePresence mode="wait">
          {currentView === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hero />
              <About />
              <ProductList products={products} addToCart={addToCart} />
              <Contact />
            </motion.div>
          )}

          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="pt-20"
            >
              <Dashboard />
            </motion.div>
          )}

          {currentView === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-screen overflow-hidden"
            >
              <Admin 
                onExit={() => setCurrentView('home')} 
                onSwitchToProfile={() => setCurrentView('dashboard')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {currentView === 'home' && <Footer />}

      <Auth 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLogin={(role) => {
          if (role === 'ADMIN') {
            setCurrentView('admin');
          } else {
            setCurrentView('dashboard');
          }
        }}
      />

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsCartOpen(false); setIsCheckoutFormOpen(false); }}
              className="fixed inset-0 bg-stone-900/60 backdrop-blur-md z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-8 flex items-center justify-between border-b border-stone-100">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="w-6 h-6 text-amber-700" />
                  <h2 className="text-2xl font-bold text-stone-900">Корзина</h2>
                </div>
                <button onClick={() => { setIsCartOpen(false); setIsCheckoutFormOpen(false); }} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                  <X className="text-stone-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {isCheckoutFormOpen ? (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-stone-900">Адрес доставки</h3>
                        {user?.addresses && user.addresses.length > 0 && user.addresses.length < 3 && (
                          <button 
                            type="button"
                            onClick={() => setIsAddingNewAddress(!isAddingNewAddress)}
                            className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
                          >
                            {isAddingNewAddress ? 'Выбрать из сохраненных' : <><Plus className="w-4 h-4" /> Новый адрес</>}
                          </button>
                        )}
                      </div>
                      
                      {!isAddingNewAddress && user?.addresses && user.addresses.length > 0 ? (
                        <div className="space-y-3">
                          {user.addresses.map(address => (
                            <label 
                              key={address.id} 
                              className={`block p-4 rounded-2xl border cursor-pointer transition-all ${selectedAddressId === address.id ? 'border-amber-500 bg-amber-50/50' : 'border-stone-200 hover:border-amber-300'}`}
                            >
                              <div className="flex items-center gap-3">
                                <input 
                                  type="radio" 
                                  name="address" 
                                  value={address.id}
                                  checked={selectedAddressId === address.id}
                                  onChange={() => setSelectedAddressId(address.id)}
                                  className="text-amber-600 focus:ring-amber-500"
                                />
                                <div>
                                  <p className="font-medium text-stone-900">{address.recipientName}</p>
                                  <p className="text-sm text-stone-500">{address.address}</p>
                                  <p className="text-xs text-stone-400 mt-1">{address.phone}</p>
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4 p-4 rounded-2xl border border-stone-200 bg-stone-50">
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">Тип доставки</label>
                            <select 
                              value={newAddress.type}
                              onChange={(e) => setNewAddress({...newAddress, type: e.target.value as DeliveryType})}
                              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all bg-white"
                            >
                              <option value="OZON">Ozon</option>
                              <option value="WILDBERRIES">Wildberries</option>
                              <option value="YANDEX">Яндекс Маркет</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">ФИО получателя</label>
                            <input 
                              type="text" 
                              value={newAddress.recipientName || ''}
                              onChange={(e) => setNewAddress({...newAddress, recipientName: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all bg-white"
                              placeholder="Иванов Иван Иванович"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">Адрес пункта выдачи</label>
                            <input 
                              type="text" 
                              value={newAddress.address || ''}
                              onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all bg-white"
                              placeholder="г. Москва, ул. Примерная, д. 1"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">Телефон</label>
                            <input 
                              type="tel" 
                              value={newAddress.phone || ''}
                              onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all bg-white"
                              placeholder="+7 (999) 000-00-00"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-stone-900 mb-4">Комментарий к заказу *</h3>
                      <textarea 
                        value={orderComment}
                        onChange={(e) => setOrderComment(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all min-h-[120px] resize-none"
                        placeholder="Напишите пожелания к заказу..."
                        required
                      />
                    </div>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-stone-400 space-y-6">
                    <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center text-4xl">
                      🧄
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-stone-900 mb-2">Ваша корзина пуста</p>
                      <p className="text-sm">Добавьте что-нибудь вкусное, чтобы начать</p>
                    </div>
                    <Button variant="outline" onClick={() => { setIsCartOpen(false); setIsCheckoutFormOpen(false); }}>
                      Перейти к покупкам
                    </Button>
                  </div>
                ) : (
                  cart.map(item => (
                    <motion.div 
                      layout
                      key={item.id} 
                      className="flex gap-6 group"
                    >
                      <div className="w-24 h-24 bg-stone-100 rounded-2xl overflow-hidden flex-shrink-0 shadow-inner">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-1">
                        <div>
                          <h4 className="font-bold text-stone-900 text-lg">{item.name}</h4>
                          <p className="text-xs text-stone-400 uppercase tracking-widest font-bold">{item.weight}</p>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-4">
                            <span className="font-bold text-amber-700">{item.price} ₽</span>
                            <span className="text-stone-300">×</span>
                            <span className="text-stone-600 font-medium">{item.quantity}</span>
                          </div>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-8 border-t border-stone-100 bg-stone-50/50">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-stone-500 font-medium">Итого к оплате:</span>
                    <span className="text-3xl font-bold text-stone-900">{totalAmount} ₽</span>
                  </div>
                  <div className="flex flex-col gap-3">
                    <Button 
                      className="w-full py-5 text-lg flex items-center justify-center gap-3 group"
                      onClick={handleCheckout}
                      disabled={isCheckingOut}
                    >
                      {isCheckingOut ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          {isCheckoutFormOpen ? 'Подтвердить заказ' : 'Оформить заказ'}
                          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </Button>
                    {isCheckoutFormOpen && (
                      <Button 
                        variant="outline"
                        className="w-full py-4 text-stone-500"
                        onClick={() => setIsCheckoutFormOpen(false)}
                        disabled={isCheckingOut}
                      >
                        Назад к корзине
                      </Button>
                    )}
                  </div>
                  <p className="text-center text-[10px] text-stone-400 mt-4 uppercase tracking-widest font-bold">
                    Бесплатная доставка от 3000 ₽
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
