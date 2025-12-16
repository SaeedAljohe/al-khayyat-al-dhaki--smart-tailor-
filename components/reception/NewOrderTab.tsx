
import React, { useState, useEffect, useMemo } from 'react';
import { Order, OrderStatus, Measurements, Customer, FabricItem, StyleOption, SystemSettings, Tailor, Showroom } from '../../types';
import { Save, Search, UserPlus, CheckCircle2, Scissors, X, ChevronRight, Palette, FileText, Printer, UserCog, MessageCircle } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';
import { ThobeVisualizer } from '../ThobeVisualizer';
import { sendOrderCreatedWhatsApp } from '../../utils/whatsapp';

interface NewOrderTabProps {
  orders: Order[];
  customers: Customer[];
  onAddOrder: (order: Order) => void;
  onAddCustomer: (customer: Customer) => void;
  onUpdateOrder: (order: Order) => void;
  inventory: FabricItem[];
  styleOptions: StyleOption[];
  tailors: Tailor[];
  settings: SystemSettings;
  currentShowroomId: string;
  currentShowroom: Showroom;
}

const initialMeasurements: Measurements = {
  length: 58, shoulder: 16, chest: 22, waist: 20, kom: 24, neck: 15, hand: 7, kabk: 9, mafsal: 10, khatwa: 30,
  belly: 0, hips: 0, wrist: 0, chestWidth: 0, placketLength: 0, collarWidth: 0, sideLength: 0
};

// --- Icons ---
const Icons: Record<string, React.FC<any>> = {
  SadahCollar: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><circle cx="50" cy="50" r="40" /></svg>,
  QallabiCollar: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><rect x="20" y="20" width="60" height="60" /></svg>,
  ChineseCollar: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><path d="M20 50 L50 20 L80 50" /></svg>,
  VNeck: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><path d="M20 20 L50 80 L80 20" /></svg>,
  TwoButtons: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><circle cx="50" cy="30" r="5"/><circle cx="50" cy="70" r="5"/></svg>,
  PlainSleeve: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><rect x="30" y="10" width="40" height="80"/></svg>,
  CuffSleeve: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><rect x="30" y="10" width="40" height="60"/><rect x="25" y="70" width="50" height="20"/></svg>,
  LooseSleeve: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><path d="M30 10 L20 90 L80 90 L70 10 Z"/></svg>,
  TriangleSleeve: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><path d="M30 10 L50 90 L70 10 Z"/></svg>,
  SquarePocket: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><rect x="20" y="20" width="60" height="60"/></svg>,
  RoundPocket: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><path d="M20 20 L80 20 L80 60 Q50 90 20 60 Z"/></svg>,
  HiddenPocket: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><line x1="20" y1="50" x2="80" y2="50" strokeDasharray="4"/></svg>,
  PenPocket: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><rect x="40" y="20" width="20" height="60"/></svg>,
  HiddenPlacket: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><rect x="45" y="10" width="10" height="80"/></svg>,
  VisibleButtons: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><circle cx="50" cy="20" r="3"/><circle cx="50" cy="50" r="3"/><circle cx="50" cy="80" r="3"/></svg>,
  Embroidery: () => <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="2"><path d="M40 10 Q60 50 40 90 M60 10 Q40 50 60 90" /></svg>,
};

const StyleCard: React.FC<{ item: StyleOption, selected: boolean, onClick: () => void }> = ({ item, selected, onClick }) => {
  const SvgIcon = item.iconId && Icons[item.iconId] ? Icons[item.iconId] : null;
  return (
     <div onClick={onClick} className={`cursor-pointer group relative rounded-2xl p-4 flex flex-col items-center justify-center gap-3 transition-all duration-300 ${selected ? 'bg-navy-900 text-white shadow-xl scale-105' : 'bg-white border border-gray-100 hover:border-gold-300 hover:shadow-md'}`}>
       <div className={`w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden transition-colors ${selected ? 'bg-white/10 text-gold-400' : 'bg-gray-50 text-navy-900 group-hover:bg-gold-50'}`}>
         {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" /> : SvgIcon ? <SvgIcon /> : <span className="text-xl">?</span>}
       </div>
       <span className={`font-bold text-xs text-center ${selected ? 'text-white' : 'text-gray-600'}`}>{item.name}</span>
       {selected && <div className="absolute top-2 right-2"><CheckCircle2 className="w-4 h-4 text-gold-500" /></div>}
     </div>
  );
};

export const NewOrderTab: React.FC<NewOrderTabProps> = ({ 
  orders, 
  customers, 
  onAddOrder, 
  onAddCustomer, 
  onUpdateOrder, 
  inventory, 
  styleOptions, 
  tailors, 
  settings, 
  currentShowroomId, 
  currentShowroom 
}) => {
  const { t } = useLanguage();
  const [designTab, setDesignTab] = useState<'collar' | 'sleeve' | 'pocket' | 'placket'>('collar');
  
  // New Order State
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [phoneSearch, setPhoneSearch] = useState('');
  const [measurements, setMeasurements] = useState<Measurements>(initialMeasurements);
  const [activeMeasurement, setActiveMeasurement] = useState<string | null>(null); // For Visualization
  const [selectedFabricId, setSelectedFabricId] = useState(inventory[0]?.id || '');
  const [color, setColor] = useState('');
  const [preferredTailorId, setPreferredTailorId] = useState('');
  const [manualFabricAmount, setManualFabricAmount] = useState<number>(3.5);
  const [price, setPrice] = useState(350);
  const [notes, setNotes] = useState('');
  
  // Modal States
  const [showInvoice, setShowInvoice] = useState<Order | null>(null);
  const [invoiceMode, setInvoiceMode] = useState<'tag' | 'tax_invoice'>('tag');
  
  // New Customer State (For Order Flow)
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');

  // Unit Toggle
  const [activeUnit, setActiveUnit] = useState<'inch' | 'cm'>(settings.measurementUnit === 'both' ? 'inch' : settings.measurementUnit as 'inch' | 'cm');

  const selectedFabric = inventory.find(f => f.id === selectedFabricId) || inventory[0];

  useEffect(() => {
    if (selectedFabric) {
        const colorExists = selectedFabric.variants.some(v => v.color === color);
        if (!colorExists) setColor(selectedFabric.variants[0]?.color || '');
    }
  }, [selectedFabricId, selectedFabric]);

  // Reset logic when showroom changes
  useEffect(() => {
     setSelectedCustomer(null);
     setIsCustomerModalOpen(false);
     setPhoneSearch('');
  }, [currentShowroomId]);

  // Styles defaults
  const [collar, setCollar] = useState(styleOptions.find(s=>s.category==='collar')?.name || '');
  const [cuff, setCuff] = useState(styleOptions.find(s=>s.category==='sleeve')?.name || '');
  const [pocket, setPocket] = useState(styleOptions.find(s=>s.category==='pocket')?.name || '');
  const [placket, setPlacket] = useState(styleOptions.find(s=>s.category==='placket')?.name || '');

  // Calculate Previous Tailor
  const previousTailorId = useMemo(() => {
      if (!selectedCustomer) return null;
      const lastOrderWithTailor = orders
          .filter(o => o.customerId === selectedCustomer.id && o.assignedTailorId)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      return lastOrderWithTailor?.assignedTailorId || null;
  }, [selectedCustomer, orders]);

  // Update preferredTailorId when customer changes
  useEffect(() => {
      // Always reset to '' (Automatic) when a customer is selected.
      setPreferredTailorId('');
  }, [selectedCustomer]);

  const handleSearchCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.phone.includes(phoneSearch) && c.showroomId === currentShowroomId);
    if (cust) {
      setSelectedCustomer(cust);
      setMeasurements(cust.measurements);
    } else {
      setSelectedCustomer(null);
      setNewCustPhone(phoneSearch); 
    }
  };

  const handleAddCustomer = () => {
    if(!newCustName || !newCustPhone) {
        alert(t('fillAllFields'));
        return;
    }
    const newCust: Customer = {
      id: Math.random().toString(36).substr(2, 9),
      name: newCustName,
      phone: newCustPhone,
      measurements: initialMeasurements,
      totalSpent: 0,
      ordersCount: 0,
      showroomId: currentShowroomId
    };
    onAddCustomer(newCust);
    setSelectedCustomer(newCust);
    setMeasurements(newCust.measurements);
    setNewCustName(''); setNewCustPhone('');
    setIsCustomerModalOpen(false);
    setPhoneSearch(newCust.phone);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) { alert(t('selectCustomer')); return; }

    const finalFabricUsed = settings.fabricCalculationType === 'fixed' ? settings.defaultFabricUsage : manualFabricAmount;
    const selectedVariant = selectedFabric?.variants.find(v => v.color === color);
    
    if (selectedVariant && selectedVariant.quantity < finalFabricUsed) {
      alert(t('lowStock')); return;
    }

    const newOrder: Order = {
      id: Math.floor(1000 + Math.random() * 9000).toString(),
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      phone: selectedCustomer.phone,
      showroomId: currentShowroomId,
      date: new Date().toISOString().split('T')[0],
      deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: OrderStatus.PENDING,
      measurements: measurements,
      fabric: selectedFabric?.name || 'Unknown',
      fabricColor: color,
      fabricUsed: finalFabricUsed,
      collarType: collar,
      cuffType: cuff,
      pocketType: pocket,
      placketType: placket,
      notes: notes,
      price,
      printCount: 0,
      invoicePrintCount: 0,
      factoryPrintCount: 0,
      preferredTailorId: preferredTailorId || undefined
    };

    onAddOrder(newOrder);
    setInvoiceMode('tag');
    setShowInvoice(newOrder);
    
    // Auto send WhatsApp Message
    sendOrderCreatedWhatsApp(newOrder);
  };

  const handlePrint = (order: Order) => {
      window.print();
      if(invoiceMode === 'tag') onUpdateOrder({ ...order, printCount: order.printCount + 1 });
      else onUpdateOrder({ ...order, invoicePrintCount: (order.invoicePrintCount || 0) + 1 });
  };

  // --- Measurement Conversion Logic ---
  const toCm = (inch: number) => (inch * 2.54);
  const toInch = (cm: number) => (cm / 2.54);
  
  const updateMeasurement = (key: keyof Measurements, value: string, unit: 'inch' | 'cm') => {
      const numVal = Number(value);
      if (unit === 'inch') {
          setMeasurements({ ...measurements, [key]: numVal });
      } else {
          setMeasurements({ ...measurements, [key]: toInch(numVal) });
      }
  };

  // Grouping for render
  const measurementGroups = [
      {
          title: t('groupGeneral'),
          keys: ['length']
      },
      {
          title: t('groupUpper'),
          keys: ['shoulder', 'chest', 'belly', 'hips', 'chestWidth']
      },
      {
          title: t('groupSleeves'),
          keys: ['kom', 'mafsal', 'wrist', 'kabk']
      },
      {
          title: t('groupNeck'),
          keys: ['neck', 'placketLength', 'collarWidth']
      },
      {
          title: t('groupLower'),
          keys: ['khatwa', 'sideLength']
      },
      {
          title: t('groupAdvanced'),
          keys: ['shoulderSlope', 'armholeDepth']
      }
  ];

  return (
    // Fixed height container to enable independent scrolling
    <div className="grid grid-cols-12 gap-6 animate-fade-in items-start lg:h-[calc(100vh-160px)]">
      
      {/* LEFT COLUMN: Controls & Input (Scrollable) */}
      <div className="col-span-12 lg:col-span-7 space-y-8 lg:overflow-y-auto lg:pr-4 lg:pb-20 custom-scrollbar h-full">
         
         {/* 1. Customer Section */}
         <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold-50 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
            
            <h2 className="text-xl font-black text-navy-900 mb-6 flex items-center gap-2 relative z-10">
                <span className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm">1</span>
                {t('customersList')}
            </h2>

            {!selectedCustomer ? (
                <div className="relative z-10">
                    <form onSubmit={handleSearchCustomer} className="flex gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5"/>
                            <input 
                                value={phoneSearch} 
                                onChange={e => setPhoneSearch(e.target.value)} 
                                placeholder={t('searchPlaceholder')} 
                                className="w-full pr-12 pl-4 py-4 bg-gray-50 border-2 border-transparent focus:bg-white focus:border-navy-900 rounded-2xl outline-none transition-all font-bold text-lg" 
                            />
                        </div>
                        <button type="submit" className="bg-navy-900 text-white px-6 rounded-2xl hover:bg-navy-800 transition-colors shadow-lg"><Search className="w-6 h-6"/></button>
                        <button 
                            type="button" 
                            onClick={() => { 
                                setSelectedCustomer(null); 
                                setNewCustPhone(phoneSearch);
                                setNewCustName('');
                                setIsCustomerModalOpen(true);
                            }} 
                            className="bg-gold-500 text-white px-6 rounded-2xl hover:bg-gold-600 transition-colors shadow-lg"
                        >
                            <UserPlus className="w-6 h-6"/>
                        </button>
                    </form>
                </div>
            ) : (
                <div className="relative z-10 bg-green-50 border border-green-200 p-4 rounded-2xl flex justify-between items-center animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-xl border-2 border-green-200">
                            {selectedCustomer.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-black text-lg text-navy-900">{selectedCustomer.name}</h3>
                            <p className="text-sm text-green-700 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> {t('lastOrder')}: {selectedCustomer.lastOrderDate || t('new')}</p>
                        </div>
                    </div>
                    <button onClick={() => setSelectedCustomer(null)} className="text-sm font-bold text-gray-500 hover:text-navy-900 underline">{t('change')}</button>
                </div>
            )}
         </div>

         <div className={`space-y-8 transition-all duration-500 ${!selectedCustomer ? 'opacity-40 pointer-events-none grayscale blur-sm' : ''}`}>
            
            {/* 2. Fabric & Color */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-black text-navy-900 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm">2</span>
                    {t('fabric')} & {t('color')}
                </h2>
                <div className={`grid grid-cols-1 ${settings.fabricCalculationType === 'dynamic' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-6`}>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">{t('fabricName')}</label>
                        <div className="relative">
                            <select value={selectedFabricId} onChange={e => setSelectedFabricId(e.target.value)} className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl appearance-none font-bold text-navy-900 focus:bg-white focus:border-navy-900 outline-none transition-all">
                                {inventory.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                            </select>
                            <Palette className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none"/>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">{t('color')}</label>
                        <div className="relative">
                            <select value={color} onChange={e => setColor(e.target.value)} className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl appearance-none font-bold text-navy-900 focus:bg-white focus:border-navy-900 outline-none transition-all">
                                {selectedFabric?.variants.map(v => <option key={v.color} value={v.color}>{v.color}</option>)}
                            </select>
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border border-gray-300 shadow-sm" style={{backgroundColor: color === 'أبيض' ? '#fff' : color === 'سكري' ? '#f5f5dc' : '#eee'}}></div>
                        </div>
                    </div>
                    {settings.fabricCalculationType === 'dynamic' && (
                        <div className="animate-in fade-in slide-in-from-right-4">
                            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">{t('cutAmount')}</label>
                            <div className="relative">
                                 <input 
                                    type="number" 
                                    step="0.1"
                                    value={manualFabricAmount}
                                    onChange={e => setManualFabricAmount(Number(e.target.value))}
                                    className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl font-bold text-navy-900 focus:bg-white focus:border-navy-900 outline-none transition-all"
                                 />
                                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                                     <Scissors className="w-4 h-4 inline-block mr-1"/> {t('meter')}
                                 </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Measurements (Grouped) */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
               <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-navy-900 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm">3</span>
                        {t('measurementsTitle')}
                    </h2>
                    
                    <div className="flex items-center gap-3">
                        {settings.measurementUnit !== 'both' && (
                            <div className="flex bg-gray-100 rounded-xl p-1">
                                <button onClick={() => setActiveUnit('inch')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeUnit === 'inch' ? 'bg-white shadow text-navy-900' : 'text-gray-500'}`}>{t('inch')}</button>
                                <button onClick={() => setActiveUnit('cm')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeUnit === 'cm' ? 'bg-white shadow text-navy-900' : 'text-gray-500'}`}>{t('cm')}</button>
                            </div>
                        )}
                    </div>
               </div>
               
               <div className="space-y-8">
                   {measurementGroups.map((group, groupIdx) => {
                       // Filter keys based on configuration
                       const enabledKeys = group.keys.filter(key => settings.measurementConfig?.[key] !== false);
                       
                       if (enabledKeys.length === 0) return null;

                       return (
                           <div key={groupIdx} className="bg-gray-50 p-4 rounded-2xl">
                               <h3 className="text-sm font-bold text-navy-900 mb-4 border-b border-gray-200 pb-2">{group.title}</h3>
                               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                  {enabledKeys.map((key) => {
                                      const k = key as keyof Measurements;
                                      const inchVal = measurements[k] || 0;
                                      const cmVal = toCm(inchVal);

                                      return (
                                        <div 
                                            key={key} 
                                            className={`relative transition-all duration-300 group ${activeMeasurement === k ? 'scale-105 z-10' : ''}`}
                                        >
                                          <label className={`absolute -top-2 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full z-10 uppercase tracking-wider shadow-sm
                                             ${activeMeasurement === k ? 'bg-navy-900 text-white' : 'bg-white text-gray-500 border border-gray-200'}
                                          `}>
                                              {t(k)}
                                          </label>
                                          
                                          {settings.measurementUnit === 'both' ? (
                                              <div className={`flex shadow-sm rounded-2xl overflow-hidden border-2 transition-colors ${activeMeasurement === k ? 'border-navy-900' : 'border-gray-200 hover:border-gray-300'}`}>
                                                  {/* Inch Input */}
                                                  <div className="flex-1 relative border-l border-gray-200 group-focus-within:bg-white bg-white">
                                                      <input 
                                                        type="number" 
                                                        value={inchVal > 0 ? Number(inchVal.toFixed(2)) : ''} 
                                                        onFocus={() => setActiveMeasurement(k)}
                                                        onBlur={() => setActiveMeasurement(null)}
                                                        onChange={(e) => updateMeasurement(k, e.target.value, 'inch')}
                                                        className="w-full p-3 pr-8 text-center font-bold outline-none bg-white text-navy-900 h-14"
                                                      />
                                                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-bold pointer-events-none opacity-50">
                                                          {t('inch')}
                                                      </span>
                                                  </div>
                                                  
                                                  {/* CM Input */}
                                                  <div className="flex-1 relative bg-gray-50">
                                                      <input 
                                                        type="number" 
                                                        value={cmVal > 0 ? Number(cmVal.toFixed(1)) : ''} 
                                                        onFocus={() => setActiveMeasurement(k)}
                                                        onBlur={() => setActiveMeasurement(null)}
                                                        onChange={(e) => updateMeasurement(k, e.target.value, 'cm')}
                                                        className="w-full p-3 pr-8 text-center font-bold outline-none bg-transparent text-gray-600 h-14"
                                                      />
                                                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-bold pointer-events-none opacity-50">
                                                          {t('cm')}
                                                      </span>
                                                  </div>
                                              </div>
                                          ) : (
                                              <div className="relative">
                                                  <input 
                                                    type="number" 
                                                    value={activeUnit === 'inch' ? (inchVal > 0 ? Number(inchVal.toFixed(2)) : '') : (cmVal > 0 ? Number(cmVal.toFixed(1)) : '')} 
                                                    onFocus={() => setActiveMeasurement(k)}
                                                    onBlur={() => setActiveMeasurement(null)}
                                                    onChange={(e) => updateMeasurement(k, e.target.value, activeUnit)} 
                                                    className={`w-full p-4 rounded-2xl text-center font-bold outline-none border-2 transition-all h-14
                                                        ${activeMeasurement === k ? 'bg-white border-navy-900 text-navy-900 shadow-lg' : 'bg-white border-transparent text-gray-600 hover:border-gray-200'}
                                                    `} 
                                                  />
                                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-bold opacity-50 pointer-events-none">
                                                      {t(activeUnit)}
                                                  </span>
                                              </div>
                                          )}
                                        </div>
                                      );
                                  })}
                               </div>
                           </div>
                       );
                   })}
               </div>
            </div>

            {/* 4. Style Selection */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
               <h2 className="text-xl font-black text-navy-900 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm">4</span>
                    {t('styles')}
               </h2>
               
               {/* Style Tabs */}
               <div className="flex p-1 bg-gray-100 rounded-2xl mb-6 overflow-x-auto no-scrollbar">
                   {['collar', 'sleeve', 'pocket', 'placket'].map(c => (
                       <button 
                         key={c} 
                         onClick={() => setDesignTab(c as any)} 
                         className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold transition-all whitespace-nowrap
                            ${designTab===c ? 'bg-white text-navy-900 shadow-md scale-100' : 'text-gray-500 hover:text-gray-700'}
                         `}
                       >
                           {t(c)}
                       </button>
                   ))}
               </div>

               <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 animate-in fade-in zoom-in duration-300">
                   {styleOptions.filter(s => s.category === designTab).map(opt => (
                       <StyleCard 
                            key={opt.id} item={opt} 
                            selected={(designTab === 'collar' && collar === opt.name) || (designTab === 'sleeve' && cuff === opt.name) || (designTab === 'placket' && placket === opt.name) || (designTab === 'pocket' && pocket === opt.name)}
                            onClick={() => { if(designTab === 'collar') setCollar(opt.name); if(designTab === 'sleeve') setCuff(opt.name); if(designTab === 'placket') setPlacket(opt.name); if(designTab === 'pocket') setPocket(opt.name); }} 
                       />
                   ))}
               </div>
            </div>

            {/* 5. Tailor Preference */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
                    <UserCog className="w-5 h-5 text-gold-600"/> ترشيح الخياط (اختياري)
                </h3>
                <div className="relative">
                    <select
                        value={preferredTailorId}
                        onChange={e => setPreferredTailorId(e.target.value)}
                        className="w-full p-4 bg-gray-50 border-2 border-transparent focus:bg-white focus:border-navy-900 rounded-2xl outline-none transition-all font-bold text-navy-900 appearance-none"
                    >
                        <option value="">أي خياط متاح (تلقائي)</option>
                        {tailors.map(t => (
                            <option key={t.id} value={t.id}>
                                {t.name} {t.id === previousTailorId ? '(خياط سابق ⭐)' : ''}
                            </option>
                        ))}
                    </select>
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ChevronRight className="w-5 h-5 text-gray-400 rotate-90"/>
                    </div>
                </div>
                {previousTailorId && preferredTailorId === previousTailorId && (
                    <div className="mt-2 text-xs text-green-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3"/> تم اختيار الخياط الذي نفذ آخر طلب للعميل.
                    </div>
                )}
            </div>

            {/* 6. Notes */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-navy-900 mb-2 flex items-center gap-2"><FileText className="w-5 h-5"/> {t('notes')}</h3>
                <textarea 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                    className="w-full p-4 bg-gray-50 border-2 border-transparent focus:bg-white focus:border-navy-900 rounded-2xl outline-none transition-all h-32" 
                    placeholder={t('notesPlaceholder')} 
                />
            </div>

         </div>
      </div>

      {/* RIGHT COLUMN: Visualizer & Actions (Fixed/Independent Scroll) */}
      <div className="col-span-12 lg:col-span-5 h-full flex flex-col">
          <div className="space-y-6 w-full h-full lg:overflow-y-auto no-scrollbar lg:pb-24">
              
              {/* Thobe Visualizer (Shared Component) */}
              <ThobeVisualizer activePart={activeMeasurement} measurementConfig={settings.measurementConfig} />

              {/* Action Card */}
              <div className="bg-navy-900 p-6 rounded-3xl text-white shadow-2xl relative overflow-hidden transition-all duration-300">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mt-20 -mr-20 blur-3xl"></div>
                  
                  <div className="flex justify-between items-end mb-6 relative z-10">
                      <div>
                          <p className="text-gray-400 text-sm font-bold mb-1">{t('total')}</p>
                          <div className="flex items-baseline gap-1">
                              <input 
                                  type="number" 
                                  value={price} 
                                  onChange={e => setPrice(Number(e.target.value))} 
                                  className="bg-transparent border-b border-gray-600 text-4xl font-black w-32 focus:border-white outline-none" 
                              />
                              <span className="text-sm font-bold text-gold-500">{t('sar')}</span>
                          </div>
                      </div>
                      <div className="text-right">
                          <p className="text-xs text-gray-400 mb-1">Tailoring Fee</p>
                          <p className="text-lg font-bold">{price} SAR</p>
                      </div>
                  </div>

                  <button 
                      onClick={handleSubmitOrder} 
                      disabled={!selectedCustomer}
                      className="w-full bg-gold-500 hover:bg-gold-600 text-navy-900 py-4 rounded-2xl font-black text-lg shadow-lg hover:shadow-gold-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      <Save className="w-6 h-6"/> {t('save')}
                  </button>
                  
                  {selectedCustomer && (
                     <div className="mt-3 text-center text-xs text-gray-400 flex items-center justify-center gap-1">
                        <MessageCircle className="w-3 h-3"/> سيتم إرسال رسالة واتساب للعميل تلقائياً
                     </div>
                  )}
              </div>

          </div>
      </div>

      {/* Invoice / Tag Modal */}
      {showInvoice && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
           <div className="bg-white p-8 rounded-3xl shadow-2xl border-4 border-gold-500 w-full max-w-lg animate-in zoom-in duration-300 relative">
             <button onClick={() => setShowInvoice(null)} className="absolute top-4 left-4 p-2 bg-gray-100 rounded-full hover:bg-red-100 hover:text-red-600 transition-colors"><X className="w-5 h-5"/></button>
             
             <div className="flex gap-2 mb-6 print:hidden justify-center bg-gray-100 p-1.5 rounded-xl w-fit mx-auto">
                 <button onClick={() => setInvoiceMode('tag')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${invoiceMode === 'tag' ? 'bg-white shadow text-navy-900' : 'text-gray-500'}`}>{t('factoryTag')}</button>
                 <button onClick={() => setInvoiceMode('tax_invoice')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${invoiceMode === 'tax_invoice' ? 'bg-white shadow text-navy-900' : 'text-gray-500'}`}>{t('taxInvoice')}</button>
             </div>

             {invoiceMode === 'tag' ? (
                 <div className="border-4 border-dashed border-gray-300 p-6 rounded-2xl bg-gray-50 print:border-black text-center">
                    <h1 className="text-3xl font-black mb-4 tracking-tighter">{t('appTitle')}</h1>
                    <div className="bg-white p-4 rounded-xl border mb-6 inline-block shadow-sm"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${showInvoice.id}`} className="w-40 h-40" /></div>
                    <div className="font-mono text-4xl font-black mb-4">{showInvoice.id}</div>
                    <div className="text-right font-bold text-sm space-y-2 border-t pt-4">
                        <p className="flex justify-between"><span>{t('name')}:</span> <span>{showInvoice.customerName}</span></p>
                        <p className="flex justify-between"><span>{t('fabric')}:</span> <span>{showInvoice.fabric} - {showInvoice.fabricColor}</span></p>
                    </div>
                 </div>
             ) : (
                 <div className="border p-8 bg-white text-right print:border-none print:p-0">
                     <div className="text-center border-b pb-6 mb-6">
                         <h1 className="text-3xl font-bold text-navy-900 mb-1">{currentShowroom.name}</h1>
                         <p className="text-sm text-gray-500">{currentShowroom.address}</p>
                         <p className="text-xs text-gray-400 mt-1">{t('vatNumber')}: {currentShowroom.vatNumber}</p>
                     </div>
                     <div className="flex justify-between items-center mb-6">
                         <div className="text-sm">
                             <p className="mb-1"><span className="text-gray-500">{t('orderId')}:</span> <b className="font-mono text-lg">{showInvoice.id}</b></p>
                             <p><span className="text-gray-500">{t('date')}:</span> <b>{showInvoice.date}</b></p>
                         </div>
                         <img src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=VAT:${currentShowroom.vatNumber};Total:${showInvoice.price}`} className="w-20 h-20" />
                     </div>
                     <div className="border-t border-b py-3 mb-4 text-sm">
                         <div className="flex justify-between p-2 bg-gray-50 font-bold rounded"><span>{t('item')}</span><span>{t('price')}</span></div>
                         <div className="flex justify-between p-2"><span>{t('tailoringService')}</span><span>{(showInvoice.price / (1 + settings.vatRate)).toFixed(2)}</span></div>
                     </div>
                     <div className="space-y-2 text-sm">
                         <div className="flex justify-between text-gray-500"><span>{t('vat')} ({(settings.vatRate * 100).toFixed(0)}%)</span><span>{(showInvoice.price - (showInvoice.price / (1 + settings.vatRate))).toFixed(2)}</span></div>
                         <div className="flex justify-between font-black text-2xl border-t pt-4 text-navy-900"><span>{t('total')}</span><span>{showInvoice.price.toFixed(2)} <span className="text-sm">{t('sar')}</span></span></div>
                     </div>
                 </div>
             )}
             <div className="mt-6 print:hidden">
                <button onClick={() => handlePrint(showInvoice)} className="w-full bg-navy-900 hover:bg-navy-800 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl transition-all"><Printer className="w-5 h-5"/> {t('print')}</button>
             </div>
           </div>
        </div>
      )}

      {/* Customer Modal Popup */}
      {isCustomerModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-200">
                  <div className="flex justify-between items-center mb-6 border-b pb-4">
                      <h3 className="font-black text-xl text-navy-900">{t('newCustomerTitle')}</h3>
                      <button onClick={() => setIsCustomerModalOpen(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X className="w-5 h-5 text-gray-600"/></button>
                  </div>
                  
                  <div className="space-y-5">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-2">{t('name')}</label>
                          <input 
                              value={newCustName}
                              onChange={e => setNewCustName(e.target.value)}
                              className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-navy-900 p-3 rounded-xl outline-none font-bold"
                              placeholder={t('name')}
                          />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-2">{t('phone')}</label>
                          <input 
                              value={newCustPhone}
                              onChange={e => setNewCustPhone(e.target.value)}
                              className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-navy-900 p-3 rounded-xl outline-none font-bold"
                              placeholder={t('phone')}
                          />
                      </div>

                      <div className="pt-4 flex gap-3">
                          <button 
                              onClick={handleAddCustomer}
                              className="flex-1 bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 shadow-lg"
                          >
                              {t('save')}
                          </button>
                          <button 
                              onClick={() => setIsCustomerModalOpen(false)}
                              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200"
                          >
                              {t('cancel')}
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
