import React, { useState } from 'react';
import { Room, Booking } from '../types';
import { Building, GraduationCap, Users, Cpu, MapPin, Users2, Shield, Map } from 'lucide-react';
import MapModal from './MapModal';

interface RoomCardProps {
  room: Room;
  activeRole?: string;
  dailyOccupancyPercent?: number;
  bookings?: Booking[];
  onBook: (room: Room) => void;
  onViewSchedule: (room: Room) => void;
  key?: React.Key;
}

export default function RoomCard({ room, activeRole, dailyOccupancyPercent = 0, bookings = [], onBook, onViewSchedule }: RoomCardProps) {
  const [showMap, setShowMap] = useState(false);

  // Get current system date and time for availability indicator
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const currentTimeStr = `${hours}:${minutes}`;

  // Check if room is currently booked (approved booking at this date & time slot)
  const isOccupiedNow = bookings.some(b => 
    b.roomId === room.id && 
    b.status === 'approved' && 
    b.date === todayStr && 
    b.startTime <= currentTimeStr && 
    currentTimeStr < b.endTime
  );

  const renderAvailabilityBadge = () => {
    if (room.isMaintenance) return null;
    
    if (isOccupiedNow) {
      return (
        <div className="bg-rose-600/90 backdrop-blur-sm text-white text-[9px] font-extrabold px-2 py-0.5 rounded shadow-sm flex items-center gap-1.5 uppercase tracking-wider">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-450"></span>
          </span>
          <span>Sedang Digunakan</span>
        </div>
      );
    } else {
      return (
        <div className="bg-emerald-600/90 backdrop-blur-sm text-white text-[9px] font-extrabold px-2 py-0.5 rounded shadow-sm flex items-center gap-1.5 uppercase tracking-wider">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-450"></span>
          </span>
          <span>Sekarang Tersedia</span>
        </div>
      );
    }
  };

  // Select appropriate icon
  const getIcon = () => {
    switch (room.type) {
      case 'aula':
        return <Building className="w-6 h-6 text-indigo-500" />;
      case 'laboratorium':
        return <Cpu className="w-6 h-6 text-teal-600" />;
      case 'kelas':
        return <GraduationCap className="w-6 h-6 text-rose-500" />;
      case 'rapat':
        return <Users className="w-6 h-6 text-blue-500" />;
      default:
        return <Building className="w-6 h-6 text-gray-500" />;
    }
  };

  const getTypeLabel = () => {
    switch (room.type) {
      case 'aula': return 'Aula / Auditorium';
      case 'laboratorium': return 'Laboratorium';
      case 'kelas': return 'Ruang Kelas';
      case 'rapat': return 'Ruang Rapat';
    }
  };

  return (
    <>
      <div id={`room-card-${room.id}`} className="bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-slate-200 transition-all duration-300 hover:shadow-md flex flex-col h-full overflow-hidden group">
        {/* Visual Header Grid Panel */}
      <div className={`h-36 ${room.image} relative flex items-end p-4 text-white overflow-hidden ${room.isMaintenance ? 'grayscale opacity-75' : ''}`}>
        <div className="absolute inset-0 bg-slate-900/15 group-hover:bg-slate-900/25 transition-colors duration-300"></div>
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {renderAvailabilityBadge()}
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-2">
          {room.isMaintenance && (
            <div className="bg-amber-500/90 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
              MAINTENANCE
            </div>
          )}
          <div className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
            <Users2 className="w-3 h-3 text-slate-600" />
            <span>Kapasitas: {room.capacity}</span>
          </div>
        </div>
        
        {/* Decorative corner visual */}
        <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
        
        <div className="relative z-10 w-full">
          <span className="text-[10px] font-bold tracking-wider uppercase bg-white/20 px-2 py-0.5 rounded text-white backdrop-blur-xs">
            {getTypeLabel()}
          </span>
          <h3 className="font-bold text-lg leading-tight mt-1 truncate drop-shadow-xs">{room.name}</h3>
          
          {!room.isMaintenance && (
            <div className="flex items-center gap-2 mt-2 w-full" title={`Okupansi Ruangan Hari Ini: ${dailyOccupancyPercent}%`}>
              <div className="flex-1 bg-white/30 rounded-full h-1.5 overflow-hidden backdrop-blur-xs shadow-inner">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-500 ${dailyOccupancyPercent >= 80 ? 'bg-rose-400' : dailyOccupancyPercent >= 50 ? 'bg-amber-300' : 'bg-emerald-300'}`} 
                  style={{ width: `${dailyOccupancyPercent}%` }}
                ></div>
              </div>
              <span className="text-[9px] font-bold drop-shadow-xs">{Math.round(dailyOccupancyPercent)}% Full</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between relative">
        {room.isMaintenance && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-20 flex flex-col justify-end p-5">
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg text-xs font-medium text-center">
              Ruangan sedang dalam masa pemeliharaan rutin. Silakan pilih ruangan lain.
            </div>
          </div>
        )}
        <div>
          {/* Location details */}
          <div className="flex items-center justify-between mb-3 group/location">
            <div className="flex items-center gap-1.5 text-slate-500 text-sm">
              <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
              <span className="truncate">{room.location}</span>
            </div>
            <button
              onClick={() => setShowMap(true)}
              className="text-slate-600 bg-slate-100 hover:bg-slate-800 hover:text-white px-2 py-1 flex items-center gap-1 text-[10px] font-bold rounded-md transition-colors whitespace-nowrap"
            >
              <Map className="w-3 h-3" /> PETA
            </button>
          </div>

          <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
            {room.description}
          </p>

          {/* Core facilities */}
          <div className="mb-4">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Fasilitas Utama:</span>
            <div className="flex flex-wrap gap-1">
              {room.facilities.slice(0, 4).map((facility, index) => (
                <span key={index} className="text-[11px] bg-slate-50 border border-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                  {facility}
                </span>
              ))}
              {room.facilities.length > 4 && (
                <span className="text-[10px] font-bold text-blue-600 px-1.5 py-0.5">+ {room.facilities.length - 4} lainnya</span>
              )}
            </div>
          </div>
        </div>

        {/* Call to actions */}
        <div className={`pt-2 border-t border-slate-50 mt-auto ${activeRole === 'mahasiswa' ? 'flex' : 'grid grid-cols-2 gap-2'}`}>
          {activeRole !== 'mahasiswa' && (
            <button
              id={`btn-schedule-${room.id}`}
              onClick={() => onViewSchedule(room)}
              className="text-xs font-medium text-slate-705 bg-slate-100 hover:bg-slate-200 py-2 px-3 rounded-lg text-center transition-colors cursor-pointer"
            >
              Cek Jadwal
            </button>
          )}
          <button
            id={`btn-book-${room.id}`}
            onClick={() => onBook(room)}
            className={`text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 py-2 px-3 rounded-lg text-center transition-colors shadow-sm shadow-blue-100/50 cursor-pointer ${
              activeRole === 'mahasiswa' ? 'w-full py-2.5 text-sm font-bold shadow-md shadow-blue-200' : ''
            }`}
          >
            Pesan Ruang
          </button>
        </div>
      </div>
    </div>
      
    {showMap && (
      <MapModal room={room} onClose={() => setShowMap(false)} />
    )}
  </>
);
}
