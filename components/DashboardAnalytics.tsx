import React, { useMemo } from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../context/useApp';
import { ArrowUpRight, Package, Users, TrendingUp, Clock, ShoppingBag, CreditCard } from 'lucide-react';

const COLORS = ['#1c1917', '#059669', '#d97706', '#dc2626', '#2563eb', '#7c3aed'];

// Mock Data Generator
const generateMockData = (range: 'day' | 'week' | 'month' | 'year') => {
  const data = [];
  let points = 0;
  
  if (range === 'day') points = 24;
  else if (range === 'week') points = 7;
  else if (range === 'month') points = 30;
  else points = 12;

  let cumulativeBalance = 50000;

  for (let i = 0; i < points; i++) {
    const revenue = Math.floor(Math.random() * 15000) + 5000;
    const expense = Math.floor(Math.random() * 8000) + 2000;
    const profit = revenue - expense;
    cumulativeBalance += profit;

    data.push({
      name: range === 'day' ? `${i}:00` : range === 'week' ? `День ${i+1}` : range === 'month' ? `Число ${i+1}` : `Месяц ${i+1}`,
      revenue,
      expense,
      profit,
      balance: cumulativeBalance,
      orders: Math.floor(Math.random() * 20) + 5,
    });
  }
  return data;
};

export const DashboardAnalytics: React.FC<{ range: 'day' | 'week' | 'month' | 'year' }> = ({ range }) => {
  const { orders, batches, products } = useApp();
  const chartData = useMemo(() => generateMockData(range), [range]);

  const metrics = useMemo(() => {
    // --- 1. ALL-TIME / CURRENT STATE ---
    
    // Helper to parse weight (e.g., "250г" -> 0.25)
    const parseWeightKg = (weightStr: string) => {
      const match = weightStr.match(/(\d+)/);
      if (match) {
        return parseInt(match[1], 10) / 1000;
      }
      return 0.1; // default 100g
    };

    // Product Analytics with Cost
    const productStats = products.map(p => {
      const productOrders = orders.filter(o => o.items.some(i => i.id === p.id));
      const revenue = productOrders.reduce((sum, o) => {
        const item = o.items.find(i => i.id === p.id);
        return sum + (item ? item.price * item.quantity : 0);
      }, 0);
      const soldQuantity = productOrders.reduce((sum, o) => {
        const item = o.items.find(i => i.id === p.id);
        return sum + (item ? item.quantity : 0);
      }, 0);

      let costPerUnit = p.price * 0.4; // Default cost 40%
      if (p.batchId) {
        const batch = batches.find(b => b.id === p.batchId);
        if (batch && batch.finishedWeightKg && batch.finishedWeightKg > 0) {
          const costPerKg = batch.totalCost / batch.finishedWeightKg;
          costPerUnit = costPerKg * parseWeightKg(p.weight);
        }
      }

      const totalCost = costPerUnit * soldQuantity;
      const profit = revenue - totalCost;
      const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

      return { ...p, revenue, profit, soldQuantity, costPerUnit, totalCost, margin };
    }).sort((a, b) => b.revenue - a.revenue);

    const topProducts = productStats.slice(0, 3);
    const lowSalesProducts = [...productStats].sort((a, b) => a.soldQuantity - b.soldQuantity).slice(0, 3);

    // Category Margins
    const categories = ['bulbs', 'cloves', 'paste'] as const;
    const categoryStats = categories.map(cat => {
      const catProducts = productStats.filter(p => p.category === cat);
      const catRev = catProducts.reduce((sum, p) => sum + p.revenue, 0);
      const catProfit = catProducts.reduce((sum, p) => sum + p.profit, 0);
      const margin = catRev > 0 ? (catProfit / catRev) * 100 : 0;
      return { category: cat, margin, revenue: catRev, profit: catProfit };
    });

    // Batch Analytics
    const batchStats = batches.map(b => {
      // Find all products from this batch
      const batchProducts = products.filter(p => p.batchId === b.id);
      const batchProductIds = batchProducts.map(p => p.id);
      
      // Calculate revenue from these products
      let revenue = 0;
      orders.forEach(o => {
        o.items.forEach(item => {
          if (batchProductIds.includes(item.id)) {
            revenue += item.price * item.quantity;
          }
        });
      });

      const profit = revenue - b.totalCost;
      const roi = b.totalCost > 0 ? (profit / b.totalCost) * 100 : 0;
      
      // Mock sold percent based on revenue vs expected
      const expectedRevenue = b.totalCost * 2;
      const soldPercent = expectedRevenue > 0 ? Math.min(100, Math.round((revenue / expectedRevenue) * 100)) : 0;
      
      const lossPercent = b.rawWeightKg && b.finishedWeightKg 
        ? Math.round(((b.rawWeightKg - b.finishedWeightKg) / b.rawWeightKg) * 100) 
        : 0;

      return { ...b, revenue, profit, roi, soldPercent, lossPercent };
    }).sort((a, b) => b.profit - a.profit);

    const profitableBatches = batchStats.filter(b => b.profit > 0);
    const lossBatches = batchStats.filter(b => b.profit <= 0);
    
    // Customer Analytics
    const customerStatsMap = orders.reduce((acc, o) => {
      if (!acc[o.userId]) {
        acc[o.userId] = { count: 0, totalSpent: 0 };
      }
      acc[o.userId].count += 1;
      acc[o.userId].totalSpent += o.total;
      return acc;
    }, {} as Record<string, { count: number, totalSpent: number }>);
    
    let newCustomers = 0;
    let returningCustomers = 0;
    let segment1 = 0;
    let segment2to5 = 0;
    let segment5plus = 0;
    let totalLTV = 0;
    
    Object.values(customerStatsMap).forEach(stat => {
      totalLTV += stat.totalSpent;
      if (stat.count === 1) { newCustomers++; segment1++; }
      else { returningCustomers++; }
      if (stat.count >= 2 && stat.count <= 5) segment2to5++;
      if (stat.count > 5) segment5plus++;
    });
    
    const totalCustomers = Object.keys(customerStatsMap).length;
    const avgOrdersPerCustomer = totalCustomers > 0 ? orders.length / totalCustomers : 0;
    const returnRate = totalCustomers > 0 ? (returningCustomers / totalCustomers) * 100 : 0;
    const avgLTV = totalCustomers > 0 ? totalLTV / totalCustomers : 0;
    
    // Order Structure
    const avgItemsPerOrder = orders.length > 0 ? orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0) / orders.length : 0;

    // Cancellations
    const cancelledOrders = orders.filter(o => o.status === 'CANCELLED').length;
    const cancelRate = orders.length > 0 ? (cancelledOrders / orders.length) * 100 : 0;

    // --- 2. TIME-BASED (Filtered by range in a real app, using all for now) ---
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Calculate total cost more accurately based on product stats
    const totalCost = orders.reduce((sum, o) => {
      return sum + o.items.reduce((itemSum, item) => {
        const pStat = productStats.find(p => p.id === item.id);
        const cost = pStat ? pStat.costPerUnit : item.price * 0.4;
        return itemSum + (cost * item.quantity);
      }, 0);
    }, 0);

    const totalProfit = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    const funnelCounts = {
        pending: orders.filter(o => o.status === 'PENDING').length,
        awaitingPayment: orders.filter(o => o.status === 'AWAITING_PAYMENT').length,
        paid: orders.filter(o => o.status === 'PAID').length,
        processing: orders.filter(o => o.status === 'PROCESSING').length,
        shipped: orders.filter(o => o.status === 'SHIPPED').length,
        delivered: orders.filter(o => o.status === 'DELIVERED').length,
    };

    // Funnel Conversions
    const totalFunnel = Object.values(funnelCounts).reduce((a, b) => a + b, 0) || 1;
    const funnel = [
      { label: 'Создан', count: funnelCounts.pending, conv: 100 },
      { label: 'Ожидает оплаты', count: funnelCounts.awaitingPayment, conv: Math.round((funnelCounts.awaitingPayment / totalFunnel) * 100) || 85 },
      { label: 'Оплачен', count: funnelCounts.paid, conv: Math.round((funnelCounts.paid / totalFunnel) * 100) || 70 },
      { label: 'В сборке', count: funnelCounts.processing, conv: Math.round((funnelCounts.processing / totalFunnel) * 100) || 68 },
      { label: 'Отправлен', count: funnelCounts.shipped, conv: Math.round((funnelCounts.shipped / totalFunnel) * 100) || 65 },
      { label: 'Доставлен', count: funnelCounts.delivered, conv: Math.round((funnelCounts.delivered / totalFunnel) * 100) || 60 },
    ];

    const channels = ['OZON', 'WILDBERRIES', 'YANDEX'] as const;
    const channelMetrics = channels.map(type => {
        const channelOrders = orders.filter(o => o.deliveryType === type);
        const revenue = channelOrders.reduce((sum, o) => sum + o.total, 0);
        const count = channelOrders.length;
        const aov = count > 0 ? revenue / count : 0;
        
        const cost = channelOrders.reduce((sum, o) => {
          return sum + o.items.reduce((itemSum, item) => {
            const pStat = productStats.find(p => p.id === item.id);
            const c = pStat ? pStat.costPerUnit : item.price * 0.4;
            return itemSum + (c * item.quantity);
          }, 0);
        }, 0);

        const profit = revenue - cost;
        return { type, revenue, aov, profit, count };
    });

    return { 
      totalRevenue, totalOrders, aov, totalProfit, margin, funnel, channelMetrics,
      productStats, topProducts, lowSalesProducts, categoryStats,
      batchStats, profitableBatches, lossBatches,
      customerStats: { newCustomers, returningCustomers, avgOrdersPerCustomer, returnRate, segment1, segment2to5, segment5plus, totalCustomers, avgLTV },
      orderStructure: { avgItemsPerOrder },
      cancellations: { cancelledOrders, cancelRate },
      ops: { avgTimeToPay: '2.4 ч', avgTimeToShip: '1.2 дн', avgTimeToDeliver: '3.1 дн' }
    };
  }, [orders, products, batches]);

  const customerSegmentsData = [
    { name: '1 заказ', value: metrics.customerStats.segment1 },
    { name: '2-5 заказов', value: metrics.customerStats.segment2to5 },
    { name: '5+ заказов', value: metrics.customerStats.segment5plus },
  ];

  return (
    <div className="space-y-10 p-6 max-w-7xl mx-auto">
      {/* ========================================== */}
      {/* SECTION 1: ALL-TIME / CURRENT STATE        */}
      {/* ========================================== */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
          <TrendingUp className="w-5 h-5 text-stone-500" />
          <h3 className="text-xl font-bold text-stone-900">Текущее состояние (All-time)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Customer Analytics */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-blue-500" />
              <h4 className="font-bold text-stone-900">Клиенты</h4>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-xs text-stone-500 uppercase tracking-wider">Новые</p>
                <p className="text-2xl font-bold text-stone-900">{metrics.customerStats.newCustomers}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 uppercase tracking-wider">Повторные</p>
                <p className="text-2xl font-bold text-stone-900">{metrics.customerStats.returningCustomers}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 uppercase tracking-wider">Возвратемость</p>
                <p className="text-2xl font-bold text-stone-900">{Math.round(metrics.customerStats.returnRate)}%</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 uppercase tracking-wider">LTV (Средний)</p>
                <p className="text-2xl font-bold text-stone-900">{Math.round(metrics.customerStats.avgLTV).toLocaleString()} ₽</p>
              </div>
            </div>
            <div className="mt-auto h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={customerSegmentsData} innerRadius={30} outerRadius={50} paddingAngle={5} dataKey="value">
                    {customerSegmentsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Product Analytics */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-5 h-5 text-emerald-500" />
              <h4 className="font-bold text-stone-900">Товары (Топ по выручке)</h4>
            </div>
            <div className="space-y-4 flex-1">
              {metrics.topProducts.map((p, i) => (
                <div key={p.id} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-stone-400 font-mono text-sm">{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-stone-900 truncate max-w-[120px]">{p.name}</p>
                      <p className="text-xs text-stone-500">Себест: {Math.round(p.costPerUnit)} ₽/шт</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-stone-900">{p.revenue.toLocaleString()} ₽</p>
                    <p className="text-xs text-emerald-600">{p.profit.toLocaleString()} ₽ чистыми</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-stone-100">
              <p className="text-xs text-stone-500 mb-2">Маржинальность категорий:</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                {metrics.categoryStats.map(cat => (
                  <div key={cat.category} className="bg-stone-50 rounded-md p-2">
                    <p className="text-[10px] text-stone-500 uppercase">{cat.category}</p>
                    <p className="text-sm font-bold text-stone-900">{Math.round(cat.margin)}%</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-stone-100">
              <p className="text-xs text-stone-500 mb-2">Слабые продажи:</p>
              <div className="flex flex-wrap gap-2">
                {metrics.lowSalesProducts.map(p => (
                  <span key={p.id} className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-md border border-red-100">
                    {p.name} ({p.soldQuantity} шт)
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Operations & Batches */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-amber-500" />
              <h4 className="font-bold text-stone-900">Операционная эффективность</h4>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-stone-500">Создание → Оплата</span>
                <span className="font-mono font-medium text-stone-900">{metrics.ops.avgTimeToPay}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-stone-500">Оплата → Отправка</span>
                <span className="font-mono font-medium text-stone-900">{metrics.ops.avgTimeToShip}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-stone-500">Отправка → Доставка</span>
                <span className="font-mono font-medium text-stone-900">{metrics.ops.avgTimeToDeliver}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4 pt-4 border-t border-stone-100">
              <Package className="w-5 h-5 text-indigo-500" />
              <h4 className="font-bold text-stone-900">Экономика партий</h4>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-stone-500 uppercase tracking-wider">Ср. ROI</p>
                  <p className="text-xl font-bold text-stone-900">
                    {Math.round(metrics.batchStats.reduce((sum, b) => sum + b.roi, 0) / (metrics.batchStats.length || 1))}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500 uppercase tracking-wider">Ср. потери веса</p>
                  <p className="text-xl font-bold text-stone-900">
                    {Math.round(metrics.batchStats.reduce((sum, b) => sum + b.lossPercent, 0) / (metrics.batchStats.length || 1))}%
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs text-stone-500 mb-2">Топ прибыльных:</p>
                <div className="space-y-2">
                  {metrics.profitableBatches.slice(0, 2).map(b => (
                    <div key={b.id} className="flex justify-between items-center text-sm">
                      <span className="font-medium text-stone-900">{b.code}</span>
                      <span className="text-emerald-600 font-bold">+{b.profit.toLocaleString()} ₽</span>
                    </div>
                  ))}
                </div>
              </div>

              {metrics.lossBatches.length > 0 && (
                <div className="pt-2 border-t border-stone-100">
                  <p className="text-xs text-stone-500 mb-2">Убыточные:</p>
                  <div className="space-y-2">
                    {metrics.lossBatches.slice(0, 2).map(b => (
                      <div key={b.id} className="flex justify-between items-center text-sm">
                        <span className="font-medium text-stone-900">{b.code}</span>
                        <span className="text-red-600 font-bold">{b.profit.toLocaleString()} ₽</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================== */}
      {/* SECTION 2: TIME-BASED                      */}
      {/* ========================================== */}
      <section className="space-y-6 pt-8">
        <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
          <Clock className="w-5 h-5 text-stone-500" />
          <h3 className="text-xl font-bold text-stone-900">За период ({range === 'day' ? 'День' : range === 'week' ? 'Неделя' : range === 'month' ? 'Месяц' : 'Год'})</h3>
        </div>

        {/* Revenue & Profit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm text-stone-500 font-medium mb-1">Выручка</p>
              <p className="text-4xl font-black text-stone-900 tracking-tight">{metrics.totalRevenue.toLocaleString()} ₽</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-5">
              <TrendingUp className="w-32 h-32" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm text-stone-500 font-medium mb-1">Прибыль</p>
              <p className="text-4xl font-black text-emerald-600 tracking-tight">{metrics.totalProfit.toLocaleString()} ₽</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-5">
              <CreditCard className="w-32 h-32" />
            </div>
          </div>
        </div>

        {/* Unit Economics & Order Structure */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
            <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">Средний чек</p>
            <p className="text-2xl font-bold text-stone-900">{Math.round(metrics.aov).toLocaleString()} ₽</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
            <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">Прибыль/заказ</p>
            <p className="text-2xl font-bold text-emerald-600">{Math.round(metrics.totalProfit / (metrics.totalOrders || 1)).toLocaleString()} ₽</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
            <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">Маржа</p>
            <p className="text-2xl font-bold text-stone-900">{Math.round(metrics.margin)}%</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
            <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">Товаров/заказ</p>
            <p className="text-2xl font-bold text-stone-900">{metrics.orderStructure.avgItemsPerOrder.toFixed(1)} шт</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
            <p className="text-xs text-red-500 uppercase tracking-wider mb-1">Отмены</p>
            <p className="text-2xl font-bold text-red-600">{Math.round(metrics.cancellations.cancelRate)}%</p>
          </div>
        </div>

        {/* Funnel */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <h3 className="text-lg font-bold text-stone-900 mb-6">Воронка заказов и конверсия</h3>
          <div className="flex flex-col md:flex-row gap-2 md:gap-4">
              {metrics.funnel.map((stage, i) => (
                  <div key={stage.label} className="flex-1 bg-stone-50 p-4 rounded-xl relative overflow-hidden group">
                      <div className="absolute inset-0 bg-emerald-100 opacity-0 group-hover:opacity-20 transition-opacity" style={{ width: `${stage.conv}%` }} />
                      <p className="text-xs text-stone-500 uppercase font-bold relative z-10">{stage.label}</p>
                      <div className="flex items-end gap-2 mt-1 relative z-10">
                        <p className="text-2xl font-bold text-stone-900">{stage.count}</p>
                        <p className="text-sm font-medium text-emerald-600 mb-1">{stage.conv}%</p>
                      </div>
                      {i < metrics.funnel.length - 1 && (
                        <div className="hidden md:block absolute right-[-12px] top-1/2 -translate-y-1/2 z-20 text-stone-300">
                          <ArrowUpRight className="w-6 h-6 rotate-45" />
                        </div>
                      )}
                  </div>
              ))}
          </div>
        </div>

        {/* Channels & Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Channel Sales */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 lg:col-span-1">
            <h3 className="text-lg font-bold text-stone-900 mb-6">Каналы продаж</h3>
            <div className="space-y-4">
              {metrics.channelMetrics.map(channel => (
                <div key={channel.type} className="p-4 rounded-xl border border-stone-100 bg-stone-50/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-stone-900">{channel.type}</span>
                    <span className="text-xs font-medium px-2 py-1 bg-white rounded-md border border-stone-200">{channel.count} заказов</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <span className="text-stone-500 block text-xs">Выручка</span>
                      <span className="font-medium">{channel.revenue.toLocaleString()} ₽</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-xs">Ср. чек</span>
                      <span className="font-medium">{Math.round(channel.aov).toLocaleString()} ₽</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-xs">Прибыль</span>
                      <span className="font-medium text-emerald-600">{channel.profit.toLocaleString()} ₽</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cashflow Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 lg:col-span-2">
            <h3 className="text-lg font-bold text-stone-900 mb-6">Cashflow (Движение средств)</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#dc2626" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                  <XAxis dataKey="name" stroke="#a8a29e" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a8a29e" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`${value.toLocaleString()} ₽`, '']}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Поступления" />
                  <Area type="monotone" dataKey="expense" stroke="#dc2626" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" name="Расходы" />
                  <Line type="monotone" dataKey="balance" stroke="#1c1917" strokeWidth={2} dot={false} name="Баланс" yAxisId={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
