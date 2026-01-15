
import React from 'react';
import { RoutineItem, BusinessManual, Retrospective, RoutineCategory } from '../types';
import { TrendingUp, Book, History, CheckCircle, Zap, ShieldCheck, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Language, translations } from '../translations';

interface DashboardProps {
  routines: RoutineItem[];
  manuals: BusinessManual[];
  retros: Retrospective[];
  categories: RoutineCategory[];
  lang: Language;
}

const Dashboard: React.FC<DashboardProps> = ({ routines, manuals, retros, categories, lang }) => {
  const t = translations[lang];
  
  const completionRate = routines.length > 0 
    ? Math.round((routines.filter(r => r.completed).length / routines.length) * 100) 
    : 0;

  const chartData = categories.map(cat => ({
    name: cat.name,
    value: routines.filter(r => r.categoryId === cat.id).length
  })).filter(d => d.value > 0);

  const renderSloganWithEmojiRoot = (text: string) => {
    const parts = text.split('√');
    if (parts.length > 1) {
      return (
        <span className="inline-flex items-center gap-0.5">
          {parts[0]}
          <span className="inline-block translate-y-[-1px] text-black font-black drop-shadow-[1px_1.5px_0px_rgba(0,0,0,0.3)] scale-125 mx-0.5">
            √
          </span>
          {parts[1]}
        </span>
      );
    }
    return text;
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 rounded-xl">
              <CheckCircle className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.dailyProgress}</p>
              <h3 className="text-2xl font-bold text-slate-800">{completionRate}%</h3>
            </div>
          </div>
          <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all" style={{ width: `${completionRate}%` }} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-100 rounded-xl">
              <Book className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.manuals}</p>
              <h3 className="text-2xl font-bold text-slate-800">{manuals.length}</h3>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-slate-500 font-medium">
            {lang === 'ko' ? `최근 업데이트됨` : `Recently updated`}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-100 rounded-xl">
              <History className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.retros}</p>
              <h3 className="text-2xl font-bold text-slate-800">{retros.length}</h3>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-slate-500 font-medium truncate">
            {retros[0]?.title || t.noRetros}
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-6 rounded-2xl text-white shadow-lg shadow-indigo-100">
          <div className="flex items-center gap-4 mb-4">
            <Zap className="w-6 h-6 text-indigo-200" />
            <h4 className="font-bold text-sm">{t.efficiencyScore}</h4>
          </div>
          <h3 className="text-3xl font-black">Elite</h3>
          <p className="text-[10px] text-indigo-100 uppercase tracking-widest mt-1 opacity-80">
            {lang === 'ko' ? '루틴 달성도 기반' : 'Based on routine completion'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" /> {t.categoryFocus}
            </h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" /> {t.aiSuggestion}
          </h3>
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 flex-1">
            <div className="mb-4">
              <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded font-black uppercase tracking-tighter">AI Tip</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed italic">
              {lang === 'ko' 
                ? "이번 주에 기술적 루틴에 집중하고 있나요? 매일 15분씩 '코드 리뷰 세션'을 일정에 추가해 보세요. 개발팀과의 공감대를 형성하고 의사결정 속도를 높일 수 있습니다."
                : "Focusing on Technical routines this week? Try scheduling a 'Code Reading' block for 15 minutes a day. It builds empathy with your engineers and speeds up decision-making."}
            </p>
          </div>
          <button className="w-full mt-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors">
            {lang === 'ko' ? '오늘의 루틴 시작하기' : "Start Today's Routine"}
          </button>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-center justify-center p-10 bg-indigo-50/30 rounded-3xl border border-dashed border-indigo-100">
        <Sparkles className="w-8 h-8 text-indigo-400 mb-4 animate-pulse" />
        <p className="text-lg font-black text-indigo-900 text-center tracking-tight leading-relaxed">
          "{renderSloganWithEmojiRoot(t.sloganDashboard)}"
        </p>
        <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-[0.3em] mt-3">
          Haja-Route: The Root of Efficiency
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
