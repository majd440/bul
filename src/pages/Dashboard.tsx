import React from 'react';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, cn } from '../lib/utils';
import { Package, TrendingUp, AlertTriangle, DollarSign } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

export default function Dashboard() {
  const { data } = useStore();
  const lang = data.settings.language;
  const t = useTranslation(lang);
  const locale = lang === 'ar' ? ar : enUS;

  const totalSales = data.sales.reduce((sum, sale) => sum + sale.finalTotal, 0);
  const totalRevenue = totalSales; // Assuming revenue = sales here for simplicity
  const productsSold = data.sales.reduce((sum, sale) => sum + sale.items.reduce((s, item) => s + item.quantity, 0), 0);
  
  const lowStockThreshold = 5;
  const lowStockProducts = data.products.filter(p => p.quantity <= lowStockThreshold);

  // Group sales by month (simple version)
  const monthlyDataMap = data.sales.reduce((acc, sale) => {
    try {
      const date = parseISO(sale.date);
      const month = format(date, 'MMM', { locale });
      if (!acc[month]) acc[month] = 0;
      acc[month] += sale.finalTotal;
    } catch {
      // ignore
    }
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(monthlyDataMap).map(month => ({
    name: month,
    total: monthlyDataMap[month]
  }));

  const stats = [
    { label: t('totalSales'), value: formatCurrency(totalSales), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
    { label: t('revenue'), value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: t('totalProductsSold'), value: productsSold.toString(), icon: Package, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: t('lowStock'), value: lowStockProducts.length.toString(), icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-bold mb-1">{t('totalSales')}</p>
          <p className="text-2xl font-black">{formatCurrency(totalSales)}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-bold mb-1">{t('totalProductsSold')}</p>
          <p className="text-2xl font-black">{productsSold}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-bold mb-1">{t('lowStock')}</p>
          <p className="text-2xl font-black text-orange-500">
            {lowStockProducts.length.toString().padStart(2, '0')}
          </p>
        </div>
        <div className="bg-blue-600 text-white p-5 rounded-xl border border-blue-700 shadow-lg">
          <p className="text-blue-100 text-xs font-bold mb-1">{t('revenue')}</p>
          <p className="text-2xl font-black">{formatCurrency(totalRevenue)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-slate-800">{t('monthlySales')}</h2>
          </div>
          <div className="h-80 w-full p-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} />
                  <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0'}} />
                  <Bar dataKey="total" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <span>{t('noProducts')}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800">{t('lowStock')}</h3>
          </div>
          <div className="p-4 space-y-4">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map(p => {
                const isOutOfStock = p.quantity === 0;
                return (
                  <div key={p.id} className={cn(
                    "flex items-center gap-4 p-3 rounded-lg border",
                    isOutOfStock ? "bg-slate-50 border-slate-100 grayscale" : "bg-orange-50 border-orange-100"
                  )}>
                    <div className={cn(
                      "w-10 h-10 bg-white rounded border flex items-center justify-center",
                      isOutOfStock ? "border-slate-200" : "border-orange-200"
                    )}>
                      <span className={cn("font-bold text-xs", isOutOfStock ? "text-slate-400" : "text-orange-600")}>
                        {p.quantity.toString().padStart(2, '0')}
                      </span>
                    </div>
                    <div>
                      <p className={cn("text-sm font-bold", isOutOfStock ? "text-slate-400" : "text-slate-800")}>{p.name}</p>
                      <p className={cn("text-xs", isOutOfStock ? "text-red-500" : "text-orange-600")}>
                        {isOutOfStock ? "نفذت الكمية" : `المتبقي: ${p.quantity}`}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-slate-500 text-sm">All products have sufficient stock.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
