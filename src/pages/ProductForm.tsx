import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea, Select } from '../components/ui/SelectAndTextarea';
import { fileToBase64 } from '../lib/utils';
import { ArrowLeft, Image as ImageIcon } from 'lucide-react';

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, addProduct, updateProduct } = useStore();
  const t = useTranslation(data.settings.language);
  
  const isEditing = !!id;
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    quantity: '',
    categoryId: '',
    description: '',
    tax: '0',
    discount: '0',
    image: '',
  });

  useEffect(() => {
    if (isEditing) {
      const product = data.products.find(p => p.id === id);
      if (product) {
        setFormData({
          name: product.name,
          price: product.price.toString(),
          quantity: product.quantity.toString(),
          categoryId: product.categoryId,
          description: product.description,
          tax: product.tax.toString(),
          discount: product.discount.toString(),
          image: product.image || '',
        });
      }
    }
  }, [id, isEditing, data.products]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const base64 = await fileToBase64(e.target.files[0]);
        setFormData({ ...formData, image: base64 });
      } catch (err) {
        console.error('Error reading image', err);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const productPayload = {
      name: formData.name,
      price: parseFloat(formData.price) || 0,
      quantity: parseInt(formData.quantity) || 0,
      categoryId: formData.categoryId,
      description: formData.description,
      tax: parseFloat(formData.tax) || 0,
      discount: parseFloat(formData.discount) || 0,
      image: formData.image,
    };

    if (isEditing) {
      await updateProduct(id!, productPayload);
    } else {
      await addProduct(productPayload);
    }
    navigate('/products');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 space-x-reverse">
        <button onClick={() => navigate(-1)} className="p-2 text-slate-500 hover:text-slate-900 bg-white rounded-full shadow-sm">
          <ArrowLeft size={20} className={data.settings.language === 'ar' ? 'rotate-180' : ''} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEditing ? t('editProduct') : t('addProduct')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input 
            name="name" 
            label={t('name')} 
            value={formData.name} 
            onChange={handleChange} 
            required 
          />
          <Select 
            name="categoryId" 
            label={t('category')} 
            value={formData.categoryId} 
            onChange={handleChange}
            options={[
              { value: '', label: '---' },
              ...data.categories.map(c => ({ value: c.id, label: c.name }))
            ]}
          />
          <Input 
            name="price" 
            label={t('price')} 
            type="number" 
            step="0.01"
            value={formData.price} 
            onChange={handleChange} 
            required 
          />
          <Input 
            name="quantity" 
            label={t('quantity')} 
            type="number" 
            value={formData.quantity} 
            onChange={handleChange} 
            required 
          />
          <Input 
            name="tax" 
            label={t('tax')} 
            type="number" 
            step="0.1"
            value={formData.tax} 
            onChange={handleChange} 
          />
          <Input 
            name="discount" 
            label={t('discount')} 
            type="number" 
            step="0.1"
            value={formData.discount} 
            onChange={handleChange} 
          />
        </div>

        <Textarea 
          name="description" 
          label={t('description')} 
          value={formData.description} 
          onChange={handleChange} 
        />

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">{t('image')}</label>
          <div className="flex items-center space-x-6 space-x-reverse">
            <div className="w-24 h-24 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden border border-slate-200">
              {formData.image ? (
                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="text-slate-400" size={32} />
              )}
            </div>
            <label className="cursor-pointer bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 flex items-center font-bold">
              <span className="text-sm">Upload Image</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </label>
          </div>
        </div>

        <div className="flex justify-end space-x-3 space-x-reverse pt-4 border-t border-slate-100">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>{t('cancel')}</Button>
          <Button type="submit">{t('save')}</Button>
        </div>
      </form>
    </div>
  );
}
