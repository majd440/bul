import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Edit2, Trash2, Plus } from 'lucide-react';

export default function Categories() {
  const { data, addCategory, updateCategory, deleteCategory } = useStore();
  const t = useTranslation(data.settings.language);

  const [newCatName, setNewCatName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await addCategory(newCatName);
    setNewCatName('');
  };

  const handleSaveEdit = async () => {
    if (!editName.trim() || !editingId) return;
    await updateCategory(editingId, editName);
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      await deleteCategory(id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('categories')}</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex gap-4">
        <form onSubmit={handleAdd} className="flex-1 flex gap-4 items-end">
          <div className="flex-1">
            <Input 
              label={t('addCategory')} 
              value={newCatName} 
              onChange={e => setNewCatName(e.target.value)} 
              placeholder={t('name')}
            />
          </div>
          <Button type="submit"><Plus size={18} className="mr-2 rtl:ml-2 rtl:mr-0" /> {t('add')}</Button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <table className="w-full text-left rtl:text-right text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-100">
            <tr>
              <th className="p-4">{t('name')}</th>
              <th className="p-4 text-center">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.categories.length > 0 ? (
              data.categories.map(cat => (
                <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    {editingId === cat.id ? (
                      <div className="flex gap-2">
                        <Input value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus />
                        <Button size="sm" onClick={handleSaveEdit}>{t('save')}</Button>
                        <Button size="sm" variant="secondary" onClick={() => setEditingId(null)}>{t('cancel')}</Button>
                      </div>
                    ) : (
                      <span className="font-bold text-slate-800">{cat.name}</span>
                    )}
                  </td>
                  <td className="p-4 flex justify-center space-x-2 space-x-reverse">
                    {editingId !== cat.id && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => { setEditingId(cat.id); setEditName(cat.name); }} className="text-blue-600 hover:bg-blue-50 hover:text-blue-700">
                          <Edit2 size={16} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(cat.id)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={16} />
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="p-8 text-center text-slate-400">
                  لا توجد فئات
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
