
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Role, Occurrence, OccurrenceStatus, Priority } from './types';
import { CATEGORIES, STATUS_LABELS, PRIORITY_LABELS } from './constants';
import MapView from './components/MapView';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import { analyzeUrbanProblem } from './services/geminiService';

const MOCK_CITIZEN_ID = 'user_123';
const SLA_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2 horas em milissegundos

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<Role>(Role.CITIZEN);
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [view, setView] = useState<'MAP' | 'LIST' | 'REPORT' | 'DASHBOARD' | 'DETAIL'>('MAP');
  const [selectedOccurrence, setSelectedOccurrence] = useState<Occurrence | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  const [notifiedIds, setNotifiedIds] = useState<Set<string>>(new Set());
  const [activeToast, setActiveToast] = useState<{title: string, msg: string} | null>(null);

  const [reportTitle, setReportTitle] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportCat, setReportCat] = useState('');
  const [reportImg, setReportImg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Tenta recuperar sessão anterior
    const savedSession = localStorage.getItem('zud_session');
    if (savedSession) {
      setRole(savedSession as Role);
      setIsAuthenticated(true);
    }

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(console.error);
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
        () => setUserLocation([-23.5505, -46.6333])
      );
    }

    const savedOcc = localStorage.getItem('zud_occurrences');
    if (savedOcc) {
      setOccurrences(JSON.parse(savedOcc));
    } else {
      const mock: Occurrence[] = [
        {
          id: '1',
          protocol: '2024.0001',
          title: 'Buraco Grande',
          description: 'Buraco perigoso na esquina.',
          category: 'Buraco na Via',
          status: OccurrenceStatus.OPEN,
          priority: Priority.HIGH,
          location: { lat: -23.551, lng: -46.634, address: 'Rua Direita, 100' },
          citizenId: MOCK_CITIZEN_ID,
          createdAt: Date.now() - 3600000,
          updatedAt: Date.now() - 3600000,
          slaDeadline: Date.now() + 1.5 * 3600000,
          comments: []
        }
      ];
      setOccurrences(mock);
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogin = (selectedRole: Role) => {
    setRole(selectedRole);
    setIsAuthenticated(true);
    localStorage.setItem('zud_session', selectedRole);
    setView('MAP');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('zud_session');
  };

  useEffect(() => {
    if (!isAuthenticated || (role !== Role.FIELD_TEAM && role !== Role.MANAGER)) return;

    const checkSLA = () => {
      const now = Date.now();
      occurrences.forEach(occ => {
        const isPending = occ.status === OccurrenceStatus.OPEN || occ.status === OccurrenceStatus.IN_PROGRESS;
        const timeUntilDeadline = occ.slaDeadline - now;
        
        if (isPending && timeUntilDeadline > 0 && timeUntilDeadline <= SLA_THRESHOLD_MS && !notifiedIds.has(occ.id)) {
          triggerNotification(occ);
        }
      });
    };

    const interval = setInterval(checkSLA, 30000); 
    checkSLA();
    return () => clearInterval(interval);
  }, [occurrences, role, notifiedIds, isAuthenticated]);

  const triggerNotification = (occ: Occurrence) => {
    const title = "⚠️ Alerta de SLA Próximo";
    const body = `Protocolo #${occ.protocol} vence em breve!`;

    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification(title, { body }); } catch (e) {}
    }

    setActiveToast({ title, msg: body });
    setTimeout(() => setActiveToast(null), 5000);
    setNotifiedIds(prev => new Set(prev).add(occ.id));
  };

  useEffect(() => {
    localStorage.setItem('zud_occurrences', JSON.stringify(occurrences));
  }, [occurrences]);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportImg || !reportCat) return alert('Foto e Categoria são obrigatórias');

    setIsSubmitting(true);
    let finalPriority = Priority.MEDIUM;
    
    try {
      if (process.env.API_KEY) {
        const analysis = await analyzeUrbanProblem(reportImg, reportDesc);
        if (analysis) finalPriority = analysis.priority as Priority;
      }
    } catch (e) { console.error(e); }

    const newOcc: Occurrence = {
      id: Math.random().toString(36).substr(2, 9),
      protocol: `${new Date().getFullYear()}.${Math.floor(Math.random() * 9000) + 1000}`,
      title: reportTitle || reportCat,
      description: reportDesc,
      category: reportCat,
      status: OccurrenceStatus.OPEN,
      priority: finalPriority,
      location: {
        lat: userLocation ? userLocation[0] : -23.55,
        lng: userLocation ? userLocation[1] : -46.63,
        address: 'Localização Detectada'
      },
      imageBefore: reportImg,
      citizenId: MOCK_CITIZEN_ID,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      slaDeadline: Date.now() + (CATEGORIES.find(c => c.name === reportCat)?.slaHours || 48) * 3600000,
      comments: []
    };

    setOccurrences([newOcc, ...occurrences]);
    setIsSubmitting(false);
    setReportTitle('');
    setReportDesc('');
    setReportImg(null);
    setView('MAP');
  };

  const updateStatus = (id: string, newStatus: OccurrenceStatus) => {
    setOccurrences(prev => prev.map(o => o.id === id ? { ...o, status: newStatus, updatedAt: Date.now() } : o));
    setSelectedOccurrence(prev => prev && prev.id === id ? { ...prev, status: newStatus, updatedAt: Date.now() } : prev);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const filteredOccurrences = role === Role.CITIZEN ? occurrences.filter(o => o.citizenId === MOCK_CITIZEN_ID) : occurrences;

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-50 relative animate-in fade-in duration-500">
      
      {activeToast && (
        <div className="absolute top-20 left-4 right-4 z-[9999] animate-bounce">
          <div className="bg-orange-600 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 border-2 border-orange-400">
            <span className="text-2xl">🚨</span>
            <div className="flex-1">
              <p className="font-bold text-sm uppercase tracking-tight">{activeToast.title}</p>
              <p className="text-xs opacity-90">{activeToast.msg}</p>
            </div>
            <button onClick={() => setActiveToast(null)} className="text-xl opacity-50 hover:opacity-100">×</button>
          </div>
        </div>
      )}

      <header className="bg-white px-4 py-3 border-b border-slate-200 flex justify-between items-center shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-blue-700 flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 rounded-lg">🏙️</span>
            ZUD
          </h1>
          <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full uppercase">
            {role === Role.CITIZEN ? 'Cidadão' : role === Role.FIELD_TEAM ? 'Equipe' : 'Gestor'}
          </span>
        </div>
        <button 
          onClick={handleLogout}
          className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
        >
          Sair
        </button>
      </header>

      <main className="flex-1 overflow-hidden relative">
        {view === 'MAP' && (
          <div className="h-full relative">
            <MapView 
              occurrences={filteredOccurrences} 
              userLocation={userLocation} 
              onMarkerClick={(occ) => {
                setSelectedOccurrence(occ);
                setView('DETAIL');
              }}
            />
            {role === Role.CITIZEN && (
              <button 
                onClick={() => setView('REPORT')}
                className="absolute bottom-6 right-6 z-10 w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center text-3xl active:scale-95 transition-transform border-4 border-white"
              >
                +
              </button>
            )}
          </div>
        )}

        {view === 'LIST' && (
          <div className="h-full overflow-y-auto p-4 space-y-4 pb-24">
            <h2 className="text-xl font-bold text-slate-800">Demandas Ativas</h2>
            {filteredOccurrences.length === 0 ? (
              <div className="text-center py-20 opacity-50">Nenhuma ocorrência encontrada.</div>
            ) : (
              filteredOccurrences.map(occ => (
                <div 
                  key={occ.id} 
                  onClick={() => { setSelectedOccurrence(occ); setView('DETAIL'); }}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4 active:bg-slate-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_LABELS[occ.status].color}`}>
                        {STATUS_LABELS[occ.status].label}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">#{occ.protocol}</span>
                    </div>
                    <h3 className="font-bold text-slate-800 truncate mt-1">{occ.title}</h3>
                    <div className="flex items-center gap-2 mt-2">
                       <span className="text-[10px] font-medium text-slate-400">🕒 {new Date(occ.createdAt).toLocaleDateString()}</span>
                       <span className={`text-[10px] font-bold ${PRIORITY_LABELS[occ.priority].color}`}>• {PRIORITY_LABELS[occ.priority].label}</span>
                       {(occ.slaDeadline - Date.now()) <= SLA_THRESHOLD_MS && (occ.status === OccurrenceStatus.OPEN || occ.status === OccurrenceStatus.IN_PROGRESS) && (
                         <span className="text-[10px] font-bold text-red-600 animate-pulse">⚠️ SLA!</span>
                       )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {view === 'REPORT' && (
          <div className="h-full overflow-y-auto p-4 bg-white">
            <div className="flex items-center gap-2 mb-6">
              <button onClick={() => setView('MAP')} className="p-2 -ml-2 text-xl">←</button>
              <h2 className="text-xl font-bold">Registrar Problema</h2>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-6 pb-12">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 block">Foto da Ocorrência *</label>
                <div className="relative h-48 bg-slate-100 rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 flex items-center justify-center">
                  {reportImg ? (
                    <img src={reportImg} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <span className="text-4xl block mb-2">📸</span>
                      <span className="text-xs text-slate-400 font-medium">Toque para anexar foto</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" capture="environment" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setReportImg(reader.result as string);
                      reader.readAsDataURL(file);
                    }
                  }} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 block">Categoria *</label>
                <select 
                  required
                  value={reportCat} 
                  onChange={(e) => setReportCat(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                >
                  <option value="">Selecione a Categoria</option>
                  {CATEGORIES.map(c => <option key={c.id} value={c.name}>{c.icon} {c.name}</option>)}
                </select>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`w-full py-4 rounded-2xl text-white font-bold shadow-lg transition-all ${isSubmitting ? 'bg-slate-400' : 'bg-blue-600 active:scale-[0.98] shadow-blue-200'}`}
              >
                {isSubmitting ? 'Processando...' : 'Enviar Solicitação'}
              </button>
            </form>
          </div>
        )}

        {view === 'DASHBOARD' && <Dashboard occurrences={occurrences} />}

        {view === 'DETAIL' && selectedOccurrence && (
          <div className="h-full overflow-y-auto p-4 bg-white animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setView('MAP')} className="p-2 -ml-2 text-xl">←</button>
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${STATUS_LABELS[selectedOccurrence.status].color}`}>
                {STATUS_LABELS[selectedOccurrence.status].label}
              </span>
            </div>

            <div className="space-y-6 pb-24">
              <h2 className="text-2xl font-bold text-slate-800">{selectedOccurrence.title}</h2>
              <div className="aspect-video bg-slate-100 rounded-2xl overflow-hidden shadow-inner border border-slate-100">
                {selectedOccurrence.imageBefore ? (
                  <img src={selectedOccurrence.imageBefore} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">📸 Sem foto</div>
                )}
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prazo de Atendimento</p>
                <p className="text-sm font-medium text-slate-700">{new Date(selectedOccurrence.slaDeadline).toLocaleString()}</p>
              </div>
              {role === Role.FIELD_TEAM && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedOccurrence.status === OccurrenceStatus.OPEN && (
                    <button onClick={() => updateStatus(selectedOccurrence.id, OccurrenceStatus.IN_PROGRESS)} className="bg-amber-500 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-all">Assumir</button>
                  )}
                  {selectedOccurrence.status === OccurrenceStatus.IN_PROGRESS && (
                    <button onClick={() => updateStatus(selectedOccurrence.id, OccurrenceStatus.RESOLVED)} className="bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-all">Resolver</button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center shrink-0 z-20">
        <button onClick={() => setView('MAP')} className={`flex flex-col items-center gap-1 ${view === 'MAP' ? 'text-blue-600' : 'text-slate-400'}`}>
          <span className="text-xl">🗺️</span>
          <span className="text-[10px] font-bold">Mapa</span>
        </button>
        <button onClick={() => setView('LIST')} className={`flex flex-col items-center gap-1 ${view === 'LIST' ? 'text-blue-600' : 'text-slate-400'}`}>
          <span className="text-xl">📋</span>
          <span className="text-[10px] font-bold">Lista</span>
        </button>
        {role === Role.MANAGER && (
          <button onClick={() => setView('DASHBOARD')} className={`flex flex-col items-center gap-1 ${view === 'DASHBOARD' ? 'text-blue-600' : 'text-slate-400'}`}>
            <span className="text-xl">📊</span>
            <span className="text-[10px] font-bold">Painel</span>
          </button>
        )}
      </nav>
    </div>
  );
};

export default App;
