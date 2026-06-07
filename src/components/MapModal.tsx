import React from 'react';
import { X, MapPin, Navigation } from 'lucide-react';
import { Room } from '../types';

interface MapModalProps {
  room: Room;
  onClose: () => void;
}

export default function MapModal({ room, onClose }: MapModalProps) {
  // Simple fake floor plan coordinates based on room ID for demo purpose
  const getPointerPos = () => {
    // Generate a pseudo-random position based on room ID length and characters
    const x = 20 + ((room.id.length * 7) % 60);
    const y = 30 + ((room.id.charCodeAt(0) * 11) % 40);
    return { x, y };
  };

  const pos = getPointerPos();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden relative z-10 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-800 p-5 flex justify-between items-center text-white shrink-0">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-400" />
              Denah Lokasi Ruangan
            </h2>
            <p className="text-slate-300 text-xs mt-1 font-medium">Navigasi Gedung Utama Universitas</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto bg-slate-50 relative">
          
          {/* Room Summary */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 flex items-center justify-between shadow-sm">
            <div>
              <h3 className="font-bold text-slate-800">{room.name}</h3>
              <p className="text-slate-500 text-xs flex items-center gap-1 mt-1">
                <Navigation className="w-3 h-3" />
                {room.location}
              </p>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tipe</div>
              <div className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 uppercase">{room.type}</div>
            </div>
          </div>

          {/* Interactive Map Visual */}
          <div className="bg-sky-50 border-2 border-indigo-100 rounded-xl w-full aspect-video relative overflow-hidden shadow-inner flex items-center justify-center p-8">
            
            {/* Fake Floor Plan Layout SVG */}
            <svg viewBox="0 0 800 400" className="w-full h-full text-slate-300 drop-shadow-sm opacity-50" preserveAspectRatio="xMidYMid meet">
              <rect x="50" y="50" width="700" height="300" rx="20" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="50" y="200" width="700" height="6" fill="currentColor" />
              <rect x="250" y="50" width="6" height="150" fill="currentColor" />
              <rect x="550" y="50" width="6" height="150" fill="currentColor" />
              <rect x="400" y="200" width="6" height="150" fill="currentColor" />
              <text x="150" y="140" fill="currentColor" fontSize="24" fontFamily="sans-serif" textAnchor="middle" opacity="0.6">Sayap Barat</text>
              <text x="400" y="140" fill="currentColor" fontSize="24" fontFamily="sans-serif" textAnchor="middle" opacity="0.6">Gedung Pusat</text>
              <text x="650" y="140" fill="currentColor" fontSize="24" fontFamily="sans-serif" textAnchor="middle" opacity="0.6">Sayap Timur</text>
              <text x="225" y="290" fill="currentColor" fontSize="24" fontFamily="sans-serif" textAnchor="middle" opacity="0.6">Area A</text>
              <text x="575" y="290" fill="currentColor" fontSize="24" fontFamily="sans-serif" textAnchor="middle" opacity="0.6">Area B</text>
            </svg>

            {/* Custom Location Dot */}
            <div 
              className="absolute flex items-center justify-center pointer-events-none"
              style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              <div className="relative">
                <div className="w-6 h-6 bg-rose-500 rounded-full shadow-lg border-2 border-white flex items-center justify-center z-10 animate-bounce">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-rose-500 rounded-full animate-ping opacity-30"></div>
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-slate-800 text-white text-[10px] font-bold px-2 py-0.5 rounded border border-slate-700 whitespace-nowrap">
                  Posisi Anda (Simulasi)
                </div>
              </div>
            </div>

          </div>

          <p className="text-center text-[10px] text-slate-400 mt-4 font-medium uppercase tracking-widest">
            * Peta lantai bersifat ilustratif untuk demonstrasi prototipe.
          </p>
        </div>
      </div>
    </div>
  );
}
