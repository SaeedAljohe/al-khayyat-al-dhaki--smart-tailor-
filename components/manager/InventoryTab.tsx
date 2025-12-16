import React, { useState } from 'react';
import { FabricItem, FabricVariant } from '../../types';
import { Plus, Trash2, Edit, Search, AlertCircle, PackageOpen, Save, X, Palette } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface InventoryTabProps {
  inventory: FabricItem[];
  setInventory: React.Dispatch<React.SetStateAction<FabricItem[]>>;
}

export const InventoryTab: React.FC<InventoryTabProps> = ({ inventory, setInventory }) => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');

  // Add Form State
  const [newFabricName, setNewFabricName] = useState('');
  const [newFabricPrice, setNewFabricPrice] = useState('');
  const [tempVariants, setTempVariants] = useState<FabricVariant[]>([]);
  const [variantColor, setVariantColor] = useState('');
  const [variantQty, setVariantQty] = useState('');
  
  // Edit Form State
  const [editingFabric, setEditingFabric] = useState<FabricItem | null>(null);
  const [newEditVariantColor, setNewEditVariantColor] = useState('');
  const [newEditVariantQty, setNewEditVariantQty] = useState('');

  // --- ADD HANDLERS ---
  const handleAddVariant = () => { 
      if (variantColor && variantQty) { 
          setTempVariants([...tempVariants, { color: variantColor, quantity: Number(variantQty) }]); 
          setVariantColor(''); setVariantQty(''); 
      } 
  };
  
  const removeTempVariant = (idx: number) => { 
      setTempVariants(tempVariants.filter((_, i) => i !== idx)); 
  };
  
  const handleAddFabric = () => {
    if (newFabricName && tempVariants.length > 0) {
      setInventory([...inventory, { 
          id: Date.now().toString(), 
          name: newFabricName, 
          variants: tempVariants, 
          pricePerMeter: Number(newFabricPrice) || 0 
      }]);
      setNewFabricName(''); setNewFabricPrice(''); setTempVariants([]);
    } else {
        alert(t('fillAllFields'));
    }
  };
  
  const handleDeleteFabric = (id: string) => { 
      if(window.confirm(t('confirmDelete'))) setInventory(inventory.filter(i => i.id !== id)); 
  };

  // --- EDIT HANDLERS ---
  const handleUpdateFabric = () => { 
      if (editingFabric) { 
          setInventory(inventory.map(item => item.id === editingFabric.id ? editingFabric : item)); 
          setEditingFabric(null); 
          setNewEditVariantColor('');
          setNewEditVariantQty('');
      } 
  };

  const handleAddVariantToEdit = () => {
      if (editingFabric && newEditVariantColor && newEditVariantQty) {
          setEditingFabric({
              ...editingFabric,
              variants: [...editingFabric.variants, { color: newEditVariantColor, quantity: Number(newEditVariantQty) }]
          });
          setNewEditVariantColor('');
          setNewEditVariantQty('');
      }
  };

  const handleRemoveVariantFromEdit = (idx: number) => {
      if (editingFabric) {
          const newVars = editingFabric.variants.filter((_, i) => i !== idx);
          setEditingFabric({ ...editingFabric, variants: newVars });
      }
  };

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in items-start">
        
        {/* Left Column: Add New */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6">
            <h3 className="font-bold text-lg mb-6 text-navy-900 flex items-center gap-2">
                <div className="bg-navy-900 text-white p-2 rounded-lg"><Plus className="w-4 h-4"/></div>
                {t('add')} {t('fabric')}
            </h3>
            
            <div className="space-y-5">
                <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{t('fabricName')}</label>
                    <input value={newFabricName} onChange={e => setNewFabricName(e.target.value)} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-navy-900 outline-none" placeholder={t('fabricName')} />
                </div>
                
                <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{t('priceMeter')}</label>
                    <div className="relative">
                        <input value={newFabricPrice} onChange={e => setNewFabricPrice(e.target.value)} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-navy-900 outline-none" type="number" placeholder="0.00" />
                        <span className="absolute right-3 rtl:left-3 rtl:right-auto top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">{t('sar')}</span>
                    </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <h4 className="text-xs font-bold mb-3 flex items-center gap-1 text-gray-600"><Palette className="w-3 h-3"/> {t('variants')}</h4>
                    
                    <div className="flex gap-2 mb-3">
                        <input value={variantColor} onChange={e => setVariantColor(e.target.value)} className="flex-1 border p-2 rounded-lg text-sm outline-none" placeholder={t('color')} />
                        <input value={variantQty} onChange={e => setVariantQty(e.target.value)} className="w-20 border p-2 rounded-lg text-sm outline-none" type="number" placeholder={t('qty')} />
                        <button onClick={handleAddVariant} className="bg-gold-600 text-white p-2 rounded-lg hover:bg-gold-700"><Plus className="w-4 h-4"/></button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                        {tempVariants.length === 0 && <span className="text-xs text-gray-400 italic w-full text-center py-2">{t('addVariant')}</span>}
                        {tempVariants.map((v, i) => (
                            <span key={i} className="text-xs bg-white border shadow-sm px-2 py-1.5 rounded-lg flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-navy-900"></span>
                                <b>{v.color}</b> 
                                <span className="text-gray-500">| {v.quantity}m</span>
                                <button onClick={() => removeTempVariant(i)} className="text-red-500 hover:bg-red-50 rounded p-0.5"><X className="w-3 h-3"/></button>
                            </span>
                        ))}
                    </div>
                </div>

                <button onClick={handleAddFabric} className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-navy-800 transition-all">{t('save')}</button>
            </div>
        </div>

        {/* Right Column: List */}
        <div className="lg:col-span-8 space-y-6">
            {/* Search */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400"/>
                <input 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                    placeholder={t('search')} 
                    className="flex-1 outline-none text-sm font-bold text-navy-900" 
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredInventory.map(item => (
                    <div key={item.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h4 className="font-black text-lg text-navy-900">{item.name}</h4>
                                <p className="text-sm font-bold text-gold-600">{item.pricePerMeter} {t('sar')} <span className="text-gray-400 font-normal">/ {t('meter')}</span></p>
                            </div>
                            <div className="flex gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                <button onClick={() => setEditingFabric(item)} className="text-blue-600 p-2 bg-blue-50 hover:bg-blue-100 rounded-lg"><Edit className="w-4 h-4"/></button>
                                <button onClick={() => handleDeleteFabric(item.id)} className="text-red-600 p-2 bg-red-50 hover:bg-red-100 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {item.variants.map((v, i) => (
                                <div key={i} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-3 h-3 rounded-full border ${v.color === 'أبيض' ? 'bg-white' : 'bg-gray-200'}`}></div>
                                        <span className="font-bold text-gray-700">{v.color}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`font-mono font-bold ${v.quantity < 50 ? 'text-red-600' : 'text-navy-900'}`}>{v.quantity}m</span>
                                        {v.quantity < 50 && <AlertCircle className="w-4 h-4 text-red-500" />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                {filteredInventory.length === 0 && (
                     <div className="col-span-full py-12 text-center text-gray-400">
                         <PackageOpen className="w-16 h-16 mx-auto mb-4 opacity-20"/>
                         <p>{t('noOrdersFound')}</p>
                     </div>
                )}
            </div>
        </div>

        {/* Edit Modal */}
        {editingFabric && (
             <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                 <div className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-200">
                     <div className="flex justify-between items-center mb-6">
                         <h3 className="font-bold text-xl text-navy-900">{t('editFabric')}</h3>
                         <button onClick={() => setEditingFabric(null)}><X className="w-6 h-6 text-gray-400 hover:text-red-500"/></button>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4 mb-6">
                         <div>
                             <label className="block text-xs font-bold text-gray-500 mb-1">{t('fabricName')}</label>
                             <input value={editingFabric.name} onChange={e => setEditingFabric({...editingFabric, name: e.target.value})} className="w-full border p-3 rounded-xl outline-none" />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-gray-500 mb-1">{t('priceMeter')}</label>
                             <input value={editingFabric.pricePerMeter} onChange={e => setEditingFabric({...editingFabric, pricePerMeter: Number(e.target.value)})} className="w-full border p-3 rounded-xl outline-none" type="number" />
                         </div>
                     </div>
                     
                     <div className="mb-6">
                         <label className="block text-xs font-bold text-gray-500 mb-2">{t('variants')}</label>
                         <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 max-h-60 overflow-y-auto space-y-2 custom-scrollbar">
                             {editingFabric.variants.map((v, idx) => (
                                 <div key={idx} className="flex gap-3 items-center bg-white p-2 rounded-lg border shadow-sm">
                                     <input value={v.color} disabled className="flex-1 bg-transparent border-none font-bold text-gray-600 outline-none" />
                                     <div className="flex items-center gap-1 bg-gray-50 rounded-lg px-2 border">
                                        <span className="text-xs text-gray-400">Qty:</span>
                                        <input 
                                            type="number" 
                                            value={v.quantity} 
                                            onChange={(e) => {
                                                const newVars = [...editingFabric.variants];
                                                newVars[idx].quantity = Number(e.target.value);
                                                setEditingFabric({...editingFabric, variants: newVars});
                                            }}
                                            className="w-16 bg-transparent border-none text-center font-bold outline-none py-1" 
                                        />
                                     </div>
                                     <button onClick={() => handleRemoveVariantFromEdit(idx)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                                 </div>
                             ))}
                             
                             {/* Add New Variant Row inside Edit */}
                             <div className="flex gap-2 items-center pt-2 border-t border-dashed mt-2">
                                <input 
                                    value={newEditVariantColor} 
                                    onChange={e => setNewEditVariantColor(e.target.value)} 
                                    className="flex-1 border p-2 rounded-lg text-sm outline-none" 
                                    placeholder={t('color')} 
                                />
                                <input 
                                    value={newEditVariantQty} 
                                    onChange={e => setNewEditVariantQty(e.target.value)} 
                                    className="w-20 border p-2 rounded-lg text-sm outline-none" 
                                    type="number" 
                                    placeholder={t('qty')} 
                                />
                                <button 
                                    onClick={handleAddVariantToEdit} 
                                    disabled={!newEditVariantColor || !newEditVariantQty}
                                    className="bg-navy-900 disabled:bg-gray-300 text-white p-2 rounded-lg"
                                >
                                    <Plus className="w-4 h-4"/>
                                </button>
                             </div>
                         </div>
                     </div>

                     <div className="flex gap-3">
                         <button onClick={handleUpdateFabric} className="flex-1 bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 shadow-lg">{t('save')}</button>
                     </div>
                 </div>
             </div>
        )}
    </div>
  );
};