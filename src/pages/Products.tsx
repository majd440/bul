import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Input } from '../components/ui/Input';

export default function Products() {
  const { data, deleteProduct } = useStore();
  const t = useTranslation(data.settings.language);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = data.products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      await deleteProduct(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{t('products')}</h1>
        <Link to="/products/add">
          <Button><Plus size={18} className="mr-2 rtl:ml-2 rtl:mr-0" /> {t('addProduct')}</Button>
        </Link>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex items-center">
        <Search className="text-slate-400 mr-3 rtl:ml-3 rtl:mr-0" />
        <input 
          className="flex-1 outline-none text-slate-700 bg-transparent"
          placeholder={t('search')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left rtl:text-right text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-100">
              <tr>
                <th className="p-4">{t('image')}</th>
                <th className="p-4">{t('name')}</th>
                <th className="p-4">{t('price')}</th>
                <th className="p-4">{t('quantity')}</th>
                <th className="p-4">{t('category')}</th>
                <th className="p-4 text-center">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length > 0 ? (
                filteredProducts.map(product => {
                  const category = data.categories.find(c => c.id === product.categoryId);
                  return (
                    <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-md" />
                        ) : (
                          <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-md flex items-center justify-center text-slate-400">?</div>
                        )}
                      </td>
                      <td className="p-4 font-bold text-slate-800">{product.name}</td>
                      <td className="p-4 text-emerald-600 font-bold">{formatCurrency(product.price)}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${product.quantity <= 5 ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {product.quantity}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-medium">{category?.name || '-'}</td>
                      <td className="p-4 flex justify-center space-x-2 space-x-reverse">
                        <Link to={`/products/edit/${product.id}`}>
                          <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50 hover:text-blue-700">
                            <Edit2 size={16} />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(product.id)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={16} />
                        </Button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    {t('noProducts')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
