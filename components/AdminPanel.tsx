import React, { useState, useEffect } from 'react';
import { Product, CategoryItem, HeroConfig } from '../types';
import { api } from '../services/api';
import { Plus, Edit, Trash2, X, Upload, Flame, Star, Layout, Package, Grid3X3 } from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  categories: CategoryItem[];
  onRefresh: () => void;
  darkMode?: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ products, categories, onRefresh, darkMode }) => {
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'hero'>('products');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingCategory, setEditingCategory] = useState<Partial<CategoryItem> | null>(null);
  const [heroConfig, setHeroConfig] = useState<HeroConfig>({ title: '', subtitle: '', buttonText: '', imageUrl: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadHero = async () => {
        const config = await api.getHeroConfig();
        if (config) setHeroConfig(config);
    };
    loadHero();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'productImage' | 'categoryIcon' | 'heroImage') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
         const result = reader.result as string;
         if (field === 'productImage' && editingProduct) {
             setEditingProduct({ ...editingProduct, image: result });
         } else if (field === 'heroImage') {
             setHeroConfig(prev => ({ ...prev, imageUrl: result }));
         }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setLoading(true);
    
    const productToSave: Product = {
      id: editingProduct.id || crypto.randomUUID(),
      title: editingProduct.title || '',
      price: Number(editingProduct.price) || 0,
      originalPrice: Number(editingProduct.originalPrice) || 0,
      rating: Number(editingProduct.rating || 4.5),
      reviews: Number(editingProduct.reviews || 0),
      image: editingProduct.image || '',
      category: editingProduct.category || '',
      description: editingProduct.description || '',
      longDescription: editingProduct.longDescription || '',
      isPrime: !!editingProduct.isPrime,
      tag: editingProduct.tag || '',
      discountLabel: editingProduct.discountLabel || '',
      isAdult: !!editingProduct.isAdult,
      isDealOfDay: !!editingProduct.isDealOfDay,
      isHot: !!editingProduct.isHot
    };

    await api.saveProduct(productToSave);
    setLoading(false);
    setEditingProduct(null);
    onRefresh();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setLoading(true);

    const categoryToSave: CategoryItem = {
        name: editingCategory.name || '',
        icon: editingCategory.icon || ''
    };

    await api.saveCategory(categoryToSave);
    setLoading(false);
    setEditingCategory(null);
    onRefresh();
  };

  const handleSaveHero = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      await api.saveHeroConfig(heroConfig);
      setLoading(false);
      onRefresh();
      alert("Banner updated!");
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setLoading(true);
      await api.deleteProduct(id);
      setLoading(false);
      onRefresh();
    }
  };

  const tabButtonClass = (tab: string) => `
    px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all duration-200
    ${activeTab === tab 
      ? 'bg-brand-blue text-white shadow-lg shadow-blue-500/25' 
      : 'bg-white dark:bg-dark-card text-slate-600 dark:text-slate-400 border border-gray-200 dark:border-dark-border hover:border-brand-blue/50 dark:hover:border-blue-500/50'}
  `;

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-slate-800 dark:text-white font-display">Admin Dashboard</h1>
      
      <div className="flex flex-wrap gap-3 mb-8">
        <button onClick={() => setActiveTab('products')} className={tabButtonClass('products')}>
          <Package size={18} /> Products
        </button>
        <button onClick={() => setActiveTab('categories')} className={tabButtonClass('categories')}>
          <Grid3X3 size={18} /> Categories
        </button>
        <button onClick={() => setActiveTab('hero')} className={tabButtonClass('hero')}>
          <Layout size={18} /> Hero Banner
        </button>
      </div>

      {activeTab === 'hero' && (
          <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-card dark:shadow-none border border-gray-100 dark:border-dark-border max-w-2xl">
              <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">Edit Hero Banner</h2>
              <form onSubmit={handleSaveHero} className="space-y-5">
                  <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Subtitle (Top text)</label>
                      <input 
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none text-slate-800 dark:text-white" 
                        value={heroConfig.subtitle} 
                        onChange={e => setHeroConfig({...heroConfig, subtitle: e.target.value})} 
                        placeholder="e.g. Welcome to Dealykart"
                      />
                  </div>
                   <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Title (Main Big Text)</label>
                      <textarea 
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none text-slate-800 dark:text-white" 
                        value={heroConfig.title} 
                        onChange={e => setHeroConfig({...heroConfig, title: e.target.value})} 
                        rows={3}
                        placeholder="e.g. BIG SAVINGS ON TOP BRANDS"
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Button Text</label>
                      <input 
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none text-slate-800 dark:text-white" 
                        value={heroConfig.buttonText} 
                        onChange={e => setHeroConfig({...heroConfig, buttonText: e.target.value})} 
                        placeholder="e.g. Shop Now"
                      />
                  </div>
                   <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Hero Image URL</label>
                      <input 
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none text-slate-800 dark:text-white" 
                        value={heroConfig.imageUrl} 
                        onChange={e => setHeroConfig({...heroConfig, imageUrl: e.target.value})} 
                        placeholder="https://..."
                      />
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-brand-blue hover:bg-brand-darkBlue text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 shadow-lg shadow-blue-500/25">
                    {loading ? 'Saving...' : 'Update Banner'}
                  </button>
              </form>
          </div>
      )}

      {activeTab === 'products' && (
        <div>
          <button 
            onClick={() => setEditingProduct({})} 
            className="mb-6 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold shadow-lg shadow-green-500/25 transition-colors btn-press"
          >
            <Plus size={18} /> Add New Product
          </button>

          {editingProduct && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-dark-card p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-dark-border shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">{editingProduct.id ? 'Edit Product' : 'New Product'}</h2>
                  <button onClick={() => setEditingProduct(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                    <X className="text-slate-600 dark:text-slate-400" />
                  </button>
                </div>
                <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="md:col-span-2 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl p-6 text-center bg-gray-50 dark:bg-slate-800">
                    {editingProduct.image ? (
                        <div className="relative inline-block">
                             <img src={editingProduct.image} alt="Preview" className="h-32 object-contain mx-auto mb-2 rounded-lg" />
                             <button type="button" onClick={() => setEditingProduct({...editingProduct, image: ''})} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:bg-red-600">
                               <X size={12}/>
                             </button>
                        </div>
                    ) : (
                        <label className="cursor-pointer block">
                            <Upload className="mx-auto text-gray-400 mb-3" size={32} />
                            <span className="text-brand-blue font-semibold">Upload Product Image</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'productImage')} />
                        </label>
                    )}
                  </div>

                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Title" value={editingProduct.title || ''} onChange={e => setEditingProduct({...editingProduct, title: e.target.value})} required />
                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Price" type="number" value={editingProduct.price || ''} onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})} required />
                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Original Price" type="number" value={editingProduct.originalPrice || ''} onChange={e => setEditingProduct({...editingProduct, originalPrice: Number(e.target.value)})} />
                  <select className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" value={editingProduct.category || ''} onChange={e => setEditingProduct({...editingProduct, category: e.target.value})} required>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    <option value="Adult">Adult 18+</option>
                  </select>
                  
                  <div className="md:col-span-2 flex flex-wrap gap-4 bg-gray-50 dark:bg-slate-800 p-4 rounded-xl">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" id="deal" className="w-4 h-4 accent-yellow-500" checked={editingProduct.isDealOfDay || false} onChange={e => setEditingProduct({...editingProduct, isDealOfDay: e.target.checked})} />
                        <label htmlFor="deal" className="flex items-center gap-1 font-semibold text-yellow-600 dark:text-yellow-500"><Star size={16} fill="currentColor"/> Deal of the Day</label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" id="hot" className="w-4 h-4 accent-red-500" checked={editingProduct.isHot || false} onChange={e => setEditingProduct({...editingProduct, isHot: e.target.checked})} />
                        <label htmlFor="hot" className="flex items-center gap-1 font-semibold text-red-600 dark:text-red-500"><Flame size={16} fill="currentColor"/> Hot Product</label>
                      </div>
                       <div className="flex items-center gap-2">
                         <input type="checkbox" id="adult" className="w-4 h-4 accent-slate-600" checked={editingProduct.isAdult || false} onChange={e => setEditingProduct({...editingProduct, isAdult: e.target.checked})} />
                         <label htmlFor="adult" className="text-slate-600 dark:text-slate-400">Is Adult (18+)</label>
                      </div>
                       <div className="flex items-center gap-2">
                         <input type="checkbox" id="prime" className="w-4 h-4 accent-brand-blue" checked={editingProduct.isPrime || false} onChange={e => setEditingProduct({...editingProduct, isPrime: e.target.checked})} />
                         <label htmlFor="prime" className="text-slate-600 dark:text-slate-400">Prime Delivery</label>
                      </div>
                  </div>

                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Discount Label (e.g. 50% OFF)" value={editingProduct.discountLabel || ''} onChange={e => setEditingProduct({...editingProduct, discountLabel: e.target.value})} />
                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Tag (e.g. Sale)" value={editingProduct.tag || ''} onChange={e => setEditingProduct({...editingProduct, tag: e.target.value})} />
                  
                  <textarea className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl md:col-span-2 text-slate-800 dark:text-white" placeholder="Short Description" value={editingProduct.description || ''} onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} required />
                  <textarea className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl md:col-span-2 h-32 text-slate-800 dark:text-white" placeholder="Long Description (HTML allowed)" value={editingProduct.longDescription || ''} onChange={e => setEditingProduct({...editingProduct, longDescription: e.target.value})} />
                  
                  <div className="md:col-span-2">
                    <button type="submit" disabled={loading} className="bg-brand-blue hover:bg-brand-darkBlue text-white px-6 py-3 rounded-xl w-full font-semibold disabled:opacity-50 shadow-lg shadow-blue-500/25 transition-colors">
                      {loading ? 'Saving...' : 'Save Product'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-card dark:shadow-none overflow-hidden border border-gray-100 dark:border-dark-border">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                  <tr>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Product</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Price</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Flags</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                          {p.image && <img src={p.image} className="w-12 h-12 object-cover rounded-lg bg-gray-100 dark:bg-slate-700" />}
                          <span className="max-w-xs truncate text-slate-800 dark:text-white font-medium">{p.title}</span>
                      </td>
                      <td className="p-4 text-slate-800 dark:text-white font-semibold">₹{p.price}</td>
                      <td className="p-4 flex gap-2">
                          {p.isDealOfDay && <span title="Deal of Day" className="text-yellow-500"><Star size={16} fill="currentColor"/></span>}
                          {p.isHot && <span title="Hot" className="text-red-500"><Flame size={16} fill="currentColor"/></span>}
                          {p.isAdult && <span title="Adult" className="text-slate-800 dark:text-white font-bold text-xs border border-slate-800 dark:border-white px-1.5 py-0.5 rounded">18+</span>}
                      </td>
                      <td className="p-4 flex gap-2">
                        <button onClick={() => setEditingProduct(p)} className="text-brand-blue hover:bg-blue-50 dark:hover:bg-blue-900/30 p-2 rounded-lg transition-colors"><Edit size={18}/></button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 p-2 rounded-lg transition-colors"><Trash2 size={18}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div>
           <button 
            onClick={() => setEditingCategory({})} 
            className="mb-6 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold shadow-lg shadow-green-500/25 transition-colors btn-press"
          >
            <Plus size={18} /> Add New Category
          </button>

          {editingCategory && (
             <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-dark-card p-6 rounded-2xl w-full max-w-sm border border-gray-100 dark:border-dark-border shadow-2xl">
                <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">Category</h2>
                <form onSubmit={handleSaveCategory} className="flex flex-col gap-4">
                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Name" value={editingCategory.name || ''} onChange={e => setEditingCategory({...editingCategory, name: e.target.value})} required />
                  <input className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-slate-800 dark:text-white" placeholder="Icon (Emoji)" value={editingCategory.icon || ''} onChange={e => setEditingCategory({...editingCategory, icon: e.target.value})} required />
                  <button type="submit" disabled={loading} className="bg-brand-blue hover:bg-brand-darkBlue text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50 shadow-lg shadow-blue-500/25">
                    {loading ? 'Saving...' : 'Save Category'}
                  </button>
                  <button type="button" onClick={() => setEditingCategory(null)} className="text-gray-500 dark:text-slate-400 text-sm hover:underline">Cancel</button>
                </form>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(c => (
              <div key={c.name} className="bg-white dark:bg-dark-card p-5 rounded-2xl shadow-card dark:shadow-none border border-gray-100 dark:border-dark-border flex items-center justify-between hover:border-brand-blue/30 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{c.icon}</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{c.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
