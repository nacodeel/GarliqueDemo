import React, { useState } from 'react';
import { Product, CartItem, User, Order, Batch, OrderStatus } from '../types';
import garlicImage from '../чеснок.png';
import { AppContext } from './AppContextInstance';

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Черный чеснок, целые головки',
    description: 'Наш фирменный ферментированный черный чеснок. Обладает мягким, сладковатым вкусом с нотками сухофруктов и бальзамика. Идеально подходит для гурманов.',
    price: 850,
    weight: '100г',
    image: garlicImage,
    category: 'bulbs',
    tags: ['Хит продаж', 'Натуральный'],
    batchId: 'B1'
  },
  {
    id: 'p2',
    name: 'Очищенные зубчики черного чеснока',
    description: 'Удобный формат для использования в кулинарии. Готовые к употреблению очищенные зубчики ферментированного чеснока.',
    price: 1200,
    weight: '150г',
    image: garlicImage,
    category: 'cloves',
    tags: ['Удобно', 'Премиум'],
    batchId: 'B1'
  },
  {
    id: 'p3',
    name: 'Паста из черного чеснока',
    description: 'Концентрированная паста для соусов, маринадов и заправок. Придает блюдам глубокий, насыщенный вкус умами.',
    price: 950,
    weight: '200г',
    image: garlicImage,
    category: 'paste',
    tags: ['Для соусов', 'Гурман'],
    batchId: 'B1'
  },
  {
    id: 'p4',
    name: 'Подарочный набор "Гурман"',
    description: 'Идеальный подарок для ценителей необычных вкусов: головки, зубчики и паста в стильной упаковке.',
    price: 2500,
    weight: '450г',
    image: garlicImage,
    category: 'bulbs',
    tags: ['Подарок', 'Премиум'],
    batchId: 'B1'
  },
  {
    id: 'p5',
    name: 'Черный чеснок в меду',
    description: 'Необычное сочетание ферментированного чеснока и натурального цветочного меда. Отлично подходит к сырам.',
    price: 700,
    weight: '120г',
    image: garlicImage,
    category: 'paste',
    tags: ['Новинка', 'Необычно'],
    batchId: 'B1'
  },
  {
    id: 'p6',
    name: 'Сушеный черный чеснок (слайсы)',
    description: 'Хрустящие слайсы черного чеснока. Отличная добавка к салатам, супам или в качестве самостоятельной закуски.',
    price: 600,
    weight: '50г',
    image: garlicImage,
    category: 'cloves',
    tags: ['Хрустящий', 'Закуска'],
    batchId: 'B1'
  }
];

const MOCK_BATCHES: Batch[] = [
  { id: 'B1', code: 'Партия #2401-A', rawWeightKg: 100, finishedWeightKg: 35, startDate: '2024-01-10', costRawMaterial: 25000, costEnergy: 5000, costOther: 2000, totalCost: 32000, status: 'COMPLETED', createdAt: '2024-01-10T08:00:00Z' },
  { id: 'B2', code: 'Партия #2402-B', rawWeightKg: 150, finishedWeightKg: 55, startDate: '2024-02-15', costRawMaterial: 38000, costEnergy: 7500, costOther: 3000, totalCost: 48500, status: 'COMPLETED', createdAt: '2024-02-15T09:30:00Z' },
  { id: 'B3', code: 'Партия #2403-C', rawWeightKg: 120, finishedWeightKg: 42, startDate: '2024-03-20', costRawMaterial: 30000, costEnergy: 6000, costOther: 2500, totalCost: 38500, status: 'COMPLETED', createdAt: '2024-03-20T10:15:00Z' },
  { id: 'B4', code: 'Партия #2404-A', rawWeightKg: 200, finishedWeightKg: 70, startDate: '2024-04-05', costRawMaterial: 50000, costEnergy: 10000, costOther: 4000, totalCost: 64000, status: 'FERMENTING', createdAt: '2024-04-05T11:45:00Z' },
  { id: 'B5', code: 'Партия #2405-B', rawWeightKg: 80, finishedWeightKg: 28, startDate: '2024-05-12', costRawMaterial: 20000, costEnergy: 4000, costOther: 1500, totalCost: 25500, status: 'PLANNED', createdAt: '2024-05-12T14:20:00Z' }
];

const MOCK_USERS: User[] = [
  { id: 'u1', email: 'admin@garlique.com', name: 'Алексей', lastName: 'Смирнов', role: 'ADMIN', points: 1500, addresses: [] },
  { id: 'u2', email: 'manager@garlique.com', name: 'Елена', lastName: 'Иванова', role: 'MANAGER', points: 0, addresses: [] },
  { id: 'u3', email: 'ivan.p@example.com', name: 'Иван', lastName: 'Петров', role: 'CUSTOMER', points: 350, addresses: [{ id: 'a1', type: 'OZON', address: 'г. Москва, ул. Тверская, д. 15, ПВЗ Ozon', phone: '+7 (999) 111-22-33', recipientName: 'Иван Петров' }], notes: 'Постоянный клиент, предпочитает целые головки.' },
  { id: 'u4', email: 'anna.s@example.com', name: 'Анна', lastName: 'Сидорова', role: 'CUSTOMER', points: 120, addresses: [{ id: 'a2', type: 'WILDBERRIES', address: 'г. Санкт-Петербург, Невский пр., д. 45, ПВЗ WB', phone: '+7 (999) 222-33-44', recipientName: 'Анна Сидорова' }] },
  { id: 'u5', email: 'm.kuznetsov@example.com', name: 'Михаил', lastName: 'Кузнецов', role: 'CUSTOMER', points: 800, addresses: [{ id: 'a3', type: 'YANDEX', address: 'г. Казань, ул. Баумана, д. 10, ПВЗ Яндекс', phone: '+7 (999) 333-44-55', recipientName: 'Михаил Кузнецов' }], notes: 'Владелец ресторана, заказывает оптом пасту.' },
  { id: 'u6', email: 'olga.v@example.com', name: 'Ольга', lastName: 'Васильева', role: 'CUSTOMER', points: 50, addresses: [{ id: 'a4', type: 'OZON', address: 'г. Екатеринбург, ул. Вайнера, д. 20, ПВЗ Ozon', phone: '+7 (999) 444-55-66', recipientName: 'Ольга Васильева' }] },
  { id: 'u7', email: 'dmitry.n@example.com', name: 'Дмитрий', lastName: 'Николаев', role: 'CUSTOMER', points: 0, addresses: [{ id: 'a5', type: 'WILDBERRIES', address: 'г. Новосибирск, Красный пр., д. 30, ПВЗ WB', phone: '+7 (999) 555-66-77', recipientName: 'Дмитрий Николаев' }] },
  { id: 'u8', email: 'ekaterina.m@example.com', name: 'Екатерина', lastName: 'Михайлова', role: 'CUSTOMER', points: 420, addresses: [{ id: 'a6', type: 'YANDEX', address: 'г. Нижний Новгород, ул. Покровская, д. 5, ПВЗ Яндекс', phone: '+7 (999) 666-77-88', recipientName: 'Екатерина Михайлова' }] },
  { id: 'u9', email: 'sergey.f@example.com', name: 'Сергей', lastName: 'Федоров', role: 'CUSTOMER', points: 15, addresses: [{ id: 'a7', type: 'OZON', address: 'г. Челябинск, ул. Кирова, д. 12, ПВЗ Ozon', phone: '+7 (999) 777-88-99', recipientName: 'Сергей Федоров' }] },
  { id: 'u10', email: 'maria.z@example.com', name: 'Мария', lastName: 'Захарова', role: 'CUSTOMER', points: 950, addresses: [{ id: 'a8', type: 'WILDBERRIES', address: 'г. Самара, ул. Куйбышева, д. 25, ПВЗ WB', phone: '+7 (999) 888-99-00', recipientName: 'Мария Захарова' }], notes: 'Часто берет подарочные наборы.' },
  { id: 'u11', email: 'alexander.b@example.com', name: 'Александр', lastName: 'Борисов', role: 'CUSTOMER', points: 60, addresses: [{ id: 'a9', type: 'YANDEX', address: 'г. Омск, ул. Ленина, д. 18, ПВЗ Яндекс', phone: '+7 (999) 999-00-11', recipientName: 'Александр Борисов' }] },
  { id: 'u12', email: 'natalia.g@example.com', name: 'Наталья', lastName: 'Григорьева', role: 'CUSTOMER', points: 210, addresses: [{ id: 'a10', type: 'OZON', address: 'г. Ростов-на-Дону, ул. Садовая, д. 40, ПВЗ Ozon', phone: '+7 (999) 000-11-22', recipientName: 'Наталья Григорьева' }] },
  { id: 'u13', email: 'pavel.d@example.com', name: 'Павел', lastName: 'Дмитриев', role: 'CUSTOMER', points: 0, addresses: [] }
];

const MOCK_ORDERS: Order[] = [
  { id: 'ORD-1001', userId: 'u3', items: [{ ...MOCK_PRODUCTS[0], quantity: 2 }, { ...MOCK_PRODUCTS[1], quantity: 1 }], total: 2900, status: 'DELIVERED', createdAt: '2024-01-15T10:00:00Z', address: 'г. Москва, ул. Тверская, д. 15, ПВЗ Ozon', deliveryType: 'OZON', recipientName: 'Иван Петров', recipientPhone: '+7 (999) 111-22-33' },
  { id: 'ORD-1002', userId: 'u5', items: [{ ...MOCK_PRODUCTS[2], quantity: 5 }], total: 4750, status: 'DELIVERED', createdAt: '2024-02-05T14:30:00Z', address: 'г. Казань, ул. Баумана, д. 10, ПВЗ Яндекс', deliveryType: 'YANDEX', recipientName: 'Михаил Кузнецов', recipientPhone: '+7 (999) 333-44-55' },
  { id: 'ORD-1003', userId: 'u4', items: [{ ...MOCK_PRODUCTS[3], quantity: 1 }], total: 2500, status: 'SHIPPED', createdAt: '2024-03-10T09:15:00Z', address: 'г. Санкт-Петербург, Невский пр., д. 45, ПВЗ WB', deliveryType: 'WILDBERRIES', recipientName: 'Анна Сидорова', recipientPhone: '+7 (999) 222-33-44' },
  { id: 'ORD-1004', userId: 'u10', items: [{ ...MOCK_PRODUCTS[3], quantity: 3 }], total: 7500, status: 'PROCESSING', createdAt: '2024-03-18T16:45:00Z', address: 'г. Самара, ул. Куйбышева, д. 25, ПВЗ WB', deliveryType: 'WILDBERRIES', recipientName: 'Мария Захарова', recipientPhone: '+7 (999) 888-99-00' },
  { id: 'ORD-1005', userId: 'u6', items: [{ ...MOCK_PRODUCTS[4], quantity: 2 }], total: 1400, status: 'AWAITING_PAYMENT', createdAt: '2024-03-20T11:20:00Z', address: 'г. Екатеринбург, ул. Вайнера, д. 20, ПВЗ Ozon', deliveryType: 'OZON', recipientName: 'Ольга Васильева', recipientPhone: '+7 (999) 444-55-66' },
  { id: 'ORD-1006', userId: 'u8', items: [{ ...MOCK_PRODUCTS[5], quantity: 4 }], total: 2400, status: 'DELIVERED', createdAt: '2024-01-25T13:10:00Z', address: 'г. Нижний Новгород, ул. Покровская, д. 5, ПВЗ Яндекс', deliveryType: 'YANDEX', recipientName: 'Екатерина Михайлова', recipientPhone: '+7 (999) 666-77-88' },
  { id: 'ORD-1007', userId: 'u3', items: [{ ...MOCK_PRODUCTS[0], quantity: 1 }], total: 850, status: 'PROCESSING', createdAt: '2024-03-21T08:05:00Z', address: 'г. Москва, ул. Тверская, д. 15, ПВЗ Ozon', deliveryType: 'OZON', recipientName: 'Иван Петров', recipientPhone: '+7 (999) 111-22-33' },
  { id: 'ORD-1008', userId: 'u12', items: [{ ...MOCK_PRODUCTS[1], quantity: 2 }, { ...MOCK_PRODUCTS[4], quantity: 1 }], total: 3100, status: 'CANCELLED', createdAt: '2024-02-28T15:50:00Z', address: 'г. Ростов-на-Дону, ул. Садовая, д. 40, ПВЗ Ozon', deliveryType: 'OZON', recipientName: 'Наталья Григорьева', recipientPhone: '+7 (999) 000-11-22' },
  { id: 'ORD-1009', userId: 'u5', items: [{ ...MOCK_PRODUCTS[2], quantity: 10 }], total: 9500, status: 'SHIPPED', createdAt: '2024-03-15T10:30:00Z', address: 'г. Казань, ул. Баумана, д. 10, ПВЗ Яндекс', deliveryType: 'YANDEX', recipientName: 'Михаил Кузнецов', recipientPhone: '+7 (999) 333-44-55' },
  { id: 'ORD-1010', userId: 'u11', items: [{ ...MOCK_PRODUCTS[5], quantity: 1 }], total: 600, status: 'DELIVERED', createdAt: '2024-01-05T12:00:00Z', address: 'г. Омск, ул. Ленина, д. 18, ПВЗ Яндекс', deliveryType: 'YANDEX', recipientName: 'Александр Борисов', recipientPhone: '+7 (999) 999-00-11' },
  { id: 'ORD-1011', userId: 'u9', items: [{ ...MOCK_PRODUCTS[0], quantity: 1 }, { ...MOCK_PRODUCTS[5], quantity: 2 }], total: 2050, status: 'AWAITING_PAYMENT', createdAt: '2024-03-22T09:40:00Z', address: 'г. Челябинск, ул. Кирова, д. 12, ПВЗ Ozon', deliveryType: 'OZON', recipientName: 'Сергей Федоров', recipientPhone: '+7 (999) 777-88-99' },
  { id: 'ORD-1012', userId: 'u7', items: [{ ...MOCK_PRODUCTS[3], quantity: 1 }], total: 2500, status: 'PROCESSING', createdAt: '2024-03-19T17:25:00Z', address: 'г. Новосибирск, Красный пр., д. 30, ПВЗ WB', deliveryType: 'WILDBERRIES', recipientName: 'Дмитрий Николаев', recipientPhone: '+7 (999) 555-66-77' }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [batches, setBatches] = useState<Batch[]>(MOCK_BATCHES);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);

  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
  };

  const updateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => 
      p.id === productId ? { ...p, ...updates } : p
    ));
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status } : order
    ));
  };

  const updateOrder = (orderId: string, updates: Partial<Order>) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, ...updates } : order
    ));
  };

  const addBatch = (batch: Batch) => {
    setBatches(prev => [batch, ...prev]);
  };

  const updateBatch = (batchId: string, updates: Partial<Batch>) => {
    setBatches(prev => prev.map(batch => 
      batch.id === batchId ? { ...batch, ...updates } : batch
    ));
  };

  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => 
      u.id === userId ? { ...u, ...updates } : u
    ));
  };

  return (
    <AppContext.Provider value={{
      user, setUser,
      cart, addToCart, removeFromCart, clearCart,
      orders, addOrder, updateOrderStatus, updateOrder,
      batches, addBatch, updateBatch,
      products, addProduct, updateProduct,
      users, updateUser
    }}>
      {children}
    </AppContext.Provider>
  );
};
