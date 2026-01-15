
import React from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  BookOpen, 
  History, 
  Bell, 
  Settings,
  ChevronRight,
  Languages,
  Activity
} from 'lucide-react';
import { Language, translations } from '../translations';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
}

const HajaRootLogo = () => (
  <div className="flex items-center gap-3 group cursor-pointer">
    <div className="relative">
      <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* 루트 기호: 하단 공간을 활용하여 H와의 조화로운 배치 유도 */}
        <path 
          d="M4 32 L12 30 L22 48 L48 12" 
          stroke="#4F46E5" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className="transition-all duration-500 group-hover:stroke-indigo-400"
        />
        {/* H 텍스트: 기존 y=18에서 y=28로 1cm 가량 하향 이동. x=25 중앙 정렬로 좌우 여백 균등 유지 */}
        <text 
          x="25" 
          y="28" 
          fill="#4F46E5" 
          fontSize="18" 
          fontWeight="900" 
          fontFamily="Inter, sans-serif"
          textAnchor="middle"
          className="transition-all duration-500 group-hover:fill-indigo-600"
        >H</text>
      </svg>
    </div>
    <div className="flex flex-col">
      <span className="text-xl font-black text-slate-800 leading-none tracking-tighter">하자루트</span>
      <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em] mt-1">Haja-Route</span>
    </div>
  </div>
);

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, lang, setLang }) => {
  const t = translations[lang];

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'todo', label: t.todo, icon: CheckSquare },
    { id: 'routines', label: t.routines, icon: Activity },
    { id: 'retros', label: t.retros, icon: History },
    { id: 'manuals', label: t.manuals, icon: BookOpen },
    { id: 'notifications', label: t.notifications, icon: Bell },
  ];

  const getSlogan = () => {
    switch (activeTab) {
      case 'dashboard': 
      case 'manuals': 
      case 'notifications':
        return t.sloganDashboard;
      case 'routines': 
        return t.sloganRoutines;
      case 'retros': 
        return t.sloganRetros;
      case 'todo':
        return t.sloganTodo;
      default: 
        return t.sloganDefault;
    }
  };

  const renderSloganWithEmojiRoot = (text: string) => {
    const parts = text.split('√');
    if (parts.length > 1) {
      return (
        <span className="flex items-center gap-0.5">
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
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 mb-2">
          <HajaRootLogo />
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-slate-400'}`} />
                {item.label}
              </div>
              {activeTab === item.id && <ChevronRight className="w-4 h-4" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-1">
          <button 
            onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')}
            className="flex items-center gap-3 w-full px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Languages className="w-4 h-4 text-slate-400" />
            {t.language}: {lang === 'ko' ? 'EN' : 'KO'}
          </button>
          <button className="flex items-center gap-3 w-full px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
            <Settings className="w-4 h-4 text-slate-400" />
            {t.settings}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-10 sticky top-0 z-10">
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              {menuItems.find(m => m.id === activeTab)?.label}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              <span className="text-[10px] text-indigo-500 font-black uppercase tracking-widest">
                {renderSloganWithEmojiRoot(getSlogan())}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.freeVersion}</span>
              <span className="text-xs font-bold text-slate-600">Free Tier Account</span>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-indigo-100 border-2 border-white">
              PM
            </div>
          </div>
        </header>
        <div className="p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
