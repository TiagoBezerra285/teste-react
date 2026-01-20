
import React, { useState } from 'react';
import { Role } from '../types';

interface LoginProps {
  onLogin: (role: Role) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState<Role | null>(null);

  const handleLogin = (role: Role) => {
    setLoading(role);
    // Simula um delay de rede para feedback visual
    setTimeout(() => {
      onLogin(role);
      setLoading(null);
    }, 800);
  };

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-8 justify-between overflow-y-auto">
      <div className="mt-12 text-center">
        <div className="inline-block p-4 bg-white/20 backdrop-blur-md rounded-3xl mb-6 shadow-2xl border border-white/30">
          <span className="text-5xl">🏙️</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          ZUD <span className="font-light opacity-80">Digital</span>
        </h1>
        <p className="text-blue-100 text-sm mt-2 font-medium opacity-70">
          Zeladoria Urbana Digital e Inteligente
        </p>
      </div>

      <div className="bg-white/10 backdrop-blur-xl p-6 rounded-[2rem] border border-white/20 shadow-2xl space-y-4">
        <h2 className="text-white text-lg font-semibold text-center mb-2">Acesse sua conta</h2>
        
        <button 
          onClick={() => handleLogin(Role.CITIZEN)}
          disabled={!!loading}
          className="w-full bg-white text-blue-700 font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          {loading === Role.CITIZEN ? (
            <div className="w-5 h-5 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
          ) : (
            <><span>👤</span> Portal do Cidadão</>
          )}
        </button>

        <button 
          onClick={() => handleLogin(Role.FIELD_TEAM)}
          disabled={!!loading}
          className="w-full bg-blue-500/30 hover:bg-blue-500/40 text-white font-bold py-4 rounded-2xl border border-white/20 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          {loading === Role.FIELD_TEAM ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <><span>🛠️</span> Equipe de Campo</>
          )}
        </button>

        <button 
          onClick={() => handleLogin(Role.MANAGER)}
          disabled={!!loading}
          className="w-full bg-transparent hover:bg-white/5 text-white/90 font-medium py-4 rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-3 text-sm"
        >
          {loading === Role.MANAGER ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <><span>⚖️</span> Painel Administrativo</>
          )}
        </button>
      </div>

      <div className="mb-8 text-center">
        <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">
          Versão 2.5.0 • Powered by Gemini AI
        </p>
      </div>
    </div>
  );
};

export default Login;
