import React, { useState, useEffect } from 'react';
import { Room, UserSession, Booking } from '../types';
import { TIME_SLOTS } from '../data';
import { X, Calendar, Clock, FileText, Send, CheckCircle, AlertCircle, Info, Landmark } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  activeUser: UserSession;
  existingBookings: Booking[];
  onSubmitBooking: (bookingData: {
    room: Room;
    date: string;
    timeSlot: string;
    purpose: string;
    department: string;
  }) => void;
}

export default function BookingModal({
  isOpen,
  onClose,
  room,
  activeUser,
  existingBookings,
  onSubmitBooking
}: BookingModalProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [purpose, setPurpose] = useState<string>('');
  const [department, setDepartment] = useState<string>(activeUser.department);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Set default date to today
  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().split('T')[0];
      setSelectedDate(today);
      setSelectedSlot('');
      setPurpose('');
      setDepartment(activeUser.department);
      setErrorMsg('');
    }
  }, [isOpen, room, activeUser]);

  if (!isOpen || !room) return null;

  // Find bookings for this room and this date
  const roomBookingsForDate = existingBookings.filter(
    (b) => b.roomId === room.id && b.date === selectedDate && b.status !== 'cancelled' && b.status !== 'rejected'
  );

  const getSlotStatus = (slot: string) => {
    const booking = roomBookingsForDate.find((b) => {
      const bSlot = `${b.startTime} - ${b.endTime}`;
      return bSlot === slot;
    });

    if (!booking) return 'available';
    return booking.status === 'approved' ? 'booked' : 'pending';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) {
      setErrorMsg('Pilih tanggal peminjaman terlebih dahulu.');
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Pilih salah satu jam/slot waktu yang tersedia.');
      return;
    }
    if (!purpose.trim() || purpose.trim().length < 5) {
      setErrorMsg('Tuliskan tujuan peminjaman secara jelas (minimal 5 karakter).');
      return;
    }
    if (activeUser.role === 'mahasiswa' && !department) {
      setErrorMsg('Tuliskan program studi Anda.');
      return;
    }

    // Double check availability
    if (getSlotStatus(selectedSlot) !== 'available') {
      setErrorMsg('Maaf, slot waktu ini sudah dipesan atau sedang dalam proses persetujuan.');
      return;
    }

    onSubmitBooking({
      room,
      date: selectedDate,
      timeSlot: selectedSlot,
      purpose: purpose.trim(),
      department: activeUser.role === 'mahasiswa' ? department : ''
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        id="booking-modal-content"
        className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className={`p-4 text-white flex justify-between items-center ${room.image}`}>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider bg-white/20 px-2 py-0.5 rounded text-white backdrop-blur-xs">
              Formulir Peminjaman
            </span>
            <h3 className="text-lg font-bold truncate mt-1">{room.name}</h3>
          </div>
          <button 
            onClick={onClose}
            className="bg-black/10 hover:bg-black/30 text-white rounded-full p-1.5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1">
          {/* Quick Info Box */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6 text-xs text-slate-600 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-slate-850 font-bold">
              <Landmark className="w-4 h-4 text-blue-600" />
              <span>Lokasi & Kapasitas</span>
            </div>
            <div>{room.location} • Maksimal {room.capacity} orang</div>
            <div className="mt-2 text-[11px] text-slate-500 italic">
              <strong>Catatan:</strong> Setiap pengajuan peminjaman ruangan baik oleh Mahasiswa maupun Dosen memerlukan persetujuan dari Administrator (Admin) Biro Sarpras atau Admin SIRUKA.
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Actor Context Warning */}
            <div className="bg-blue-50 border border-blue-100 text-slate-700 text-xs rounded-xl p-3 flex items-start gap-2.5">
              <div className="bg-blue-100/70 p-1 rounded-md text-blue-700 shrink-0">
                <Info className="w-3.5 h-3.5" />
              </div>
              <div>
                Memesan sebagai <span className="font-bold text-blue-800">{activeUser.name}</span> ({activeUser.role.toUpperCase()}) 
                dengan Nomor Identitas <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">{activeUser.idNumber}</span>.
              </div>
            </div>

            {/* Select Date */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" /> Tanggal Peminjaman
              </label>
              <input
                id="booking-date"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot('');
                }}
                className="w-full bg-slate-50 hover:bg-slate-100/50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 rounded-lg px-3 py-2.5 outline-none transition-all text-sm font-medium shadow-2xs"
                required
              />
            </div>

            {/* Time Slot Picker Grid */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" /> Pilih Slot Waktu
              </label>
              <div className="text-[11px] text-slate-500 mb-3">
                Berikut adalah ketersediaan jadwal pada tanggal <span className="font-medium text-blue-600">{selectedDate || 'pilihan Anda'}</span>:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const status = getSlotStatus(slot);
                  const isSelected = selectedSlot === slot;
                  
                  let btnStyle = "";
                  let statusText = "Tersedia";
                  
                  if (status === 'booked') {
                    btnStyle = "bg-rose-50 border-rose-200 text-rose-500 opacity-65 cursor-not-allowed";
                    statusText = "Terpakai";
                  } else if (status === 'pending') {
                    btnStyle = "bg-amber-50 border-amber-200 text-amber-600 opacity-75 cursor-not-allowed text-xs";
                    statusText = "Menunggu";
                  } else {
                    btnStyle = isSelected 
                      ? "bg-blue-600 border-blue-600 text-white shadow-sm font-semibold scale-102"
                      : "bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/20 cursor-pointer";
                  }

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={status !== 'available'}
                      onClick={() => setSelectedSlot(slot)}
                      className={`border px-2.5 py-2 rounded-lg text-xs transition-all duration-200 flex flex-col items-center justify-center gap-0.5 text-center ${btnStyle}`}
                    >
                      <span className="font-medium">{slot}</span>
                      <span className={`text-[9px] uppercase tracking-wider ${
                        status === 'booked' ? 'text-rose-500 font-semibold' :
                        status === 'pending' ? 'text-amber-600 font-semibold' :
                        isSelected ? 'text-blue-100' : 'text-slate-400'
                      }`}>
                        {statusText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Department Input */}
            {activeUser.role === 'mahasiswa' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Program Studi *
                </label>
                <input
                  id="booking-department"
                  type="text"
                  placeholder="Contoh: Informatika"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 rounded-lg px-3 py-2 text-sm outline-none transition-all shadow-2xs"
                  required
                />
              </div>
            )}

            {/* Purpose Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" /> Keperluan / Tujuan Peminjaman
              </label>
              <textarea
                id="booking-purpose"
                rows={3}
                placeholder="Jelaskan agenda kegiatan secara lengkap (misal: Rapat Kerja HIMA Informatika, Seminar Nasional AI 2026, Kuliah Pengganti Matematika Diskrit)"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 rounded-lg px-3 py-2 text-sm outline-none transition-all shadow-2xs resize-none"
                required
              />
            </div>

            {/* Error Message rendering */}
            {errorMsg && (
              <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-3 rounded-r-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </form>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-100 p-4 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 px-4 py-2 rounded-lg cursor-pointer transition-colors"
          >
            Batal
          </button>
          <button
            id="btn-submit-booking-form"
            type="button"
            onClick={handleSubmit}
            className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> Kirim Pengajuan
          </button>
        </div>
      </div>
    </div>
  );
}
