
import React, { useState, useEffect } from 'react';
import { BusinessManual } from '../types';
import { generateManualDraft } from '../services/geminiService';
import { Search, Plus, Wand2, Users, Calendar, ArrowRight, X, Loader2 } from 'lucide-react';
import { Language, translations } from '../translations';

const ManualManager: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = translations[lang];
  
  const [manuals, setManuals] = useState<BusinessManual[]>(() => {
    const saved = localStorage.getItem('pm-manuals');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingManual, setEditingManual] = useState<Partial<BusinessManual>>({
    name: '', description: '', roadmap: [''], collaborators: [''], tags: []
  });

  useEffect(() => {
    localStorage.setItem('pm-manuals', JSON.stringify(manuals));
  }, [manuals]);

  const handleAiGenerate = async () => {
    if (!editingManual.name) {
      alert(lang === 'ko' ? "매뉴얼 이름을 먼저 입력해주세요." : "Please enter a name first.");
      return;
    }
    setIsGenerating(true);
    try {
      const draft = await generateManualDraft(editingManual.name, lang);
      setEditingManual({
        ...editingManual,
        description: draft.description,
        roadmap: draft.roadmap,
        collaborators: draft.collaborators,
        tags: draft.tags,
      });
    } catch (error) {
      console.error("AI Generation failed", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const saveManual = () => {
    if (!editingManual.name) return;
    const manual: BusinessManual = {
      id: (editingManual as BusinessManual).id || Date.now().toString(),
      name: editingManual.name!,
      description: editingManual.description || '',
      roadmap: editingManual.roadmap || [],
      date: new Date().toISOString(),
      collaborators: editingManual.collaborators || [],
      tags: editingManual.tags || []
    };

    if ((editingManual as BusinessManual).id) {
      setManuals(manuals.map(m => m.id === manual.id ? manual : m));
    } else {
      setManuals([manual, ...manuals]);
    }
    setShowForm(false);
    setEditingManual({ name: '', description: '', roadmap: [''], collaborators: [''], tags: [] });
  };

  const filteredManuals = manuals.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          />
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors w-full md:w-auto shadow-md"
        >
          <Plus className="w-4 h-4" /> {t.createManual}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredManuals.map(manual => (
          <div key={manual.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-slate-800 line-clamp-1">{manual.name}</h3>
              <div className="flex gap-1">
                {manual.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-semibold uppercase">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
              {manual.description}
            </p>
            <div className="space-y-2 mb-4">
              {manual.roadmap.slice(0, 2).map((step, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                  <div className="w-4 h-4 rounded-full bg-indigo-50 flex items-center justify-center text-[10px] text-indigo-600 font-bold border border-indigo-100">
                    {idx + 1}
                  </div>
                  <span className="line-clamp-1">{step}</span>
                </div>
              ))}
              {manual.roadmap.length > 2 && <span className="text-[10px] text-slate-400">+{manual.roadmap.length - 2} {lang === 'ko' ? '단계 더' : 'more steps'}</span>}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-[11px] text-slate-400">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {new Date(manual.date).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-1 truncate max-w-[100px]">
                <Users className="w-3 h-3" /> {manual.collaborators.length}
              </div>
            </div>
            <button 
              onClick={() => {
                setEditingManual(manual);
                setShowForm(true);
              }}
              className="mt-4 text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              {t.viewFullManual} <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 relative">
            <button 
              onClick={() => {
                setShowForm(false);
                setEditingManual({ name: '', description: '', roadmap: [''], collaborators: [''], tags: [] });
              }}
              className="absolute right-6 top-6 text-slate-400 hover:text-slate-600"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h3 className="text-xl font-bold text-slate-800 mb-6">
              { (editingManual as BusinessManual).id ? t.viewFullManual : t.createManual }
            </h3>

            <div className="space-y-6">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">{t.manualName}</label>
                  <input 
                    type="text" 
                    value={editingManual.name}
                    onChange={e => setEditingManual({...editingManual, name: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder={lang === 'ko' ? "예: 신규 개발자 온보딩 가이드" : "e.g. New Engineering Onboarding"}
                  />
                </div>
                <div className="pt-5">
                  <button 
                    onClick={handleAiGenerate}
                    disabled={isGenerating || !editingManual.name}
                    className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-indigo-600 hover:to-purple-600 transition-all shadow-md disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    {isGenerating ? t.generating : t.aiDraft}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">{t.description}</label>
                <textarea 
                  value={editingManual.description}
                  onChange={e => setEditingManual({...editingManual, description: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none"
                  placeholder={lang === 'ko' ? "매뉴얼의 목적과 개요를 입력하세요..." : "Summarize the purpose..."}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">{t.roadmap}</label>
                <div className="space-y-2">
                  {(editingManual.roadmap || []).map((step, idx) => (
                    <div key={idx} className="flex gap-2">
                      <div className="flex-none w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                        {idx + 1}
                      </div>
                      <input 
                        type="text" 
                        value={step}
                        onChange={e => {
                          const newRoadmap = [...(editingManual.roadmap || [])];
                          newRoadmap[idx] = e.target.value;
                          setEditingManual({...editingManual, roadmap: newRoadmap});
                        }}
                        className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        placeholder={`${t.step} ${idx + 1}`}
                      />
                      <button 
                        onClick={() => {
                          const newRoadmap = (editingManual.roadmap || []).filter((_, i) => i !== idx);
                          setEditingManual({...editingManual, roadmap: newRoadmap});
                        }}
                        className="text-slate-300 hover:text-rose-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => setEditingManual({...editingManual, roadmap: [...(editingManual.roadmap || []), '']})}
                    className="text-xs text-indigo-600 font-bold hover:underline px-2"
                  >
                    + {lang === 'ko' ? '단계 추가' : 'Add Step'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">{t.collaborators}</label>
                  <input 
                    type="text"
                    placeholder={lang === 'ko' ? "기획팀, 개발팀..." : "Team, Roles..."}
                    value={editingManual.collaborators?.join(', ')}
                    onChange={e => setEditingManual({...editingManual, collaborators: e.target.value.split(',').map(s => s.trim())})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">{t.tags}</label>
                  <input 
                    type="text"
                    placeholder={lang === 'ko' ? "태그1, 태그2..." : "Tag1, Tag2..."}
                    value={editingManual.tags?.join(', ')}
                    onChange={e => setEditingManual({...editingManual, tags: e.target.value.split(',').map(s => s.trim())})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-8 mt-8 border-t border-slate-100">
              <button 
                onClick={() => setShowForm(false)}
                className="flex-1 px-6 py-3 text-slate-600 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                {t.cancel}
              </button>
              <button 
                onClick={saveManual}
                className="flex-1 px-6 py-3 text-white font-bold bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-lg"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManualManager;
