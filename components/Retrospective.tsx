
import React, { useState, useEffect } from 'react';
import { RetroCategory, RetroEntry } from '../types';
import { summarizeRetrospectives } from '../services/geminiService';
import { Smile, Meh, Frown, Star, Loader2, Quote, X, BarChart3, AlertCircle, Plus, Table as TableIcon, Trash2 } from 'lucide-react';
import { Language, translations } from '../translations';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const RetrospectiveSection: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = translations[lang];
  
  const [categories, setCategories] = useState<RetroCategory[]>(() => {
    const saved = localStorage.getItem('pm-retro-categories-v3');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'daily', name: t.daily, entries: [] },
      { id: 'weekly', name: t.weekly, entries: [] },
      { id: 'monthly', name: t.monthly, entries: [] },
    ];
  });

  const [activeCatId, setActiveCatId] = useState<string>(categories[0].id);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const [newEntry, setNewEntry] = useState<Partial<RetroEntry>>({
    date: new Date().toISOString().split('T')[0],
    mood: 'good',
    liked: '',
    lacked: '',
    learned: '',
    longed: ''
  });

  useEffect(() => {
    localStorage.setItem('pm-retro-categories-v3', JSON.stringify(categories));
  }, [categories]);

  const activeCategory = categories.find(c => c.id === activeCatId) || categories[0];

  const getFirstColumnHeader = () => {
    if (activeCatId === 'daily') return t.colDay;
    if (activeCatId === 'weekly') return t.colWeek;
    if (activeCatId === 'monthly') return t.colMonth;
    return lang === 'ko' ? '일자' : 'Date';
  };

  const handleAddEntry = () => {
    const entry: RetroEntry = {
      id: Date.now().toString(),
      date: newEntry.date!,
      mood: newEntry.mood as any,
      liked: newEntry.liked || '',
      lacked: newEntry.lacked || '',
      learned: newEntry.learned || '',
      longed: newEntry.longed || '',
    };

    setCategories(prev => prev.map(cat => 
      cat.id === activeCatId 
        ? { ...cat, entries: [entry, ...cat.entries] }
        : cat
    ));
    
    setShowAddModal(false);
    setNewEntry({
      date: new Date().toISOString().split('T')[0],
      mood: 'good',
      liked: '',
      lacked: '',
      learned: '',
      longed: ''
    });
  };

  const deleteEntry = (entryId: string) => {
    if(!confirm(lang === 'ko' ? "이 기록을 삭제하시겠습니까?" : "Delete this entry?")) return;
    setCategories(prev => prev.map(cat => 
      cat.id === activeCatId 
        ? { ...cat, entries: cat.entries.filter(e => e.id !== entryId) }
        : cat
    ));
  };

  const addCategory = () => {
    const name = prompt(lang === 'ko' ? "새로운 회고 카테고리 이름을 입력하세요" : "New Retro Category Name");
    if (name) {
      const newCat: RetroCategory = {
        id: Date.now().toString(),
        name,
        entries: []
      };
      setCategories([...categories, newCat]);
      setActiveCatId(newCat.id);
    }
  };

  const proceedWithSummary = async () => {
    setShowConsent(false);
    if (activeCategory.entries.length === 0) return;
    setIsSummarizing(true);
    
    const content = activeCategory.entries.map(e => 
      `Date: ${e.date}, Liked: ${e.liked}, Lacked: ${e.lacked}, Learned: ${e.learned}, Longed for: ${e.longed}`
    ).join('\n');
    
    try {
      const aiSummary = await summarizeRetrospectives(content, activeCategory.name, lang);
      setSummary(aiSummary);
    } catch (err) {
      console.error(err);
      alert(lang === 'ko' ? "요약 생성 중 오류가 발생했습니다." : "Failed to generate summary.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const MoodIcon = ({ mood, className }: { mood: string, className?: string }) => {
    switch (mood) {
      case 'great': return <Star className={`text-yellow-400 ${className}`} />;
      case 'good': return <Smile className={`text-emerald-500 ${className}`} />;
      case 'neutral': return <Meh className={`text-slate-400 ${className}`} />;
      case 'bad': return <Frown className={`text-rose-400 ${className}`} />;
      default: return null;
    }
  };

  const moodData = [
    { name: 'Bad', value: activeCategory.entries.filter(r => r.mood === 'bad').length, color: '#f43f5e' },
    { name: 'Neutral', value: activeCategory.entries.filter(r => r.mood === 'neutral').length, color: '#94a3b8' },
    { name: 'Good', value: activeCategory.entries.filter(r => r.mood === 'good').length, color: '#10b981' },
    { name: 'Great', value: activeCategory.entries.filter(r => r.mood === 'great').length, color: '#fbbf24' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex bg-slate-200 p-1 rounded-xl w-full md:w-auto overflow-x-auto no-scrollbar shadow-inner">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setActiveCatId(cat.id); setSummary(null); }}
              className={`flex-1 min-w-[110px] px-6 py-2.5 text-xs font-black rounded-lg transition-all text-center flex items-center justify-center ${
                activeCatId === cat.id ? 'bg-white text-indigo-600 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
          <button 
            onClick={addCategory}
            className="px-4 py-2 text-slate-400 hover:text-indigo-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={() => setShowConsent(true)}
            disabled={isSummarizing || activeCategory.entries.length === 0}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white text-indigo-600 px-6 py-3 rounded-xl text-sm font-black border border-slate-200 hover:bg-indigo-50 transition-all disabled:opacity-50 shadow-sm"
          >
            {isSummarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
            {t.summary}
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-black hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
          >
            <Plus className="w-4 h-4" /> {t.recordRetro}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4 overflow-hidden">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 bg-slate-50/80 border-b border-slate-200 flex items-center gap-2 text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">
              <TableIcon className="w-4 h-4" /> {activeCategory.name} {lang === 'ko' ? '기록 데이터' : 'Record'}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[700px] table-fixed">
                <thead>
                  <tr className="bg-slate-50/30">
                    <th className="w-[120px] border-b border-r border-slate-200 px-4 py-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-widest">{getFirstColumnHeader()}</th>
                    <th className="border-b border-r border-slate-200 px-4 py-4 text-center text-[11px] font-black text-indigo-500 uppercase tracking-widest">Liked</th>
                    <th className="border-b border-r border-slate-200 px-4 py-4 text-center text-[11px] font-black text-rose-500 uppercase tracking-widest">Lacked</th>
                    <th className="border-b border-r border-slate-200 px-4 py-4 text-center text-[11px] font-black text-emerald-600 uppercase tracking-widest">Learned</th>
                    <th className="border-b border-slate-200 px-4 py-4 text-center text-[11px] font-black text-orange-500 uppercase tracking-widest">Longed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeCategory.entries.length > 0 ? activeCategory.entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-indigo-50/10 transition-colors group">
                      <td className="px-4 py-5 text-[11px] text-slate-500 font-black text-center border-r border-slate-100 bg-slate-50/20 whitespace-nowrap">
                        <div className="flex flex-col items-center gap-1">
                          <MoodIcon mood={entry.mood} className="w-4 h-4" />
                          {entry.date}
                        </div>
                      </td>
                      <td className="px-5 py-5 text-sm text-slate-600 text-center leading-relaxed border-r border-slate-50">{entry.liked}</td>
                      <td className="px-5 py-5 text-sm text-slate-600 text-center leading-relaxed border-r border-slate-50">{entry.lacked}</td>
                      <td className="px-5 py-5 text-sm text-slate-600 text-center leading-relaxed border-r border-slate-50">{entry.learned}</td>
                      <td className="px-5 py-5 text-sm text-slate-600 text-center leading-relaxed relative">
                        {entry.longed}
                        <button 
                          onClick={() => deleteEntry(entry.id)} 
                          className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 p-1.5 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-20 text-center text-slate-400 text-sm font-bold bg-slate-50/10">
                        {lang === 'ko' ? '기록된 회고 데이터가 없습니다.' : 'No data recorded yet.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm flex flex-col h-fit sticky top-28 min-h-[550px]">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-indigo-50 rounded-2xl"><Quote className="w-6 h-6 text-indigo-600" /></div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">{summary ? t.aiSummary : t.aiInsights}</h3>
          </div>
          
          <div className="bg-indigo-50/50 rounded-2xl p-5 mb-6 flex gap-3 border border-indigo-100">
            <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0" />
            <p className="text-[11px] text-indigo-800 font-medium leading-relaxed">{t.aiNotice}</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-6">
            {isSummarizing ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                <p className="text-xs text-slate-500 font-black uppercase tracking-widest">{lang === 'ko' ? '복잡함을 단순함으로 (√)' : 'Simplifying complexity...'}</p>
              </div>
            ) : summary ? (
              <>
                {moodData.length > 0 && (
                  <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 h-[200px] mb-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Work Condition Index</p>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={moodData}>
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{fontSize: '10px', borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {moodData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-slate-600 leading-relaxed bg-indigo-50/30 p-6 rounded-2xl border border-indigo-50 text-[14px] font-medium">
                    {summary}
                  </div>
                  <button onClick={() => setSummary(null)} className="mt-6 text-xs font-black text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest">
                    {lang === 'ko' ? '분석 초기화' : 'Reset Analysis'}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                  <BarChart3 className="w-8 h-8 text-slate-200" />
                </div>
                <p className="text-slate-500 text-[11px] font-black max-w-[200px] leading-relaxed uppercase tracking-[0.15em]">{lang === 'ko' ? '회고 데이터를 통해 업무의 본질(√)을 찾으세요.' : 'Find the root of your work via retro.'}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showConsent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 border-t-8 border-indigo-600">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-indigo-50 rounded-2xl"><AlertCircle className="w-8 h-8 text-indigo-600" /></div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">{t.aiConsentTitle}</h3>
            </div>
            <p className="text-sm text-slate-600 mb-8 leading-relaxed font-medium">{t.aiConsentDesc}</p>
            <div className="flex gap-4">
              <button onClick={() => setShowConsent(false)} className="flex-1 px-6 py-4 text-slate-500 font-black bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all">{t.cancel}</button>
              <button onClick={proceedWithSummary} className="flex-1 px-6 py-4 text-white font-black bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-xl shadow-indigo-100 transition-all">{t.aiConsentBtn}</button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-10 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute right-8 top-8 text-slate-300 hover:text-slate-600 transition-colors"><X className="w-8 h-8" /></button>
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter">{activeCategory.name} {t.recordRetro}</h3>
            
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-[0.2em]">{lang === 'ko' ? '일자' : 'Date'}</label>
                  <input 
                    type="date" 
                    value={newEntry.date} 
                    onChange={e => setNewEntry({...newEntry, date: e.target.value})} 
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-50 outline-none font-bold text-slate-700 transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-[0.2em]">{lang === 'ko' ? '오늘의 기분' : 'Mood'}</label>
                  <div className="flex justify-between p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                    {['bad', 'neutral', 'good', 'great'].map(m => (
                      <button 
                        key={m}
                        onClick={() => setNewEntry({...newEntry, mood: m as any})}
                        className={`flex-1 flex justify-center py-2 rounded-xl transition-all ${newEntry.mood === m ? 'bg-white shadow-md scale-110' : 'opacity-30 grayscale hover:opacity-100'}`}
                      >
                        <MoodIcon mood={m} className="w-6 h-6" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-indigo-500 mb-1 uppercase tracking-[0.2em]">Liked (좋았던 것)</label>
                  <textarea value={newEntry.liked} onChange={e => setNewEntry({...newEntry, liked: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-24 text-sm outline-none focus:ring-4 focus:ring-indigo-50 transition-all resize-none font-medium" />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-rose-500 mb-1 uppercase tracking-[0.2em]">Lacked (아쉬운 것)</label>
                  <textarea value={newEntry.lacked} onChange={e => setNewEntry({...newEntry, lacked: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-24 text-sm outline-none focus:ring-4 focus:ring-rose-50 transition-all resize-none font-medium" />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-emerald-600 mb-1 uppercase tracking-[0.2em]">Learned (배운 것)</label>
                  <textarea value={newEntry.learned} onChange={e => setNewEntry({...newEntry, learned: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-24 text-sm outline-none focus:ring-4 focus:ring-emerald-50 transition-all resize-none font-medium" />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-orange-500 mb-1 uppercase tracking-[0.2em]">Longed for (바라는 것)</label>
                  <textarea value={newEntry.longed} onChange={e => setNewEntry({...newEntry, longed: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-24 text-sm outline-none focus:ring-4 focus:ring-orange-50 transition-all resize-none font-medium" />
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-12">
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-8 py-4 text-slate-500 font-black bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all">{t.cancel}</button>
              <button onClick={handleAddEntry} className="flex-1 px-8 py-4 text-white font-black bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-xl shadow-indigo-100 transition-all">{t.save}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RetrospectiveSection;
