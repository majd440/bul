import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { formatCurrency } from '../lib/utils';
import { ShoppingCart, Plus, Minus, Trash2, Search } from 'lucide-react';
import { SaleItem } from '../types';

export default function PointOfSale() {
  const { data, addSale } = useStore();
  const t = useTranslation(data.settings.language);

  const [searchTerm, setSearchTerm] = useState('');
  const [customer, setCustomer] = useState('');
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [saleCategory, setSaleCategory] = useState<string>('');

  const filteredProducts = data.products.filter(p => {
    const matchName = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = saleCategory ? p.categoryId === saleCategory : true;
    return matchName && matchCategory && p.quantity > 0;
  });

  const addToCart = (product: typeof data.products[0]) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev; // Cannot add more than stock
        return prev.map(item => 
          item.productId === product.id 
            ? calculateTotals({ ...item, quantity: item.quantity + 1 }, product.tax, product.discount) 
            : item
        );
      }
      return [...prev, calculateTotals({
        productId: product.id,
        productName: product.name,
        quantity: 1,
        price: product.price,
        tax: 0,
        discount: 0,
        total: 0,
        finalTotal: 0
      }, product.tax, product.discount)];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    const product = data.products.find(p => p.id === productId);
    if (!product) return;

    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const newQ = item.quantity + delta;
        if (newQ <= 0 || newQ > product.quantity) return item;
        return calculateTotals({ ...item, quantity: newQ }, product.tax, product.discount);
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const calculateTotals = (item: SaleItem, taxRate: number, discountRate: number): SaleItem => {
    const total = item.quantity * item.price;
    const tax = total * (taxRate / 100);
    const discount = total * (discountRate / 100);
    const finalTotal = total + tax - discount;
    return { ...item, total, tax, discount, finalTotal };
  };

  const cartTotals = useMemo(() => {
    return cart.reduce((acc, item) => ({
      totalAmount: acc.totalAmount + item.total,
      totalTax: acc.totalTax + item.tax,
      totalDiscount: acc.totalDiscount + item.discount,
      finalTotal: acc.finalTotal + item.finalTotal
    }), { totalAmount: 0, totalTax: 0, totalDiscount: 0, finalTotal: 0 });
  }, [cart]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    await addSale({
      items: cart,
      date: new Date().toISOString(),
      customer,
      notes,
      ...cartTotals,
    });

    setCart([]);
    setCustomer('');
    setNotes('');
    alert('Sale completed successfully!');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Left side: Products Grid */}
      <div className="flex-1 flex flex-col space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">{t('pos')}</h1>
        
        <div className="flex gap-4">
          <div className="flex-1 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center">
            <Search className="text-slate-400 mr-3 rtl:ml-3 rtl:mr-0" />
            <input 
              className="flex-1 outline-none text-slate-700 bg-transparent font-bold"
              placeholder={t('search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 outline-none font-bold text-slate-700"
            value={saleCategory}
            onChange={e => setSaleCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-6">
          {filteredProducts.map(product => (
            <div 
              key={product.id} 
              onClick={() => addToCart(product)}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 cursor-pointer hover:border-blue-500 transition-colors flex flex-col items-center text-center group"
            >
              {product.image ? (
                <img src={product.image} className="w-24 h-24 object-cover rounded-lg mb-3" alt={product.name} />
              ) : (
                <div className="w-24 h-24 bg-slate-50 border border-slate-100 rounded-lg mb-3 flex items-center justify-center text-slate-400 text-xs font-bold">No Img</div>
              )}
              <h3 className="font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">{product.name}</h3>
              <p className="text-blue-600 font-black mt-1">{formatCurrency(product.price)}</p>
              <div className="mt-2 text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100 uppercase tracking-wider">Stock: {product.quantity}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right side: Cart */}
      <div className="w-full lg:w-96 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full lg:h-[calc(100vh-8rem)]">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 flex items-center">
            <ShoppingCart className="mr-2 rtl:ml-2 rtl:mr-0 text-slate-400" /> Current Sale
          </h2>
          <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-full text-xs font-bold border border-slate-200">
            {cart.length} items
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
              <ShoppingCart size={48} className="opacity-20" />
              <p className="font-bold text-sm">Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="flex justify-between items-center p-3 hover:bg-slate-50 transition-colors rounded-lg border border-slate-100">
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 line-clamp-1">{item.productName}</h4>
                  <p className="text-blue-600 font-bold">{formatCurrency(item.price)}</p>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse mx-2">
                  <button onClick={() => updateQuantity(item.productId, -1)} className="p-1 bg-slate-100 rounded hover:bg-slate-200 text-slate-600 transition-colors"><Minus size={14}/></button>
                  <span className="font-bold w-6 text-center text-sm">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, 1)} className="p-1 bg-slate-100 rounded hover:bg-slate-200 text-slate-600 transition-colors"><Plus size={14}/></button>
                </div>
                <div className="text-right ml-2 flex flex-col items-end">
                  <span className="font-black text-slate-900">{formatCurrency(item.finalTotal)}</span>
                  <button onClick={() => removeFromCart(item.productId)} className="text-red-400 hover:text-red-600 mt-1 transition-colors"><Trash2 size={16}/></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-100 space-y-4 bg-slate-50/50 rounded-b-xl">
          <div className="space-y-3">
            <Input 
              placeholder={t('customerName')} 
              value={customer} 
              onChange={e => setCustomer(e.target.value)} 
              className="bg-white"
            />
            <Input 
              placeholder={t('notes')} 
              value={notes} 
              onChange={e => setNotes(e.target.value)} 
              className="bg-white"
            />
          </div>

          <div className="space-y-2 pt-2 text-sm font-bold">
            <div className="flex justify-between text-slate-500">
              <span>{t('total')}</span>
              <span className="text-slate-800">{formatCurrency(cartTotals.totalAmount)}</span>
            </div>
            {cartTotals.totalTax > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Tax</span>
                <span className="text-red-500">+{formatCurrency(cartTotals.totalTax)}</span>
              </div>
            )}
            {cartTotals.totalDiscount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Discount</span>
                <span className="text-emerald-500">-{formatCurrency(cartTotals.totalDiscount)}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-3 mt-3 flex justify-between items-center">
              <span className="font-black text-slate-800">Total</span>
              <span className="font-black text-2xl text-blue-600">{formatCurrency(cartTotals.finalTotal)}</span>
            </div>
          </div>
          
          <Button 
            className="w-full h-12 text-base mt-4" 
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            {t('checkout')}
          </Button>
        </div>
      </div>
    </div>
  );
}
