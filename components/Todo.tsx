
import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Circle, Trash2, ListTodo, CheckSquare } from 'lucide-react';
import { TodoItem } from '../types';
import { Language, translations } from '../translations';

const Todo: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = translations[lang];
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    const saved = localStorage.getItem('pm-todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    localStorage.setItem('pm-todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      task: inputValue,
      completed: false,
      createdAt: new Date().toISOString()
    };
    setTodos([newTodo, ...todos]);
    setInputValue('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const removeTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-indigo-600 rounded-2xl p-8 text-white shadow-xl shadow-indigo-100 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold mb-1">{t.todo}</h2>
          <p className="text-indigo-100 opacity-80 text-sm">
            {completedCount} / {todos.length} {lang === 'ko' ? '작업 완료' : 'Tasks Completed'}
          </p>
        </div>
        <div className="bg-white/20 p-3 rounded-full backdrop-blur-md">
          <CheckSquare className="w-8 h-8" />
        </div>
      </div>

      <form onSubmit={addTodo} className="relative">
        <input 
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t.addTodo}
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
        />
        <Plus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {todos.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {todos.map(todo => (
              <div key={todo.id} className="flex items-center justify-between p-4 group hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4 flex-1">
                  <button onClick={() => toggleTodo(todo.id)}>
                    {todo.completed ? (
                      <CheckCircle className="w-6 h-6 text-emerald-500 fill-emerald-50" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 hover:text-indigo-400" />
                    )}
                  </button>
                  <span className={`font-medium text-sm transition-all ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                    {todo.task}
                  </span>
                </div>
                <button 
                  onClick={() => removeTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-rose-400 hover:bg-rose-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
            <ListTodo className="w-12 h-12 opacity-20" />
            <p className="text-sm font-medium">{t.noTodos}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Todo;
