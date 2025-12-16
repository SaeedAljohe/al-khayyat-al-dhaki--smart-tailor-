import React, { useState } from 'react';
import { StyleOption, StyleCategory } from '../../types';
import { Plus, Trash2, Edit, Image as ImageIcon, Save, X, Filter, LayoutGrid } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface StylesTabProps {
  styleOptions: StyleOption[];
  setStyleOptions: React.Dispatch<React.SetStateAction<StyleOption[]>>;
}

export const StylesTab: React.FC<StylesTabProps> = ({ styleOptions, setStyleOptions }) => {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleCategory, setNewStyleCategory] = useState<StyleCategory>('collar');
  const [newStyleImage, setNewStyleImage] = useState('');

  // Editing State
  const [editingStyle, setEditingStyle] = useState<StyleOption | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEditing: boolean = false) => { 
      if (e.target.files && e.target.files[0]) { 
          const imageUrl = URL.createObjectURL(e.target.files[0]); 
          if (isEditing && editingStyle) {
              setEditingStyle({ ...editingStyle, imageUrl });
          } else {
              setNewStyleImage(imageUrl); 
          }
      } 
  };
  
  const handleAddStyle = () => { 
      if (newStyleName) { 
          setStyleOptions([...styleOptions, { 
              id: Date.now().toString(), 
              name: newStyleName, 
              category: newStyleCategory, 
              imageUrl: newStyleImage || undefined, 
              iconId: !newStyleImage ? 'SadahCollar' : undefined 
          }]); 
          setNewStyleName(''); setNewStyleImage(''); 
      } 
  };
  
  const handleUpdateStyle = () => {
      if (editingStyle) {
          setStyleOptions(styleOptions.map(s => s.id === editingStyle.id ? editingStyle : s));
          setEditingStyle(null);
      }
  };

  const handleDeleteStyle = (id: string) => { 
      if(window.confirm(t('confirmDelete'))) setStyleOptions(styleOptions.filter(s => s.id !== id)); 
  };

  const filteredStyles = activeCategory === 'all' 
    ? styleOptions 
    : styleOptions.filter(s => s.category === activeCategory);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in items-start">
        
        {/* Left: Add New */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6">
            <h3 className="font-bold text-lg mb-6 text-navy-900 flex items-center gap-2">
                <div className="bg-navy-900 text-white p-2 rounded-lg"><Plus className="w-4 h-4"/></div>
                {t('add')} {t('styles')}
            </h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{t('styleName')}</label>
                    <input value={newStyleName} onChange={e => setNewStyleName(e.target.value)} className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-navy-900" placeholder={t('styleName')} />
                </div>
                
                <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{t('category')}</label>
                    <select 
                        value={newStyleCategory} 
                        onChange={e => setNewStyleCategory(e.target.value as StyleCategory)}
                        className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-navy-900"
                    >
                        <option value="collar">{t('collar')}</option>
                        <option value="sleeve">{t('sleeve')}</option>
                        <option value="pocket">{t('pocket')}</option>
                        <option value="placket">{t('placket')}</option>
                    </select>
                </div>
                
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:bg-gray-50 transition-colors group">
                    <div className="w-full h-32 flex items-center justify-center bg-gray-50 rounded-lg mb-3 overflow-hidden border border-gray-100 group-hover:border-navy-200 transition-colors">
                        {newStyleImage ? <img src={newStyleImage} className="h-full object-contain"/> : <ImageIcon className="w-8 h-8 text-gray-400 group-hover:text-navy-900 transition-colors"/>}
                    </div>
                    <span className="text-xs font-bold text-gray-500 group-hover:text-navy-900">{newStyleImage ? t('changeImage') : t('uploadImage')}</span>
                    <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, false)} />
                </label>
                
                <button onClick={handleAddStyle} className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 transition-colors shadow-lg">{t('save')}</button>
            </div>
        </div>

        {/* Right: Gallery */}
        <div className="lg:col-span-8 space-y-6">
            
            {/* Filter Tabs */}
            <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap gap-2">
                {['all', 'collar', 'sleeve', 'pocket', 'placket'].map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
                            ${activeCategory === cat 
                                ? 'bg-navy-900 text-white shadow-md' 
                                : 'text-gray-500 hover:bg-gray-50 hover:text-navy-900'}
                        `}
                    >
                        {cat === 'all' ? t('all') : t(cat)}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredStyles.map(style => (
                    <div key={style.id} className="bg-white border border-gray-100 p-4 rounded-2xl flex flex-col items-center relative group hover:shadow-lg hover:border-navy-100 transition-all duration-300">
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                             <button onClick={() => setEditingStyle(style)} className="text-blue-600 bg-white shadow-sm border p-1.5 rounded-lg hover:bg-blue-50"><Edit className="w-3 h-3"/></button>
                             <button onClick={() => handleDeleteStyle(style.id)} className="text-red-600 bg-white shadow-sm border p-1.5 rounded-lg hover:bg-red-50"><Trash2 className="w-3 h-3"/></button>
                        </div>
                        
                        <div className="w-24 h-24 bg-gray-50 rounded-xl mb-4 flex items-center justify-center overflow-hidden border border-gray-100 group-hover:scale-105 transition-transform">
                            {style.imageUrl ? <img src={style.imageUrl} alt={style.name} className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-gray-300">?</span>}
                        </div>
                        <span className="font-bold text-sm text-center text-navy-900 mb-1">{style.name}</span>
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider bg-gray-100 px-2 py-1 rounded-lg">{t(style.category)}</span>
                    </div>
                ))}
                {filteredStyles.length === 0 && (
                     <div className="col-span-full py-12 text-center text-gray-400">
                         <LayoutGrid className="w-12 h-12 mx-auto mb-2 opacity-20"/>
                         <p>{t('noOrdersFound')}</p>
                     </div>
                )}
            </div>
        </div>

        {/* Edit Modal */}
        {editingStyle && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl animate-fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-xl text-navy-900">{t('editStyle')}</h3>
                        <button onClick={() => setEditingStyle(null)}><X className="w-6 h-6 text-gray-400 hover:text-red-500"/></button>
                    </div>
                    
                    <div className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">{t('name')}</label>
                            <input value={editingStyle.name} onChange={e => setEditingStyle({...editingStyle, name: e.target.value})} className="w-full border p-3 rounded-xl outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">{t('category')}</label>
                            <select 
                                value={editingStyle.category} 
                                onChange={e => setEditingStyle({...editingStyle, category: e.target.value as StyleCategory})}
                                className="w-full border p-3 rounded-xl outline-none"
                            >
                                <option value="collar">{t('collar')}</option>
                                <option value="sleeve">{t('sleeve')}</option>
                                <option value="pocket">{t('pocket')}</option>
                                <option value="placket">{t('placket')}</option>
                            </select>
                        </div>

                        <label className="flex items-center gap-4 border p-3 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden shrink-0 border">
                                {editingStyle.imageUrl ? <img src={editingStyle.imageUrl} className="w-full h-full object-cover"/> : <ImageIcon className="w-6 h-6 text-gray-400"/>}
                            </div>
                            <span className="text-sm font-bold text-blue-600">{t('changeImage')}</span>
                            <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, true)} />
                        </label>

                        <div className="flex gap-3 pt-2">
                            <button onClick={handleUpdateStyle} className="flex-1 bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 flex justify-center gap-2 shadow-lg">
                                <Save className="w-5 h-5"/> {t('save')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};