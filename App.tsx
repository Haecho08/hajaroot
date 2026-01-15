
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import RoutineTracker from './components/RoutineTracker';
import ManualManager from './components/ManualManager';
import RetrospectiveSection from './components/Retrospective';
import Notifications from './components/Notifications';
import Todo from './components/Todo';
import { RoutineItem, BusinessManual, Retrospective, RoutineCategory } from './types';
import { Language, translations } from './translations';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('pm-flow-lang');
    return (saved as Language) || 'ko';
  });
  
  const [routines, setRoutines] = useState<RoutineItem[]>([]);
  const [manuals, setManuals] = useState<BusinessManual[]>([]);
  const [retros, setRetros] = useState<Retrospective[]>([]);
  // Added categories state to manage data across views
  const [categories, setCategories] = useState<RoutineCategory[]>([]);

  const t = translations[language];

  useEffect(() => {
    localStorage.setItem('pm-flow-lang', language);
  }, [language]);

  useEffect(() => {
    const r = localStorage.getItem('pm-routines');
    const m = localStorage.getItem('pm-manuals');
    const re = localStorage.getItem('pm-retros-v2');
    const c = localStorage.getItem('pm-routine-categories');
    
    if (r) setRoutines(JSON.parse(r));
    if (m) setManuals(JSON.parse(m));
    if (re) setRetros(JSON.parse(re));
    
    // Sync categories from storage or set defaults mirroring RoutineTracker
    if (c) {
      setCategories(JSON.parse(c));
    } else {
      // Fix: Add missing headers and rows properties to satisfy RoutineCategory interface
      setCategories([
        { 
          id: '1', 
          name: t.standard, 
          color: '#6366f1',
          headers: language === 'ko' ? ['일자', '업무내용', '비고'] : ['Date', 'Task', 'Note'],
          rows: [['', '', '']]
        },
        { 
          id: '2', 
          name: t.coop, 
          color: '#10b981',
          headers: language === 'ko' ? ['일자', '협력사', '현황'] : ['Date', 'Partner', 'Status'],
          rows: [['', '', '']]
        },
        { 
          id: '3', 
          name: t.others, 
          color: '#f59e0b',
          headers: language === 'ko' ? ['일자', '항목', '진행률'] : ['Date', 'Item', 'Progress'],
          rows: [['', '', '']]
        },
      ]);
    }
  }, [activeTab, language]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard routines={routines} manuals={manuals} retros={retros} categories={categories} lang={language} />;
      case 'todo':
        return <Todo lang={language} />;
      case 'routines':
        return <RoutineTracker lang={language} />;
      case 'manuals':
        return <ManualManager lang={language} />;
      case 'retros':
        return <RetrospectiveSection lang={language} />;
      case 'notifications':
        return <Notifications lang={language} />;
      default:
        return <Dashboard routines={routines} manuals={manuals} retros={retros} categories={categories} lang={language} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      lang={language} 
      setLang={setLanguage}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
