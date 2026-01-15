
import React, { useState } from 'react';
import { Bell, Hash, MessageSquare, Mail, Zap, ExternalLink, Shield } from 'lucide-react';
import { Language, translations } from '../translations';

const Notifications: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'rules' | 'logs'>('rules');

  const platforms = [
    { id: 'slack', label: 'Slack', icon: Hash, color: 'text-rose-500', bg: 'bg-rose-50' },
    { id: 'discord', label: 'Discord', icon: MessageSquare, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { id: 'email', label: 'Email', icon: Mail, color: 'text-sky-500', bg: 'bg-sky-50' },
  ];

  return (
    <div className="max-w-4xl space-y-8">
      <div className="bg-indigo-900 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">{t.notifications}</h2>
          <p className="text-indigo-100 text-sm max-w-md opacity-80">
            {t.webhookDesc}
          </p>
          <div className="flex gap-4 mt-6">
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg border border-white/20 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3 h-3 text-emerald-400" /> Free Flow
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg border border-white/20 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3 h-3 text-yellow-400" /> Webhook
            </div>
          </div>
        </div>
        <div className="absolute right-[-20px] top-[-20px] w-48 h-48 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setActiveTab('rules')}
            className={`px-8 py-4 text-sm font-bold transition-all ${activeTab === 'rules' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
          >
            {t.automations}
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={`px-8 py-4 text-sm font-bold transition-all ${activeTab === 'logs' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
          >
            {t.deliveryLogs}
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'rules' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {platforms.map(p => (
                  <button key={p.id} className="p-4 border border-slate-100 rounded-xl hover:border-indigo-200 hover:bg-slate-50 transition-all text-left group">
                    <p.icon className={`w-6 h-6 ${p.color} mb-3`} />
                    <h4 className="font-bold text-slate-800 text-sm">Integrate {p.label}</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Free Webhook</p>
                  </button>
                ))}
              </div>

              <div className="space-y-4 pt-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.activeFlows}</h4>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-rose-100 flex items-center justify-center">
                      <Hash className="w-5 h-5 text-rose-500" />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-800 text-sm">{lang === 'ko' ? '매뉴얼 업데이트 알림' : 'Manual Update Alert'}</h5>
                      <p className="text-[10px] text-slate-500">Trigger: {lang === 'ko' ? '매뉴얼 생성' : 'Manual Creation'} → #product-alerts</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-100 rounded text-[10px] font-black text-emerald-700 uppercase">
                      Live
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors border-b border-slate-50 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">{lang === 'ko' ? '웹훅 전송 성공' : 'Webhook successfully sent'}</p>
                    <p className="text-[10px] text-slate-400">2 hours ago</p>
                  </div>
                  <div className="text-[10px] font-bold text-slate-300">200 OK</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-6">
        <h4 className="text-sm font-bold text-amber-800 flex items-center gap-2 mb-2">
           {t.proTip}: Free Forever
        </h4>
        <p className="text-xs text-amber-700 leading-relaxed">
          {lang === 'ko' 
            ? "Zapier나 Make 같은 유료 툴은 필요 없습니다. 대부분의 협업 툴은 무료로 'Incoming Webhooks' 기능을 제공합니다. Slack/Discord에서 제공하는 URL을 복사하여 연동하면 매뉴얼 업데이트나 루틴 알림을 무료로 자동화할 수 있습니다."
            : "You don't need Zapier or Make. Most collaboration tools provide a 'Incoming Webhooks' feature for free. Simply copy the URL provided by Slack/Discord and paste it into our connector to automate your workflow notifications."}
        </p>
      </div>
    </div>
  );
};

export default Notifications;
