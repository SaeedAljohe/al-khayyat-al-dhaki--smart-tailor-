
import React, { useMemo, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import { Order, FabricItem, Tailor, Showroom } from '../../types';
import { useLanguage } from '../../utils/LanguageContext';
import { BrainCircuit, Loader2, Sparkles } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface AnalyticsTabProps {
  orders: Order[];
  inventory: FabricItem[];
  tailors: Tailor[];
  showrooms: Showroom[];
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ orders, inventory, tailors, showrooms }) => {
  const { t } = useLanguage();
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // --- 1. Revenue Over Time (Aggregated by Month) ---
  const revenueData = useMemo(() => {
    const grouped = orders.reduce((acc, order) => {
      const month = order.date.substring(0, 7); // YYYY-MM
      if (!acc[month]) acc[month] = { name: month, revenue: 0, count: 0 };
      acc[month].revenue += order.price;
      acc[month].count += 1;
      return acc;
    }, {} as Record<string, { name: string, revenue: number, count: number }>);
    
    return Object.values(grouped).sort((a, b) => a.name.localeCompare(b.name));
  }, [orders]);

  // --- 2. Order Status Distribution ---
  const statusData = useMemo(() => {
    const counts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(counts).map(status => ({
      name: t(status),
      value: counts[status]
    }));
  }, [orders, t]);

  // --- 3. Top Fabrics by Usage ---
  const fabricData = useMemo(() => {
    const usage = orders.reduce((acc, order) => {
      if (!acc[order.fabric]) acc[order.fabric] = 0;
      acc[order.fabric] += order.fabricUsed;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(usage)
      .map(fabric => ({ name: fabric, value: usage[fabric] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Top 5
  }, [orders]);

  // --- 4. Showroom Performance (Revenue) ---
  const showroomData = useMemo(() => {
      const perf = orders.reduce((acc, order) => {
          if(!acc[order.showroomId]) acc[order.showroomId] = 0;
          acc[order.showroomId] += order.price;
          return acc;
      }, {} as Record<string, number>);

      return Object.keys(perf).map(sid => ({
          name: showrooms.find(s => s.id === sid)?.name || sid,
          value: perf[sid]
      }));
  }, [orders, showrooms]);

  // --- AI Analysis ---
  const handleAskAI = async () => {
    setIsAnalyzing(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // Construct a data summary for the prompt
        const summary = `
            Total Revenue: ${revenueData.reduce((acc, curr) => acc + curr.revenue, 0)} SAR.
            Monthly Trend: ${JSON.stringify(revenueData)}.
            Top Fabrics: ${JSON.stringify(fabricData)}.
            Order Statuses: ${JSON.stringify(statusData)}.
            Showroom Performance: ${JSON.stringify(showroomData)}.
        `;

        const prompt = `
            Act as a business analyst for a tailoring shop named "Smart Tailor".
            Analyze the following data JSON summary:
            ${summary}

            Provide 3 key insights in HTML format (bullet points) in Arabic.
            Focus on:
            1. Sales trends (growth or decline).
            2. Inventory recommendations based on fabric popularity.
            3. Operational bottlenecks based on order statuses.
            Keep it concise and professional.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        setAiInsight(response.text || "No insights generated.");
    } catch (error) {
        console.error("AI Error", error);
        setAiInsight("Error connecting to AI service.");
    } finally {
        setIsAnalyzing(false);
    }
  };

  const COLORS = ['#D4AF37', '#1e293b', '#64748b', '#94a3b8', '#cbd5e1'];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div>
                <h2 className="text-2xl font-black text-navy-900 flex items-center gap-2">
                    <BrainCircuit className="w-8 h-8 text-gold-600"/> {t('analytics')}
                </h2>
                <p className="text-gray-500 text-sm mt-1">Deep dive into your business performance metrics.</p>
            </div>
            <button 
                onClick={handleAskAI}
                disabled={isAnalyzing}
                className="bg-navy-900 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-navy-800 transition-all flex items-center gap-2 disabled:opacity-70"
            >
                {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin"/> : <Sparkles className="w-5 h-5 text-gold-400"/>}
                {t('askAi')}
            </button>
        </div>

        {/* AI Insight Box */}
        {aiInsight && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 p-6 rounded-2xl animate-in slide-in-from-top-4">
                <h3 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                    <Sparkles className="w-5 h-5"/> {t('aiInsight')}
                </h3>
                <div className="prose prose-sm max-w-none text-indigo-800 leading-relaxed" dangerouslySetInnerHTML={{ __html: aiInsight }} />
            </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 1. Revenue Trend */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-navy-900 mb-6">{t('revenueTrend')}</h3>
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueData}>
                            <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12}/>
                            <YAxis stroke="#94a3b8" fontSize={12}/>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                            <Tooltip contentStyle={{borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}/>
                            <Area type="monotone" dataKey="revenue" stroke="#D4AF37" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3}/>
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 2. Fabric Usage */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-navy-900 mb-6">{t('topFabrics')}</h3>
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={fabricData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false}/>
                            <XAxis type="number" stroke="#94a3b8" fontSize={12}/>
                            <YAxis dataKey="name" type="category" width={100} stroke="#94a3b8" fontSize={12} tick={{fontWeight: 'bold'}}/>
                            <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '10px'}}/>
                            <Bar dataKey="value" fill="#1e293b" radius={[0, 10, 10, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. Order Status Dist */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-navy-900 mb-6">{t('orderStatusDist')}</h3>
                <div className="h-72 w-full flex justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{borderRadius: '10px'}}/>
                            <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 4. Revenue by Showroom */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-navy-900 mb-6">{t('revenueByShowroom')}</h3>
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={showroomData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12}/>
                            <YAxis stroke="#94a3b8" fontSize={12}/>
                            <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '10px'}}/>
                            <Bar dataKey="value" fill="#D4AF37" radius={[10, 10, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    </div>
  );
};
