import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/useApp';
import { Button } from './Button';
import { ActionMenu } from './ActionMenu';
import { DashboardAnalytics } from './DashboardAnalytics';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Plus, 
  Search,
  Activity,
  Users,
  MessageSquare,
  Package,
  LogOut,
  ArrowLeft,
  Image as ImageIcon,
  User as UserIcon,
  ChevronUp,
  Menu,
  X,
  Save
} from 'lucide-react';
import { Pagination } from './Pagination';
import { Product, Batch, User, OrderStatus } from '../types';

interface AdminProps {
  onExit: () => void;
  onSwitchToProfile: () => void;
}

type TabType = 'dashboard' | 'customers' | 'orders' | 'messenger' | 'batches' | 'products' | 'create-batch' | 'create-product' | 'edit-order' | 'client-details' | 'edit-user';

const generateId = () => Date.now().toString(36);

function usePagination<T>(items: T[], itemsPerPage = 10) {
  const [page, setPage] = useState(1);
  
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const paginatedItems = items.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return { paginatedItems, page, totalPages, setPage };
}

export const Admin: React.FC<AdminProps> = ({ onExit, onSwitchToProfile }) => {
  const { user, batches, orders, products, users, updateUser, addBatch, updateBatch, addProduct, updateProduct } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [previousTab, setPreviousTab] = useState<TabType | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState<string | null>('1');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Record<string, {text: string, isSender: boolean, time: string}[]>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
  const [range, setRange] = useState<'day' | 'week' | 'month' | 'year'>('month');

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    let aVal: string | number = '';
    let bVal: string | number = '';
    
    if (key === 'name') { aVal = a.name; bVal = b.name; }
    else if (key === 'email') { aVal = a.email; bVal = b.email; }
    else if (key === 'orders') { 
      aVal = orders.filter(o => o.userId === a.id).length; 
      bVal = orders.filter(o => o.userId === b.id).length; 
    }
    else if (key === 'totalSpent') {
      aVal = orders.filter(o => o.userId === a.id).reduce((sum, o) => sum + o.total, 0);
      bVal = orders.filter(o => o.userId === b.id).reduce((sum, o) => sum + o.total, 0);
    }
    else if (key === 'createdAt') { aVal = a.createdAt || ''; bVal = b.createdAt || ''; }

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.recipientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    users.find(u => u.id === o.userId)?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (!sortConfig) return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    const { key, direction } = sortConfig;
    let aVal: string | number = '';
    let bVal: string | number = '';
    
    if (key === 'id') { aVal = a.id; bVal = b.id; }
    else if (key === 'total') { aVal = a.total; bVal = b.total; }
    else if (key === 'status') { aVal = a.status; bVal = b.status; }
    else if (key === 'createdAt') { aVal = a.createdAt; bVal = b.createdAt; }

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredBatches = batches.filter(b => 
    b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedBatches = [...filteredBatches].sort((a, b) => {
    if (!sortConfig) return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    const { key, direction } = sortConfig;
    let aVal: string | number = '';
    let bVal: string | number = '';
    
    if (key === 'code') { aVal = a.code; bVal = b.code; }
    else if (key === 'rawWeightKg') { aVal = a.rawWeightKg; bVal = b.rawWeightKg; }
    else if (key === 'status') { aVal = a.status; bVal = b.status; }
    else if (key === 'createdAt') { aVal = a.createdAt; bVal = b.createdAt; }

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    let aVal: string | number = '';
    let bVal: string | number = '';
    
    if (key === 'name') { aVal = a.name; bVal = b.name; }
    else if (key === 'price') { aVal = a.price; bVal = b.price; }
    else if (key === 'category') { aVal = a.category; bVal = b.category; }

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const { paginatedItems: paginatedUsers, page: usersPage, totalPages: usersTotalPages, setPage: setUsersPage } = usePagination(sortedUsers);
  const { paginatedItems: paginatedOrders, page: ordersPage, totalPages: ordersTotalPages, setPage: setOrdersPage } = usePagination(sortedOrders);
  const { paginatedItems: paginatedBatches, page: batchesPage, totalPages: batchesTotalPages, setPage: setBatchesPage } = usePagination(sortedBatches);
  const { paginatedItems: paginatedProducts, page: productsPage, totalPages: productsTotalPages, setPage: setProductsPage } = usePagination(sortedProducts);

  useEffect(() => {
    setUsersPage(1);
    setOrdersPage(1);
    setBatchesPage(1);
    setProductsPage(1);
  }, [searchQuery, sortConfig, setUsersPage, setOrdersPage, setBatchesPage, setProductsPage]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSendMessage = () => {
    if (!selectedChatId || !chatInput.trim()) return;
    
    const newMessage = { text: chatInput, isSender: true, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    
    setChatMessages(prev => ({
      ...prev,
      [selectedChatId]: [...(prev[selectedChatId] || []), newMessage]
    }));
    setChatInput('');

    // Simulate reply
    setTimeout(() => {
      const reply = { text: 'Спасибо за сообщение, мы скоро вам ответим!', isSender: false, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
      setChatMessages(prev => ({
        ...prev,
        [selectedChatId]: [...(prev[selectedChatId] || []), reply]
      }));
    }, 1500);
  };

  const handleNavigate = (tab: TabType) => {
    setPreviousTab(activeTab);
    setActiveTab(tab);
    setSearchQuery('');
    setSortConfig(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // New Batch Form State
  const [newBatch, setNewBatch] = useState<Partial<Batch>>({
    code: '',
    rawWeightKg: 0,
    startDate: new Date().toISOString().split('T')[0],
    status: 'PLANNED',
    costRawMaterial: 0,
    costEnergy: 0,
    costOther: 0,
    totalCost: 0,
    createdAt: new Date().toISOString()
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  // New Product Form State
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    weight: '',
    image: '',
    category: 'bulbs',
    tags: [],
    batchId: ''
  });

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatch.code) return;
    
    const totalCost = (newBatch.costRawMaterial || 0) + (newBatch.costEnergy || 0) + (newBatch.costOther || 0);

    if (newBatch.id) {
      updateBatch(newBatch.id, { ...newBatch, totalCost } as Batch);
    } else {
      addBatch({
        id: generateId(),
        code: newBatch.code,
        rawWeightKg: Number(newBatch.rawWeightKg),
        startDate: newBatch.startDate || new Date().toISOString().split('T')[0],
        costRawMaterial: Number(newBatch.costRawMaterial),
        costEnergy: Number(newBatch.costEnergy),
        costOther: Number(newBatch.costOther),
        totalCost,
        status: 'PLANNED',
        createdAt: new Date().toISOString()
      });
    }
    setActiveTab('batches');
    setNewBatch({ 
      code: '', 
      rawWeightKg: 0, 
      startDate: new Date().toISOString().split('T')[0], 
      status: 'PLANNED',
      costRawMaterial: 0,
      costEnergy: 0,
      costOther: 0,
      totalCost: 0,
      createdAt: new Date().toISOString()
    });
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;

    if (newProduct.id) {
      updateProduct(newProduct.id, newProduct);
    } else {
      addProduct({
        id: generateId(),
        name: newProduct.name,
        description: newProduct.description || '',
        price: Number(newProduct.price),
        weight: newProduct.weight || '',
        image: newProduct.image || 'https://picsum.photos/seed/garlic/500/500?grayscale',
        category: newProduct.category || 'bulbs',
        tags: newProduct.tags || [],
        batchId: newProduct.batchId
      });
    }
    setActiveTab('products');
    setNewProduct({ name: '', description: '', price: 0, weight: '', image: '', category: 'bulbs', tags: [], batchId: '' });
  };

  const navItems = [
    { id: 'dashboard', label: 'Главная', icon: LayoutDashboard },
    { id: 'customers', label: 'Клиенты', icon: Users },
    { id: 'orders', label: 'Заказы', icon: ShoppingCart },
    { id: 'messenger', label: 'Мессенджер', icon: MessageSquare },
    { id: 'batches', label: 'Партии', icon: Activity },
    { id: 'products', label: 'Товары', icon: Package },
  ] as const;

  const renderNavbar = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Аналитика</h2>
            <div className="flex bg-stone-100 rounded-lg p-1">
              {(['day', 'week', 'month', 'year'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${range === r ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-900'}`}
                >
                  {r === 'day' ? 'День' : r === 'week' ? 'Неделя' : r === 'month' ? 'Месяц' : 'Год'}
                </button>
              ))}
            </div>
          </div>
        );
      case 'batches':
        return (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Поиск по коду или статусу..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
            <Button onClick={() => setActiveTab('create-batch')} className="flex items-center gap-2 rounded-xl">
              <Plus className="w-4 h-4" />
              Добавить партию
            </Button>
          </div>
        );
      case 'create-batch':
        return (
          <div className="flex items-center gap-4 w-full">
            <button 
              onClick={() => setActiveTab('batches')}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-stone-900">
              {newBatch.id ? 'Редактирование партии' : 'Новая партия'}
            </h2>
          </div>
        );
      case 'products':
        return (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Поиск по названию или категории..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
            <Button onClick={() => setActiveTab('create-product')} className="flex items-center gap-2 rounded-xl">
              <Plus className="w-4 h-4" />
              Добавить товар
            </Button>
          </div>
        );
      case 'create-product':
        return (
          <div className="flex items-center gap-4 w-full">
            <button 
              onClick={() => setActiveTab('products')}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-stone-900">
              {newProduct.id ? 'Редактирование товара' : 'Новый товар'}
            </h2>
          </div>
        );
      case 'orders':
        return (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Поиск по номеру или клиенту..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
          </div>
        );
      case 'edit-order':
        return (
          <div className="flex items-center gap-4 w-full">
            <button 
              onClick={() => setActiveTab(previousTab === 'client-details' ? 'client-details' : 'orders')}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-stone-900">
              Заказ {editingOrder?.id}
            </h2>
          </div>
        );
      case 'customers':
        return (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Поиск клиента..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
          </div>
        );
      case 'client-details':
        return (
          <div className="flex items-center gap-4 w-full">
            <button 
              onClick={() => {
                if (previousTab && previousTab !== 'client-details') {
                  setActiveTab(previousTab);
                  setPreviousTab(null);
                } else {
                  setActiveTab('customers');
                }
              }}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-stone-900">
              Карточка клиента
            </h2>
          </div>
        );
      case 'edit-user':
        return (
          <div className="flex items-center gap-4 w-full">
            <button 
              onClick={() => setActiveTab('client-details')}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-stone-900">
              Редактирование клиента
            </h2>
          </div>
        );
      case 'messenger':
        return (
          <div className="flex items-center gap-4 w-full">
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Мессенджер</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-[#fafaf9] font-sans overflow-hidden">
      {/* Mobile Menu Button */}
      <button 
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-full shadow-md text-stone-900"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-stone-900/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:relative inset-y-0 left-0 z-40 w-64 bg-white border-r border-stone-200 p-6 flex flex-col gap-8 h-full flex-shrink-0 transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="px-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">Garlique</h1>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Админ-панель</p>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden p-2 text-stone-400 hover:text-stone-900"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || 
              (item.id === 'customers' && (activeTab === 'client-details' || activeTab === 'edit-user')) ||
              (item.id === 'orders' && activeTab === 'edit-order') ||
              (item.id === 'batches' && activeTab === 'create-batch') ||
              (item.id === 'products' && activeTab === 'create-product');
            
            return (
              <button 
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive ? 'bg-stone-900 text-white shadow-md' : 'text-stone-500 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-stone-100 relative">
          <button 
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="w-full flex items-center justify-between p-2 hover:bg-stone-50 rounded-xl transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold">
                {user?.name?.[0] || 'A'}
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-stone-900">{user?.name || 'Администратор'} {user?.lastName || ''}</p>
                <p className="text-[10px] text-stone-400">{user?.email || 'admin@garlique.com'}</p>
              </div>
            </div>
            <ChevronUp className={`w-4 h-4 text-stone-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isUserMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full left-0 w-full mb-2 bg-white rounded-2xl shadow-2xl border border-stone-100 p-2 overflow-hidden z-50"
              >
                <button 
                  onClick={() => {
                    onSwitchToProfile();
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 rounded-xl transition-colors"
                >
                  <UserIcon size={18} className="text-stone-400" />
                  Профиль клиента
                </button>
                <div className="h-px bg-stone-100 my-1" />
                <button 
                  onClick={() => {
                    onExit();
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut size={18} />
                  Выйти на сайт
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#fafaf9] flex flex-col overflow-hidden">
        {/* Global Sticky Navbar */}
        <header className="bg-white border-b border-stone-200 px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 z-10 shrink-0 min-h-[73px]">
          {renderNavbar()}
        </header>

        <div className="flex-1 w-full overflow-y-auto no-scrollbar relative">
          
          {/* Dashboard */}
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-10">
              <DashboardAnalytics range={range} />
            </motion.div>
          )}

          {/* Batches */}
          {activeTab === 'batches' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white min-h-full">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 border-b border-stone-100 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('code')}>
                          Название {sortConfig?.key === 'code' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('rawWeightKg')}>
                          Объем {sortConfig?.key === 'rawWeightKg' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500">Прогресс</th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('status')}>
                          Статус {sortConfig?.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 text-right">Действия</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {paginatedBatches.map(batch => (
                        <tr key={batch.id} data-batch-id={batch.id} className="hover:bg-stone-50/50 transition-colors group">
                          <td className="px-6 py-4">
                            <p className="font-bold text-stone-900">{batch.code}</p>
                            <p className="text-xs text-stone-400 mt-1">Старт: {batch.startDate}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-stone-900">{batch.rawWeightKg} кг</p>
                            <p className="text-xs text-stone-500 mt-1">Сырье</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="w-24 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ${
                                  batch.status === 'COMPLETED' ? 'bg-emerald-500 w-full' : 
                                  batch.status === 'FERMENTING' ? 'bg-amber-500 w-1/2' : 'bg-stone-300 w-0'
                                }`}
                              />
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              batch.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' : 
                              batch.status === 'FERMENTING' ? 'bg-amber-50 text-amber-700 border border-amber-200/50' : 
                              'bg-stone-100 text-stone-600 border border-stone-200'
                            }`}>
                              {batch.status === 'COMPLETED' ? 'Готово' : batch.status === 'FERMENTING' ? 'Ферментация' : 'Запланировано'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <ActionMenu actions={[
                              { label: 'Редактировать', onClick: () => { setNewBatch(batch); setActiveTab('create-batch'); } },
                              { label: 'Архивировать', onClick: () => { /* Archive logic */ } },
                              { label: 'Удалить', onClick: () => { /* Delete logic */ }, className: 'text-red-600 hover:bg-red-50' }
                            ]} />
                          </td>
                        </tr>
                      ))}
                      {paginatedBatches.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-stone-400">
                            Нет активных партий
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination currentPage={batchesPage} totalPages={batchesTotalPages} onPageChange={setBatchesPage} />
            </motion.div>
          )}

          {/* Create Batch */}
          {activeTab === 'create-batch' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white min-h-full p-4 sm:p-6 lg:p-8">
              <div className="max-w-2xl mx-auto">
                <form onSubmit={handleCreateBatch} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Название партии / Код *</label>
                  <input 
                    type="text" 
                    required
                    value={newBatch.code || ''}
                    onChange={e => setNewBatch({...newBatch, code: e.target.value})}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                    placeholder="Например: Партия #2406-C"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Сырой вес (кг) *</label>
                    <input 
                      type="number" 
                      required
                      min="0"
                      step="0.001"
                      value={newBatch.rawWeightKg || ''}
                      onChange={e => setNewBatch({...newBatch, rawWeightKg: Number(e.target.value)})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                      placeholder="500.000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Итоговый вес (кг)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.001"
                      value={newBatch.finishedWeightKg || ''}
                      onChange={e => setNewBatch({...newBatch, finishedWeightKg: Number(e.target.value)})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                      placeholder="450.000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Дата закладки *</label>
                    <input 
                      type="date" 
                      required
                      value={newBatch.startDate}
                      onChange={e => setNewBatch({...newBatch, startDate: e.target.value})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all text-stone-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Дата приготовления</label>
                    <input 
                      type="date" 
                      value={newBatch.readyDate || ''}
                      onChange={e => setNewBatch({...newBatch, readyDate: e.target.value})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all text-stone-700"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Сырье (₽)</label>
                    <input 
                      type="number" 
                      value={newBatch.costRawMaterial || ''}
                      onChange={e => setNewBatch({...newBatch, costRawMaterial: Number(e.target.value)})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Энергия (₽)</label>
                    <input 
                      type="number" 
                      value={newBatch.costEnergy || ''}
                      onChange={e => setNewBatch({...newBatch, costEnergy: Number(e.target.value)})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Прочее (₽)</label>
                    <input 
                      type="number" 
                      value={newBatch.costOther || ''}
                      onChange={e => setNewBatch({...newBatch, costOther: Number(e.target.value)})}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Итоговая себестоимость (₽)</label>
                    <input 
                      type="number" 
                      disabled
                      value={((newBatch.costRawMaterial || 0) + (newBatch.costEnergy || 0) + (newBatch.costOther || 0)).toFixed(2)}
                      className="w-full px-4 py-2.5 bg-stone-100 border border-stone-200 rounded-xl text-stone-500 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Себестоимость за грамм (₽/г)</label>
                    <input 
                      type="number" 
                      disabled
                      value={
                        (newBatch.finishedWeightKg && newBatch.finishedWeightKg > 0) 
                          ? (((newBatch.costRawMaterial || 0) + (newBatch.costEnergy || 0) + (newBatch.costOther || 0)) / (newBatch.finishedWeightKg * 1000)).toFixed(4)
                          : '0.0000'
                      }
                      className="w-full px-4 py-2.5 bg-stone-100 border border-stone-200 rounded-xl text-stone-500 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Заметки</label>
                  <textarea 
                    rows={3}
                    value={newBatch.notes || ''}
                    onChange={e => setNewBatch({...newBatch, notes: e.target.value})}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all resize-none"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setActiveTab('batches')} className="rounded-xl">
                    Отмена
                  </Button>
                  <Button type="submit" className="rounded-xl">
                    {newBatch.id ? 'Сохранить изменения' : 'Создать партию'}
                  </Button>
                </div>
              </form>
              </div>
            </motion.div>
          )}

          {/* Products */}
          {activeTab === 'products' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white min-h-full flex flex-col">
              <div className="sticky top-0 z-10 flex items-center gap-4 px-4 sm:px-6 lg:px-8 py-3 bg-stone-50 border-b border-stone-100 text-sm text-stone-500">
                <span className="font-medium">Сортировка:</span>
                <button onClick={() => handleSort('name')} className={`hover:text-stone-900 ${sortConfig?.key === 'name' ? 'text-stone-900 font-bold' : ''}`}>
                  Название {sortConfig?.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </button>
                <button onClick={() => handleSort('price')} className={`hover:text-stone-900 ${sortConfig?.key === 'price' ? 'text-stone-900 font-bold' : ''}`}>
                  Цена {sortConfig?.key === 'price' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4 sm:p-6 lg:p-8">
                {paginatedProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden flex flex-col group">
                    <div className="h-48 bg-stone-100 relative">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      {product.batchId && (
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest text-stone-900">
                          Партия: {batches.find(b => b.id === product.batchId)?.code || product.batchId}
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col relative">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-stone-900">{product.name}</h3>
                        <span className="font-medium text-amber-700">{product.price} ₽</span>
                      </div>
                      <p className="text-xs text-stone-500 line-clamp-2 mb-4 flex-1">{product.description}</p>
                      <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                        <span className="text-xs font-medium text-stone-400 bg-stone-50 px-2 py-1 rounded-md">{product.weight}</span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setNewProduct(product);
                              setActiveTab('create-product');
                            }}
                            className="p-1.5 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-stone-900 transition-colors text-xs font-medium"
                          >
                            Редактировать
                          </button>
                          <button 
                            onClick={() => {
                              // Delete logic here
                            }}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-stone-400 hover:text-red-500 transition-colors text-xs font-medium"
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {paginatedProducts.length === 0 && (
                <div className="px-6 py-12 text-center text-stone-400">
                  Товары не найдены
                </div>
              )}
              <Pagination currentPage={productsPage} totalPages={productsTotalPages} onPageChange={setProductsPage} />
            </motion.div>
          )}

          {/* Create Product */}
          {activeTab === 'create-product' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white min-h-full p-4 sm:p-6 lg:p-8">
              <div className="max-w-3xl mx-auto">
                <form onSubmit={handleCreateProduct} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">Название товара</label>
                      <input 
                        type="text" 
                        required
                        value={newProduct.name}
                        onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">Цена (₽)</label>
                        <input 
                          type="number" 
                          required
                          min="0"
                          value={newProduct.price || ''}
                          onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})}
                          className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">Вес/Объем</label>
                        <input 
                          type="text" 
                          required
                          value={newProduct.weight}
                          onChange={e => setNewProduct({...newProduct, weight: e.target.value})}
                          placeholder="Например: 250г"
                          className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">Привязка к партии (опционально)</label>
                      <select 
                        value={newProduct.batchId || ''}
                        onChange={e => setNewProduct({...newProduct, batchId: e.target.value})}
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all text-stone-700"
                      >
                        <option value="">Без привязки</option>
                        {batches.map(b => (
                          <option key={b.id} value={b.id}>{b.name} ({b.status === 'completed' ? 'Готова' : 'В процессе'})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">Фотография товара</label>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                      />
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const file = e.dataTransfer.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewProduct(prev => ({ ...prev, image: reader.result as string }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className={`mt-2 h-48 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-stone-400 cursor-pointer transition-all ${
                          newProduct.image ? 'border-stone-300' : 'border-stone-200 hover:border-stone-400 hover:bg-stone-50'
                        }`}
                      >
                        {newProduct.image ? (
                          <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                        ) : (
                          <>
                            <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                            <span className="text-sm">Нажмите или перетащите фото</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">Описание</label>
                      <textarea 
                        rows={3}
                        value={newProduct.description}
                        onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-stone-100 flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setActiveTab('products')} className="rounded-xl">
                    Отмена
                  </Button>
                  <Button type="submit" className="rounded-xl">
                    Сохранить товар
                  </Button>
                </div>
              </form>
              </div>
            </motion.div>
          )}

          {/* Edit Order */}
          {activeTab === 'edit-order' && editingOrder && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white min-h-full p-4 sm:p-6 lg:p-8">
              <div className="max-w-3xl mx-auto">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                      <h3 className="text-lg font-bold text-stone-900 mb-4">Информация о заказе</h3>
                      <div className="space-y-4">
                        <p className="text-sm"><span className="text-stone-500">Дата:</span> {new Date(editingOrder.createdAt).toLocaleString('ru-RU')}</p>
                        <p className="text-sm"><span className="text-stone-500">Клиент:</span> {users.find(u => u.id === editingOrder.userId)?.name}</p>
                        <p className="text-sm"><span className="text-stone-500">Телефон:</span> {editingOrder.recipientPhone || 'Не указан'}</p>
                        <p className="text-sm"><span className="text-stone-500">Адрес:</span> {editingOrder.address}</p>
                        <p className="text-lg font-bold"><span className="text-stone-500 text-sm font-normal">Итого:</span> {
                          editingOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0) + (editingOrder.deliveryCost || 0)
                        } ₽</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-stone-900 mb-4">Товары</h3>
                      <div className="space-y-2 mb-6">
                        {editingOrder.items.map(item => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span>{item.name} x {item.quantity}</span>
                            <span>{item.price * item.quantity} ₽</span>
                          </div>
                        ))}
                      </div>
                      <h3 className="text-lg font-bold text-stone-900 mb-4">Заметки о клиенте</h3>
                      <p className="text-sm text-stone-600 bg-stone-50 p-3 rounded-xl">
                        {users.find(u => u.id === editingOrder.userId)?.notes || 'Заметок нет'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-stone-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">Статус заказа</label>
                      <select 
                        value={editingOrder.status}
                        onChange={e => setEditingOrder({...editingOrder, status: e.target.value as OrderStatus})}
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all text-stone-700"
                      >
                        <option value="PENDING">В ожидании</option>
                        <option value="AWAITING_PAYMENT">Ожидает оплаты</option>
                        <option value="PAID">Оплачен</option>
                        <option value="PROCESSING">В обработке</option>
                        <option value="SHIPPED">Отправлен</option>
                        <option value="DELIVERED">Доставлен</option>
                        <option value="CANCELLED">Отменен</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">Стоимость доставки (₽)</label>
                      <input 
                        type="number" 
                        min="0"
                        value={editingOrder.deliveryCost || ''}
                        onChange={e => setEditingOrder({...editingOrder, deliveryCost: Number(e.target.value)})}
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/10 transition-all text-stone-700"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-stone-100 flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setActiveTab(previousTab === 'client-details' ? 'client-details' : 'orders')} className="rounded-xl">
                      Отмена
                    </Button>
                    <Button onClick={() => {
                      const itemsTotal = editingOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
                      const newTotal = itemsTotal + (editingOrder.deliveryCost || 0);
                      
                      updateOrder(editingOrder.id, { 
                        status: editingOrder.status,
                        deliveryCost: editingOrder.deliveryCost || 0,
                        total: newTotal
                      });
                      setActiveTab(previousTab === 'client-details' ? 'client-details' : 'orders');
                    }} className="rounded-xl">
                      Сохранить
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Orders */}
          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white min-h-full">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 border-b border-stone-100 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('id')}>
                          Заказ {sortConfig?.key === 'id' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500">Клиент</th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('total')}>
                          Сумма {sortConfig?.key === 'total' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('status')}>
                          Статус {sortConfig?.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('createdAt')}>
                          Дата {sortConfig?.key === 'createdAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 text-right">Действия</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {paginatedOrders.map(order => {
                        const orderUser = users.find(u => u.id === order.userId);
                        return (
                          <tr key={order.id} className="hover:bg-stone-50/50 transition-colors">
                            <td className="px-6 py-4 font-bold text-stone-900">{order.id}</td>
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => { if (orderUser) { setSelectedClient(orderUser); handleNavigate('client-details'); } }}
                                className="text-stone-900 hover:text-stone-600 font-medium underline"
                              >
                                {orderUser?.name || 'Неизвестный'} {orderUser?.lastName || ''}
                              </button>
                            </td>
                            <td className="px-6 py-4 font-medium text-stone-900">{order.total} ₽</td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                                order.status === 'DELIVERED' ? 'bg-emerald-50 text-emerald-700' :
                                order.status === 'PROCESSING' ? 'bg-blue-50 text-blue-700' :
                                order.status === 'AWAITING_PAYMENT' ? 'bg-red-50 text-red-700' :
                                'bg-amber-50 text-amber-700'
                              }`}>
                                {order.status === 'DELIVERED' ? 'Доставлен' : 
                                 order.status === 'PROCESSING' ? 'В обработке' : 
                                 order.status === 'AWAITING_PAYMENT' ? 'Ожидает оплаты' : 
                                 order.status === 'SHIPPED' ? 'Отправлен' : 
                                 order.status === 'CANCELLED' ? 'Отменен' : order.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-stone-600">{new Date(order.createdAt).toLocaleDateString('ru-RU')}</td>
                            <td className="px-6 py-4 text-right">
                              <ActionMenu actions={[
                                { label: 'Редактировать', onClick: () => { setEditingOrder(order); handleNavigate('edit-order'); } },
                                { label: 'Сообщение', onClick: () => handleNavigate('messenger') }
                              ]} />
                            </td>
                          </tr>
                        );
                      })}
                      {paginatedOrders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-stone-400">
                            Список заказов пуст
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination currentPage={ordersPage} totalPages={ordersTotalPages} onPageChange={setOrdersPage} />
            </motion.div>
          )}

          {/* Customers */}
          {activeTab === 'customers' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white min-h-full">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 border-b border-stone-100 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('name')}>
                          Клиент {sortConfig?.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('email')}>
                          Email {sortConfig?.key === 'email' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('orders')}>
                          Заказов {sortConfig?.key === 'orders' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('totalSpent')}>
                          Сумма {sortConfig?.key === 'totalSpent' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 cursor-pointer hover:text-stone-900" onClick={() => handleSort('createdAt')}>
                          Дата рег. {sortConfig?.key === 'createdAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-4 font-medium text-stone-500 text-right">Действия</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {paginatedUsers.map(u => {
                        const userOrders = orders.filter(o => o.userId === u.id);
                        const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);
                        return (
                          <tr key={u.id} className="hover:bg-stone-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-600 font-bold text-xs">
                                  {u.name[0]}
                                </div>
                                <span className="font-bold text-stone-900">{u.name} {u.lastName || ''}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-stone-600">{u.email}</td>
                            <td className="px-6 py-4 text-stone-600">{userOrders.length}</td>
                            <td className="px-6 py-4 text-stone-600">{totalSpent} ₽</td>
                            <td className="px-6 py-4 text-stone-600">{new Date(u.createdAt).toLocaleDateString('ru-RU')}</td>
                            <td className="px-6 py-4 text-right">
                              <ActionMenu actions={[
                                { label: 'Открыть карточку', onClick: () => { setSelectedClient(u); handleNavigate('client-details'); } },
                                { label: 'Сообщение', onClick: (e: React.MouseEvent) => { e.stopPropagation(); setSelectedChatId(u.id); handleNavigate('messenger'); } }
                              ]} />
                            </td>
                          </tr>
                        );
                      })}
                      {paginatedUsers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-stone-400">
                            Клиенты не найдены
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination currentPage={usersPage} totalPages={usersTotalPages} onPageChange={setUsersPage} />
            </motion.div>
          )}

          {/* Messenger (Mock implementation) */}
          {activeTab === 'messenger' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="absolute inset-0 flex flex-col">
              <div className="flex-1 bg-white flex flex-col md:flex-row overflow-hidden">
                {/* Chat List */}
                <div className={`w-full md:w-1/3 lg:w-1/4 border-b md:border-b-0 md:border-r border-stone-100 flex flex-col ${selectedChatId ? 'hidden md:flex' : 'flex'} h-full`}>
                  <div className="p-4 border-b border-stone-100">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                      <input 
                        type="text" 
                        placeholder="Поиск диалога..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto no-scrollbar">
                    {sortedUsers.map(u => (
                      <div 
                        key={u.id}
                        className={`p-4 border-b border-stone-50 hover:bg-stone-50 cursor-pointer ${selectedChatId === u.id ? 'bg-stone-50/80 border-l-2 border-l-stone-900' : ''}`}
                        onClick={() => setSelectedChatId(u.id)}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-stone-900 text-sm">{u.name} {u.lastName || ''}</span>
                          <span className="text-[10px] text-stone-400">12:30</span>
                        </div>
                        <p className="text-xs text-stone-500 truncate">Здравствуйте, когда будет готова новая партия?</p>
                      </div>
                    ))}
                    {sortedUsers.length === 0 && (
                      <div className="p-6 text-center text-stone-400 text-sm">
                        Диалоги не найдены
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Chat Area */}
                {selectedChatId ? (() => {
                  const chatUser = users.find(u => u.id === selectedChatId);
                  return (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    {/* Chat Window */}
                    <div className="flex-1 flex flex-col bg-[#fafaf9] h-full">
                      <div className="p-4 border-b border-stone-100 bg-white flex items-center justify-between">
                        <div 
                          className="flex items-center gap-3 cursor-pointer hover:bg-stone-50 p-2 rounded-xl transition-colors -ml-2"
                          onClick={() => {
                            if (chatUser) {
                              setSelectedClient(chatUser);
                              handleNavigate('client-details');
                            }
                          }}
                        >
                          <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-600 font-bold text-xs">
                            {chatUser?.name?.[0] || 'U'}
                          </div>
                          <div>
                            <h4 className="font-bold text-stone-900 text-sm">
                              {chatUser?.name || 'Неизвестный'} {chatUser?.lastName || ''}
                            </h4>
                            <p className="text-[10px] text-stone-400">Был(а) в сети недавно</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => setSelectedChatId(null)}
                          className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors"
                        >
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                        <div className="flex justify-start">
                          <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-sm px-4 py-2 max-w-[80%] shadow-sm">
                            <p className="text-sm text-stone-800">
                              Здравствуйте, когда будет готова новая партия?
                            </p>
                            <span className="text-[9px] text-stone-400 mt-1 block">
                              12:30
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <div className="bg-stone-900 text-white rounded-2xl rounded-tr-sm px-4 py-2 max-w-[80%] shadow-sm">
                            <p className="text-sm">Добрый день! Партия #2406-C будет готова к концу следующей недели. Мы уведомим вас!</p>
                            <span className="text-[9px] text-stone-400 mt-1 block text-right">12:35</span>
                          </div>
                        </div>
                        {(chatMessages[selectedChatId] || []).map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.isSender ? 'justify-end' : 'justify-start'}`}>
                            <div className={`${msg.isSender ? 'bg-stone-900 text-white rounded-tr-sm' : 'bg-white border border-stone-200 text-stone-800 rounded-tl-sm'} rounded-2xl px-4 py-2 max-w-[80%] shadow-sm`}>
                              <p className="text-sm">{msg.text}</p>
                              <span className={`text-[9px] ${msg.isSender ? 'text-stone-400 text-right' : 'text-stone-400'} mt-1 block`}>{msg.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="p-4 bg-white border-t border-stone-100">
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder="Написать сообщение..."
                            className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                          />
                          <Button onClick={handleSendMessage} className="rounded-xl px-6">Отправить</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );})() : (
                  <div className="hidden md:flex flex-1 items-center justify-center bg-stone-50">
                    <div className="text-center">
                      <MessageSquare className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                      <p className="text-stone-500 font-medium">Выберите чат для начала общения</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Client Details */}
          {activeTab === 'client-details' && selectedClient && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white min-h-full p-4 sm:p-6 lg:p-8">
              <div className="max-w-3xl mx-auto">
                <div className="space-y-8">
                    <div className="flex items-center gap-6 bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                      <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center text-stone-400 text-2xl font-bold">
                        {selectedClient.name[0]}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-stone-900">{selectedClient.name} {selectedClient.lastName || ''}</h3>
                        <p className="text-stone-500">{selectedClient.email}</p>
                      </div>
                      <Button variant="outline" onClick={() => setActiveTab('messenger')}>
                        Написать сообщение
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                      <div className="space-y-8">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                          <h4 className="font-bold text-stone-900 mb-4">Адреса</h4>
                          {selectedClient.addresses && selectedClient.addresses.length > 0 ? (
                            <div className="space-y-3">
                              {selectedClient.addresses.map(addr => (
                                <div key={addr.id} className="bg-stone-50 p-4 rounded-xl text-sm">
                                  <p className="font-medium text-stone-900">{addr.type}</p>
                                  <p className="text-stone-600">{addr.address}</p>
                                  <p className="text-stone-500">{addr.recipientName}, {addr.phone}</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-stone-500">Адреса не указаны</p>
                          )}
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold text-stone-900">Заметки</h4>
                            <button 
                              onClick={() => updateUser(selectedClient.id, { notes: selectedClient.notes })}
                              className="text-stone-400 hover:text-stone-900 transition-colors"
                              title="Сохранить заметки"
                            >
                              <Save className="w-5 h-5" />
                            </button>
                          </div>
                          <textarea 
                            className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10 resize-none"
                            rows={4}
                            placeholder="Добавить заметку о клиенте..."
                            value={selectedClient.notes || ''}
                            onChange={(e) => setSelectedClient({ ...selectedClient, notes: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 h-fit">
                        <h4 className="font-bold text-stone-900 mb-4">Заказы</h4>
                        {orders.filter(o => o.userId === selectedClient.id).length > 0 ? (
                          <div className="space-y-3">
                            {orders.filter(o => o.userId === selectedClient.id).map(order => (
                              <button 
                                key={order.id} 
                                onClick={() => { setEditingOrder(order); handleNavigate('edit-order'); }}
                                className="w-full bg-stone-50 p-4 rounded-xl text-sm flex justify-between items-center hover:bg-stone-100 transition-colors"
                              >
                                <div>
                                  <p className="font-medium text-stone-900">{order.id}</p>
                                  <p className="text-stone-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                                  order.status === 'DELIVERED' ? 'bg-green-50 text-green-700' :
                                  order.status === 'CANCELLED' ? 'bg-red-50 text-red-700' :
                                  'bg-amber-50 text-amber-700'
                                }`}>
                                  {order.status}
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-stone-500">Заказов пока нет</p>
                        )}
                      </div>
                    </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Edit User Page */}
          {activeTab === 'edit-user' && editingUser && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white min-h-full p-4 sm:p-6 lg:p-8">
              <div className="max-w-3xl mx-auto">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  updateUser(editingUser.id, editingUser);
                  setActiveTab('client-details');
                }} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Имя</label>
                    <input 
                      type="text" 
                      value={editingUser.name}
                      onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Фамилия</label>
                    <input 
                      type="text" 
                      value={editingUser.lastName || ''}
                      onChange={e => setEditingUser({...editingUser, lastName: e.target.value})}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
                    <input 
                      type="email" 
                      value={editingUser.email}
                      onChange={e => setEditingUser({...editingUser, email: e.target.value})}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Баллы</label>
                    <input 
                      type="number" 
                      value={editingUser.points}
                      onChange={e => setEditingUser({...editingUser, points: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                  </div>
                  {user?.role === 'ADMIN' && (
                    <div className="p-3 bg-stone-50 rounded-lg text-sm text-stone-600">
                      Роль: {editingUser.role === 'ADMIN' ? 'Админ' : editingUser.role === 'MANAGER' ? 'Менеджер' : 'Клиент'}
                    </div>
                  )}
                  <div className="pt-4 flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setActiveTab('client-details')}>Отмена</Button>
                    <Button type="submit">Сохранить</Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};
