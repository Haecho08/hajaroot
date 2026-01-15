
import React, { useState, useEffect } from 'react';
import { RoutineCategory } from '../types';
import { Plus, Trash2, Settings2, Edit2, Check, X, Table as TableIcon, Columns, Rows } from 'lucide-react';
import { Language, translations } from '../translations';

const DEFAULT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

const RoutineTracker: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = translations[lang];
  
  const [categories, setCategories] = useState<RoutineCategory[]>(() => {
    const saved = localStorage.getItem('pm-routine-categories-table');
    return saved ? JSON.parse(saved) : [
      { 
        id: '1', 
        name: t.standard, 
        color: DEFAULT_COLORS[0],
        headers: [lang === 'ko' ? '일자' : 'Date', lang === 'ko' ? '업무내용' : 'Task', lang === 'ko' ? '비고' : 'Note'],
        rows: [['', '', '']]
      },
      { 
        id: '2', 
        name: t.coop, 
        color: DEFAULT_COLORS[1],
        headers: [lang === 'ko' ? '일자' : 'Date', lang === 'ko' ? '협력사' : 'Partner', lang === 'ko' ? '현황' : 'Status'],
        rows: [['', '', '']]
      },
      { 
        id: '3', 
        name: t.others, 
        color: DEFAULT_COLORS[2],
        headers: [lang === 'ko' ? '일자' : 'Date', lang === 'ko' ? '항목' : 'Item', lang === 'ko' ? '진행률' : 'Progress'],
        rows: [['', '', '']]
      },
    ];
  });

  const [activeCatId, setActiveCatId] = useState<string>(categories[0].id);
  const [showManageCats, setShowManageCats] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    localStorage.setItem('pm-routine-categories-table', JSON.stringify(categories));
  }, [categories]);

  const activeCategory = categories.find(c => c.id === activeCatId) || categories[0];

  const updateCell = (catId: string, rowIndex: number, colIndex: number, value: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === catId) {
        const newRows = [...c.rows];
        newRows[rowIndex][colIndex] = value;
        return { ...c, rows: newRows };
      }
      return c;
    }));
  };

  const updateHeader = (catId: string, colIndex: number, value: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === catId) {
        const newHeaders = [...c.headers];
        newHeaders[colIndex] = value;
        return { ...c, headers: newHeaders };
      }
      return c;
    }));
  };

  const addRow = (catId: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === catId) {
        const newRow = new Array(c.headers.length).fill('');
        return { ...c, rows: [...c.rows, newRow] };
      }
      return c;
    }));
  };

  const addColumn = (catId: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === catId) {
        return { 
          ...c, 
          headers: [...c.headers, lang === 'ko' ? '새 열' : 'New Col'],
          rows: c.rows.map(row => [...row, ''])
        };
      }
      return c;
    }));
  };

  const deleteRow = (catId: string, rowIndex: number) => {
    setCategories(prev => prev.map(c => {
      if (c.id === catId && c.rows.length > 1) {
        return { ...c, rows: c.rows.filter((_, i) => i !== rowIndex) };
      }
      return c;
    }));
  };

  const deleteColumn = (catId: string, colIndex: number) => {
    setCategories(prev => prev.map(c => {
      if (c.id === catId && c.headers.length > 1) {
        return { 
          ...c, 
          headers: c.headers.filter((_, i) => i !== colIndex),
          rows: c.rows.map(row => row.filter((_, i) => i !== colIndex))
        };
      }
      return c;
    }));
  };

  const addCategory = () => {
    const newCat: RoutineCategory = {
      id: Date.now().toString(),
      name: `${lang === 'ko' ? '업무' : 'Work'} ${categories.length + 1}`,
      color: DEFAULT_COLORS[categories.length % DEFAULT_COLORS.length],
      headers: [lang === 'ko' ? '구분' : 'Type', lang === 'ko' ? '내용' : 'Content'],
      rows: [['', '']]
    };
    setCategories([...categories, newCat]);
    setActiveCatId(newCat.id);
  };

  const deleteCategory = (id: string) => {
    if (categories.length <= 1) return;
    const newCats = categories.filter(c => c.id !== id);
    setCategories(newCats);
    if (activeCatId === id) setActiveCatId(newCats[0].id);
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex bg-slate-200 p-1 rounded-lg w-full md:w-auto overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCatId(cat.id)}
              className={`flex-1 min-w-[100px] px-6 py-2 text-xs font-bold rounded-md transition-all whitespace-nowrap text-center ${
                activeCatId === cat.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
          <button 
            onClick={addCategory}
            className="px-4 py-2 text-slate-400 hover:text-indigo-600"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => setShowManageCats(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-200"
          >
            <Settings2 className="w-4 h-4" /> {t.manageCategories}
          </button>
          <button 
            onClick={() => addRow(activeCatId)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-md"
          >
            <Plus className="w-4 h-4" /> {t.recordRetro}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-wider">
            <TableIcon className="w-4 h-4" /> {activeCategory.name} {lang === 'ko' ? '시트' : 'Sheet'}
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => addRow(activeCatId)}
              className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
            >
              <Rows className="w-3.5 h-3.5" /> {t.addRow}
            </button>
            <button 
              onClick={() => addColumn(activeCatId)}
              className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
            >
              <Columns className="w-3.5 h-3.5" /> {t.addCol}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                {activeCategory.headers.map((header, idx) => (
                  <th key={idx} className="border-b border-r border-slate-200 group relative">
                    <input 
                      type="text"
                      value={header}
                      onChange={(e) => updateHeader(activeCatId, idx, e.target.value)}
                      className="w-full bg-transparent px-4 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider outline-none focus:bg-white"
                    />
                    <button 
                      onClick={() => deleteColumn(activeCatId, idx)}
                      className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 p-1 bg-rose-500 text-white rounded-full transition-opacity z-10"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeCategory.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="group hover:bg-indigo-50/30 transition-colors">
                  {row.map((cell, colIndex) => (
                    <td key={colIndex} className="border-b border-r border-slate-100 p-0 relative">
                      <textarea 
                        value={cell}
                        onChange={(e) => updateCell(activeCatId, rowIndex, colIndex, e.target.value)}
                        className="w-full h-full min-h-[40px] bg-transparent px-4 py-3 text-sm text-slate-600 outline-none focus:bg-white resize-none"
                        rows={1}
                      />
                      {colIndex === row.length - 1 && (
                        <button 
                          onClick={() => deleteRow(activeCatId, rowIndex)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-600 transition-opacity p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showManageCats && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">{t.manageCategories}</h3>
              <button onClick={() => setShowManageCats(false)}><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl group border border-slate-100">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  {editingCatId === cat.id ? (
                    <div className="flex flex-1 gap-2">
                      <input 
                        autoFocus
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="flex-1 px-2 py-1 text-sm border rounded outline-none focus:ring-1 focus:ring-indigo-500"
                        onKeyDown={(e) => e.key === 'Enter' && updateCategoryName(cat.id, newCatName)}
                      />
                      <button onClick={() => updateCategoryName(cat.id, newCatName)} className="p-1 text-emerald-600"><Check className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <span className="flex-1 text-sm font-medium text-slate-700">{cat.name}</span>
                  )}
                  <div className="flex gap-1">
                    <button 
                      onClick={() => { setEditingCatId(cat.id); setNewCatName(cat.name); }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => deleteCategory(cat.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={addCategory}
              className="w-full mt-4 py-2 border-2 border-dashed border-slate-200 text-slate-400 rounded-xl text-xs font-bold hover:border-indigo-300 hover:text-indigo-500 transition-all"
            >
              + {t.addCategory}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  function updateCategoryName(id: string, name: string) {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c));
    setEditingCatId(null);
  }
};

export default RoutineTracker;
