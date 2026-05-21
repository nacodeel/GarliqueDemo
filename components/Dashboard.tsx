import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/useApp';
import { Button } from './Button';
import { Plus, Trash2, KeyRound, MapPin } from 'lucide-react';
import { Address, DeliveryType } from '../types';

export const Dashboard: React.FC = () => {
  const { user, setUser, updateUser, orders } = useApp();
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({ type: 'OZON' });
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

  if (!user) return null;

  const handlePayment = async (orderId: string, total: number) => {
    setPayingOrderId(orderId);
    try {
      // Simulate API call to backend to get payment link
      await new Promise(resolve => setTimeout(resolve, 1500));
      const paymentLink = `https://payment-gateway.example.com/pay/${orderId}?amount=${total}`;
      alert(`Запрос на бекенд выполнен успешно.\n\nПолучена ссылка на оплату: ${paymentLink}\n\nВ реальном приложении здесь произойдет редирект.`);
    } catch {
      alert('Ошибка при получении ссылки на оплату');
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleSavePassword = () => {
    // In a real app, this would call an API
    alert('Пароль успешно изменен');
    setIsEditingPassword(false);
    setNewPassword('');
  };

  const handleAddAddress = () => {
    if (!newAddress.address || !newAddress.phone || !newAddress.recipientName) {
      alert('Заполните все поля адреса');
      return;
    }

    const address: Address = {
      id: Math.random().toString(36).substr(2, 9),
      type: newAddress.type as DeliveryType,
      address: newAddress.address,
      phone: newAddress.phone,
      recipientName: newAddress.recipientName,
    };

    const updatedAddresses = [...(user.addresses || []), address];
    updateUser(user.id, { addresses: updatedAddresses });
    setUser({ ...user, addresses: updatedAddresses });
    setIsAddingAddress(false);
    setNewAddress({ type: 'OZON' });
  };

  const handleDeleteAddress = (id: string) => {
    const updatedAddresses = (user.addresses || []).filter(a => a.id !== id);
    updateUser(user.id, { addresses: updatedAddresses });
    setUser({ ...user, addresses: updatedAddresses });
  };

  const deliveryTypeLabels: Record<DeliveryType, string> = {
    'OZON': 'Ozon',
    'WILDBERRIES': 'Wildberries',
    'YANDEX': 'Яндекс Маркет'
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-12">
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 md:p-8 border border-stone-100 shadow-xl flex flex-col"
        >
          <h3 className="text-xl md:text-2xl font-bold text-stone-900 mb-6">Личные данные</h3>
          
          <div className="space-y-4 mb-8 flex-1">
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-1">Имя</p>
              <p className="text-lg font-medium text-stone-900">{user.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-1">Фамилия</p>
              <p className="text-lg font-medium text-stone-900">{user.lastName || '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-1">Email</p>
              <p className="text-lg font-medium text-stone-900 break-all">{user.email}</p>
            </div>
          </div>

          <div className="pt-6 border-t border-stone-100">
            {isEditingPassword ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">Новый пароль</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    placeholder="Введите новый пароль"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button onClick={handleSavePassword} className="flex-1">Сохранить</Button>
                  <Button variant="outline" onClick={() => setIsEditingPassword(false)} className="flex-1">Отмена</Button>
                </div>
              </div>
            ) : (
              <Button 
                variant="outline" 
                onClick={() => setIsEditingPassword(true)}
                className="w-full flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                Изменить пароль
              </Button>
            )}
          </div>
        </motion.div>

        {/* Addresses Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-stone-100 shadow-xl flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl md:text-2xl font-bold text-stone-900">Адреса доставки</h3>
            <span className="text-sm text-stone-500">
              {user.addresses?.length || 0} / 3
            </span>
          </div>

          <div className="space-y-4 flex-1">
            {(!user.addresses || user.addresses.length === 0) && !isAddingAddress && (
              <div className="text-center py-8 md:py-12 px-4 text-stone-400 border-2 border-dashed border-stone-100 rounded-2xl">
                <MapPin className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <p className="text-sm md:text-base">У вас пока нет сохраненных адресов</p>
              </div>
            )}

            {user.addresses?.map(address => (
              <div key={address.id} className="p-4 rounded-2xl border border-stone-100 bg-stone-50 flex flex-col sm:flex-row sm:items-start justify-between gap-4 group">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider rounded-md">
                      {deliveryTypeLabels[address.type]}
                    </span>
                    <span className="font-medium text-stone-900">{address.recipientName}</span>
                  </div>
                  <p className="text-stone-600 mb-1 text-sm md:text-base">{address.address}</p>
                  <p className="text-sm text-stone-500">{address.phone}</p>
                </div>
                <button 
                  onClick={() => handleDeleteAddress(address.id)}
                  className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors sm:opacity-0 sm:group-hover:opacity-100 self-end sm:self-auto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {isAddingAddress && (
              <div className="p-4 md:p-6 rounded-2xl border border-stone-200 bg-white space-y-4">
                <h4 className="font-bold text-stone-900 mb-4">Новый адрес</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                      placeholder="Иванов Иван Иванович"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">Адрес пункта выдачи</label>
                    <input 
                      type="text" 
                      value={newAddress.address || ''}
                      onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                      placeholder="г. Москва, ул. Примерная, д. 1"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs uppercase tracking-widest text-stone-400 font-bold mb-2">Телефон</label>
                    <input 
                      type="tel" 
                      value={newAddress.phone || ''}
                      onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                      placeholder="+7 (999) 000-00-00"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-4">
                  <Button onClick={handleAddAddress} className="flex-1">Сохранить адрес</Button>
                  <Button variant="outline" onClick={() => setIsAddingAddress(false)} className="flex-1">Отмена</Button>
                </div>
              </div>
            )}
          </div>

          {!isAddingAddress && (user.addresses?.length || 0) < 3 && (
            <div className="pt-6 mt-4 border-t border-stone-100">
              <Button 
                variant="outline" 
                onClick={() => setIsAddingAddress(true)}
                className="w-full flex items-center justify-center gap-2 border-dashed"
              >
                <Plus className="w-4 h-4" />
                Добавить адрес
              </Button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Order History */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 md:mb-8 gap-2">
          <div>
            <h4 className="text-2xl md:text-3xl font-bold text-stone-900">История заказов</h4>
            <p className="text-sm md:text-base text-stone-500">Ваши последние приобретения</p>
          </div>
        </div>

        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 md:p-12 text-center border border-stone-100 border-dashed">
              <p className="text-stone-400 mb-4">У вас пока нет заказов</p>
              <Button variant="outline">Сделать первый заказ</Button>
            </div>
          ) : (
            orders.map(order => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 md:p-8 border border-stone-100 shadow-sm hover:shadow-xl transition-all flex flex-col gap-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-6">
                  <div>
                    <p className="text-xs text-stone-400 font-bold uppercase tracking-widest mb-1">
                      Заказ №{order.id} от {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                        order.status === 'DELIVERED' ? 'bg-emerald-50 text-emerald-600' : 
                        order.status === 'AWAITING_PAYMENT' ? 'bg-red-50 text-red-600' :
                        'bg-amber-50 text-amber-600'
                      }`}>
                        {order.status === 'DELIVERED' ? 'Доставлен' : 
                         order.status === 'PROCESSING' ? 'В обработке' : 
                         order.status === 'AWAITING_PAYMENT' ? 'Ожидает оплаты' : 
                         order.status === 'SHIPPED' ? 'Отправлен' : 
                         order.status === 'CANCELLED' ? 'Отменен' : order.status}
                      </span>
                      {order.status === 'AWAITING_PAYMENT' && (
                        <Button 
                          size="sm" 
                          onClick={() => handlePayment(order.id, order.total)}
                          disabled={payingOrderId === order.id}
                        >
                          {payingOrderId === order.id ? 'Получение ссылки...' : 'Оплатить'}
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-xs uppercase tracking-tighter text-stone-400 mb-1">Итоговая сумма</p>
                    <p className="text-2xl font-bold text-stone-900">{order.total} ₽</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div key={`${order.id}-item-${index}`} className="flex items-center gap-4 group">
                      <div className="w-16 h-16 rounded-2xl bg-stone-50 overflow-hidden flex-shrink-0 border border-stone-100">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" 
                        />
                      </div>
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h5 className="font-medium text-stone-900">{item.name}</h5>
                          <p className="text-sm text-stone-500">{item.weight}</p>
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                          <span className="text-stone-500">{item.quantity} шт.</span>
                          <span className="font-medium text-stone-900 min-w-[80px] text-right">{item.price * item.quantity} ₽</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {order.address && (
                  <div className="pt-4 border-t border-stone-100 text-sm text-stone-500 flex flex-col sm:flex-row gap-2 sm:gap-6">
                    <p><span className="font-medium text-stone-700">Доставка:</span> {deliveryTypeLabels[order.deliveryType as DeliveryType] || 'Не указана'}</p>
                    <p><span className="font-medium text-stone-700">Адрес:</span> {order.address}</p>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
