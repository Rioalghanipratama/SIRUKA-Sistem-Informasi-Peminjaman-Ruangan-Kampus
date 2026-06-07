import React, { useState } from 'react';
import { Room, Booking } from '../types';
import { TIME_SLOTS } from '../data';
import { Calendar, Building, Clock, CheckCircle2, AlertCircle, Circle, ArrowRight, User, ChevronLeft, ChevronRight, Grid, List } from 'lucide-react';

interface ScheduleTimelineProps {
  rooms: Room[];
  bookings: Booking[];
  defaultRoomId?: string;
  onQuickBook: (room: Room, date: string, slot: string) => void;
}

export default function ScheduleTimeline({
  rooms,
  bookings,
  defaultRoomId = '',
  onQuickBook
}: ScheduleTimelineProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(defaultRoomId || (rooms[0]?.id || ''));
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  // Filter bookings for this exact room and date
  const roomBookingsForDate = bookings.filter(
    (b) => b.roomId === selectedRoomId && b.date === selectedDate && b.status !== 'cancelled' && b.status !== 'rejected'
  );

  const getSlotDetails = (slot: string) => {
    const booking = roomBookingsForDate.find((b) => {
      const bSlot = `${b.startTime} - ${b.endTime}`;
      return bSlot === slot;
    });

    return booking || null;
  };

  const currentDateObj = new Date(selectedDate);
  const currentMonth = currentDateObj.getMonth();
  const currentYear = currentDateObj.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentYear, currentMonth + delta, 1);
    setSelectedDate(newDate.toISOString().split('T')[0]);
  };

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  return (
    <div id="schedule-timeline-container" className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col lg:flex-row items-center gap-4 justify-between">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto justify-between lg:justify-start">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800 text-base">Jadwal & Agenda Ruangan</h3>
          </div>
          <div className="flex bg-slate-200/60 p-1 rounded-lg">
            <button 
              onClick={() => setViewMode('daily')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'daily' ? 'bg-white shadow-xs text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <List className="w-3.5 h-3.5" /> Harian
            </button>
            <button 
              onClick={() => setViewMode('monthly')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'monthly' ? 'bg-white shadow-xs text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Grid className="w-3.5 h-3.5" /> Bulanan
            </button>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {viewMode === 'monthly' ? (
             <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-1 w-full lg:w-64 shadow-2xs">
               <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><ChevronLeft className="w-4 h-4"/></button>
               <span className="font-bold text-sm text-slate-800">{monthNames[currentMonth]} {currentYear}</span>
               <button onClick={() => changeMonth(1)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><ChevronRight className="w-4 h-4"/></button>
             </div>
          ) : (
            <>
              {/* Select Room */}
              <div className="flex-1 sm:flex-none">
                <select
                  id="schedule-room-selector"
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-705 font-medium rounded-lg text-xs px-3 py-2 outline-none focus:border-blue-650 shadow-2xs"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} {r.isMaintenance ? '(MT)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Date */}
              <div>
                <input
                  id="schedule-date-selector"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-705 font-semibold rounded-lg text-xs px-3 py-2 outline-none focus:border-blue-650 shadow-2xs"
                />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="p-6">
        {viewMode === 'monthly' ? (
          <div>
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => <div key={d} className="text-center font-bold text-slate-400 text-xs py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {blanks.map(b => <div key={`blank-${b}`} className="min-h-[80px] sm:min-h-[100px] bg-slate-50/50 rounded-xl border border-slate-100/50"></div>)}
              {days.map(d => {
                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const bCount = bookings.filter(b => b.date === dateStr && b.status !== 'cancelled' && b.status !== 'rejected').length;
                const isSelected = dateStr === selectedDate;
                const isToday = dateStr === new Date().toISOString().split('T')[0];
                return (
                  <div 
                    key={d} 
                    onClick={() => { setSelectedDate(dateStr); setViewMode('daily'); }} 
                    className={`min-h-[80px] sm:min-h-[100px] p-2 rounded-xl border cursor-pointer transition-all flex flex-col ${isSelected ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-500/50 z-10' : isToday ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-slate-50'}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`text-sm font-bold ${isSelected ? 'text-blue-700' : isToday ? 'text-indigo-700' : 'text-slate-700'}`}>{d}</span>
                      {isToday && <span className="hidden sm:inline-block text-[8px] uppercase font-bold bg-indigo-200 text-indigo-700 px-1.5 py-0.5 rounded">Hari Ini</span>}
                    </div>
                    <div className="flex-1 mt-2 flex flex-col justify-end">
                      {bCount > 0 ? (
                        <div className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/50 rounded px-1.5 py-1 text-center mt-1">
                          {bCount} Reservasi
                        </div>
                      ) : (
                        <div className="text-[10px] font-medium text-slate-400 text-center mt-1 hidden sm:block">
                          Kosong
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p>* Klik pada tanggal untuk melihat detail jadwal harian ruangan dan memesan.</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-indigo-50 border border-indigo-200"></div> Hari Ini</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-blue-50 border border-blue-300"></div> Dipilih</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Side: Room Summary Detail */}
            {selectedRoom && (
              <div className="md:col-span-1 border-r border-slate-50 pr-0 md:pr-6 space-y-4">
                <div className={`h-28 w-full ${selectedRoom.image} rounded-xl p-4 text-white flex flex-col justify-end shadow-xs relative overflow-hidden ${selectedRoom.isMaintenance ? 'grayscale opacity-75' : ''}`}>
                  <div className="absolute inset-0 bg-slate-900/15"></div>
                  {selectedRoom.isMaintenance && (
                    <div className="absolute top-2 right-2 bg-amber-500/90 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-sm">
                      MAINTENANCE
                    </div>
                  )}
                  <div className="relative z-10">
                    <span className="text-[9px] uppercase font-bold tracking-wider bg-white/20 px-1.5 py-0.5 rounded w-fit">
                      {selectedRoom.type.toUpperCase()}
                    </span>
                    <h4 className="font-bold text-sm truncate mt-1">{selectedRoom.name}</h4>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-2.5">
                  <div>
                    <strong className="text-slate-800 block text-[10px] uppercase tracking-wider text-slate-400">Lokasi:</strong>
                    <span>{selectedRoom.location}</span>
                  </div>
                  <div>
                    <strong className="text-slate-800 block text-[10px] uppercase tracking-wider text-slate-400">Kapasitas Maksimal:</strong>
                    <span>{selectedRoom.capacity} Orang</span>
                  </div>
                  <div>
                    <strong className="text-slate-800 block text-[10px] uppercase tracking-wider text-slate-400">Deskripsi Ringkas:</strong>
                    <p className="leading-relaxed line-clamp-3">{selectedRoom.description}</p>
                  </div>
                  <div>
                    <strong className="text-slate-800 block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Fasilitas Tersedia:</strong>
                    <div className="flex flex-wrap gap-1">
                      {selectedRoom.facilities.map((fac, idx) => (
                        <span key={idx} className="bg-slate-50 border border-slate-100 text-[10px] font-medium text-slate-600 px-2 py-0.5 rounded-md">
                          {fac}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Right Side: Visual Hour Agenda slots */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-50 text-xs text-slate-400 font-semibold mb-2">
                <span>SLOT JADWAL WAKTU</span>
                <span>STATUS & RESERVASI</span>
              </div>

              {TIME_SLOTS.map((slot) => {
                const booking = getSlotDetails(slot);
                
                return (
                  <div
                    key={slot}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-all ${
                      booking 
                        ? booking.status === 'approved'
                          ? 'bg-rose-50/40 border-rose-100 hover:bg-rose-50/70' 
                          : 'bg-amber-50/40 border-amber-100 hover:bg-amber-50/70'
                        : 'bg-white border-slate-100 hover:border-blue-200'
                    }`}
                  >
                    {/* Time section */}
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-lg ${
                        booking 
                          ? booking.status === 'approved' 
                            ? 'bg-rose-100 text-rose-600' 
                            : 'bg-amber-100 text-amber-600' 
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        <Clock className="w-4 h-4 shrink-0" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 text-xs sm:text-sm block">{slot}</span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Durasi 2 Jam</span>
                      </div>
                    </div>

                    {/* Status section */}
                    <div className="w-full sm:w-auto text-right flex flex-col sm:items-end justify-between">
                      {booking ? (
                        <div className="space-y-1">
                          <div className="flex items-center justify-start sm:justify-end gap-1.5">
                            {booking.status === 'approved' ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span className="text-xs font-bold text-emerald-700">TERPAKAI (DISETUJUI)</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                                <span className="text-xs font-bold text-amber-700">TERPESAN (REVIEW)</span>
                              </>
                            )}
                          </div>
                          
                          {/* Booking meta details in timeline */}
                          <div className="text-[11px] text-slate-600 flex flex-col text-left sm:text-right">
                            <span className="font-semibold text-slate-800 line-clamp-1">"{booking.purpose}"</span>
                            <div className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center justify-start sm:justify-end gap-1">
                              <span className="font-medium text-slate-500">{booking.userName}</span>
                              {booking.department && (
                                <>
                                  <span>•</span>
                                  <span>{booking.department}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                          {selectedRoom?.isMaintenance ? (
                            <span className="text-[11px] text-amber-700 font-bold bg-amber-50 rounded-md border border-amber-200 px-2.5 py-1">
                              MAINTENANCE - TIDAK TERSEDIA
                            </span>
                          ) : (
                            <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 rounded-md border border-emerald-100 px-2.5 py-1">
                              KOSONG - TERSEDIA
                            </span>
                          )}
                          
                          {selectedRoom && !selectedRoom.isMaintenance && (
                            <button
                              id={`quick-book-${selectedRoom.id}-${slot.replace(/\s+/g, '')}`}
                              onClick={() => onQuickBook(selectedRoom, selectedDate, slot)}
                              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-2xs font-semibold px-2.5 py-1.5 flex items-center gap-1 cursor-pointer transition-all shadow-2xs shadow-blue-100"
                            >
                              Pesan <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
