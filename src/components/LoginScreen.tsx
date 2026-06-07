import React, { useState } from 'react';
import { UserSession } from '../types';
import { motion } from 'motion/react';
import { 
  Lock, 
  User, 
  LogIn, 
  Building2, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

interface LoginScreenProps {
  onLogin: (session: UserSession) => void;
}

const DEMO_ACCOUNTS = [
  {
    username: 'Rio Alghani Pratama',
    password: 'mahasiswa1',
    roleLabel: 'Mahasiswa',
    badgeStyle: 'bg-blue-50 text-blue-700 border-blue-100',
    details: {
      name: 'Rio Alghani Pratama',
      role: 'mahasiswa' as const,
      idNumber: '220401010045',
      department: 'Informatika'
    }
  },
  {
    username: 'Elizabeth Retno',
    password: 'dosen1',
    roleLabel: 'Dosen',
    badgeStyle: 'bg-emerald-55 border-emerald-100 text-emerald-700',
    details: {
      name: 'Prof. Dr. Elizabeth Retno, M.T.',
      role: 'dosen' as const,
      idNumber: '0412057802',
      department: ''
    }
  },
  {
    username: 'Hendra Wijaya',
    password: 'admin',
    roleLabel: 'Admin Sarpras',
    badgeStyle: 'bg-purple-50 text-purple-700 border-purple-100',
    details: {
      name: 'Hendra Wijaya, S.Kom.',
      role: 'admin' as const,
      idNumber: '198804152015031003',
      department: ''
    }
  }
];

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Simulate database lookup latency
    setTimeout(() => {
      const trimmedUsername = username.trim();
      const trimmedPassword = password.trim();

      // Find matched account
      const matched = DEMO_ACCOUNTS.find(
        (acc) => 
          acc.username.toLowerCase() === trimmedUsername.toLowerCase() && 
          acc.password === trimmedPassword
      );

      if (matched) {
        onLogin(matched.details);
      } else {
        setError('Kombinasi Username atau Password salah. Silakan periksa kembali!');
        setIsLoading(false);
      }
    }, 600);
  };

  const handleQuickFill = (acc: typeof DEMO_ACCOUNTS[0]) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden select-none">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-radial-at-t from-blue-50/50 via-slate-50 to-slate-100 z-0"></div>
      <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-blue-400/5 blur-3xl z-0"></div>
      <div className="absolute -left-24 -bottom-24 w-96 h-96 rounded-full bg-indigo-400/5 blur-3xl z-0"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex justify-center">
          <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-xl shadow-blue-550/20">
            <Building2 className="w-8 h-8" />
          </div>
        </div>
        
        <h2 className="mt-4 text-center text-3xl font-black text-slate-900 tracking-tight">
          SIRUKA
        </h2>
        <p className="mt-1.5 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center justify-center gap-1.5 animate-fade-in">
          Sistem Informasi Peminjaman Ruangan Kampus
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-150 rounded-2xl space-y-6">
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-start gap-2.5 text-rose-700 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-550 mb-1.5">
                Username / Nama Pengguna
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4.5 w-4.5" />
                </div>
                <input
                  id="login-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-650 focus:bg-white text-slate-800 rounded-xl text-sm font-medium outline-none transition-all shadow-2xs"
                  placeholder="Masukkan nama pengguna"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-550 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4.5 w-4.5" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-650 focus:bg-white text-slate-800 rounded-xl text-sm font-medium outline-none transition-all shadow-2xs"
                  placeholder="Masukkan password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-xs text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Menghubungkan...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Masuk ke Dashboard
                </>
              )}
            </button>
          </form>

          {/* Quick tester helper list */}
          <div className="pt-4 border-t border-slate-100">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
              Pilih Akun Demo Uji Coba:
            </span>
            <div className="space-y-1.5/2 flex flex-col gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => handleQuickFill(acc)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-150 hover:bg-slate-50/55 transition-all text-left cursor-pointer group"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      {acc.username}
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md border ${acc.badgeStyle}`}>
                        {acc.roleLabel}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-505 font-mono mt-0.5">
                      Password: <span className="font-semibold text-slate-700 bg-slate-100 px-1 py-0.2 rounded">{acc.password}</span>
                    </div>
                  </div>
                  <div className="text-[10px] font-extrabold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                    Gunakan &rarr;
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
