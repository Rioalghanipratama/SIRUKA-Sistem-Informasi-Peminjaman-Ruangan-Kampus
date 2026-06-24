import React, { useState } from 'react';
import { Booking, UserSession } from '../types';
import { Check, X, ShieldAlert, FileText, Calendar, Clock, User, ClipboardList, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface ApprovalCenterProps {
  bookings: Booking[];
  activeUser: UserSession;
  onApprove: (id: string, notes?: string) => void;
  onReject: (id: string, reason: string) => void;
}

export default function ApprovalCenter({
  bookings,
  activeUser,
  onApprove,
  onReject
}: ApprovalCenterProps) {
  const [selectedBookingForAction, setSelectedBookingForAction] = useState<Booking | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [noteOrReason, setNoteOrReason] = useState<string>('');
  const [errorText, setErrorText] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');

  const isAuthorized = activeUser.role === 'admin';

  const pendingBookings = bookings.filter(b => b.status === 'pending_approval');
  const approvedBookings = bookings.filter(b => b.status === 'approved');
  const rejectedBookings = bookings.filter(b => b.status === 'rejected');

  const getFilteredBookings = () => {
    switch (filterStatus) {
      case 'pending': return pendingBookings;
      case 'approved': return approvedBookings;
      case 'rejected': return rejectedBookings;
      default: return bookings;
    }
  };

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingForAction) return;

    if (actionType === 'reject' && !noteOrReason.trim()) {
      setErrorText('Wajib memasukkan alasan penolakan.');
      return;
    }

    if (actionType === 'approve') {
      onApprove(selectedBookingForAction.id, noteOrReason.trim() || 'Disetujui oleh ' + activeUser.name);
    } else if (actionType === 'reject') {
      onReject(selectedBookingForAction.id, noteOrReason.trim());
    }

    // Reset action state
    setSelectedBookingForAction(null);
    setActionType(null);
    setNoteOrReason('');
    setErrorText('');
  };

  if (!isAuthorized) {
    return (
      <div id="unauthorized-approval" className="bg-white rounded-2xl p-8 border border-slate-100 flex flex-col items-center justify-center text-center max-w-xl mx-auto my-12 shadow-xs">
        <div className="bg-amber-50 p-4 rounded-full text-amber-500 mb-4">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <h3 className="font-bold text-lg text-slate-800 mb-2">Akses Terbatas: Persetujuan Ruangan</h3>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          Persetujuan peminjaman hanya dapat diproses oleh **Admin Biro Sarpras** atau **Administrator SIRUKA**. 
          Mahasiswa dan Dosen hanya diperbolehkan mengajukan booking dan melihat status peminjaman mereka.
        </p>
        <div className="bg-violet-50/60 rounded-xl p-4 border border-violet-100 text-xs text-violet-700 leading-relaxed font-medium">
          💡 <strong>Tips Pengujian Keperanan:</strong> Ganti peran aktif Anda menjadi **Admin** melalui tombol pemilih peran di pojok kanan atas untuk melihat panel persetujuan ini dan menguji workflow persetujuan!
        </div>
      </div>
    );
  }

  const currentList = getFilteredBookings();

  return (
    <div id="approval-center-main" className="space-y-6">
      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div 
          onClick={() => setFilterStatus('pending')}
          className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
            filterStatus === 'pending' 
              ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-200' 
              : 'bg-white border-slate-100 text-slate-700 hover:border-slate-200'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider opacity-90">Menunggu Persetujuan</div>
          <div className="text-3xl font-extrabold mt-1">{pendingBookings.length}</div>
        </div>

        <div 
          onClick={() => setFilterStatus('approved')}
          className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
            filterStatus === 'approved' 
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-250' 
              : 'bg-white border-slate-100 text-slate-700 hover:border-slate-200'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider opacity-90">Telah Disetujui</div>
          <div className="text-3xl font-extrabold mt-1">{approvedBookings.length}</div>
        </div>

        <div 
          onClick={() => setFilterStatus('rejected')}
          className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
            filterStatus === 'rejected' 
              ? 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-250' 
              : 'bg-white border-slate-100 text-slate-700 hover:border-slate-200'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider opacity-90">Telah Ditolak</div>
          <div className="text-3xl font-extrabold mt-1">{rejectedBookings.length}</div>
        </div>
      </div>

      {/* Main Listing View */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800 text-base">
              {filterStatus === 'pending' && 'Daftar Antrean Persetujuan Ruangan'}
              {filterStatus === 'approved' && 'Daftar Booking Ter-Aprobasi'}
              {filterStatus === 'rejected' && 'Daftar Booking Ter-Tolak'}
              {filterStatus === 'all' && 'Seluruh Logging Riwayat Pengajuan'}
            </h3>
          </div>
          
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 p-1 rounded-lg text-xs">
            <button 
              onClick={() => setFilterStatus('pending')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${filterStatus === 'pending' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-500 hover:text-slate-850'}`}
            >
              Menunggu ({pendingBookings.length})
            </button>
            <button 
              onClick={() => setFilterStatus('approved')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${filterStatus === 'approved' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-500 hover:text-slate-850'}`}
            >
              Disetujui
            </button>
            <button 
              onClick={() => setFilterStatus('rejected')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${filterStatus === 'rejected' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-500 hover:text-slate-850'}`}
            >
              Ditolak
            </button>
            <button 
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${filterStatus === 'all' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-500 hover:text-slate-850'}`}
            >
              Semua ({bookings.length})
            </button>
          </div>
        </div>

        {currentList.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            <div className="flex justify-center mb-3">
              <Calendar className="w-12 h-12 text-slate-200" />
            </div>
            Tidak ada pengajuan peminjaman ruangan dengan status ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {currentList.map((booking) => (
              <div key={booking.id} id={`booking-approval-item-${booking.id}`} className="p-5 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-800 text-sm md:text-base">{booking.roomName}</span>
                    <span className="text-[10px] uppercase font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-md transition-all">
                      {booking.roomType.toUpperCase()}
                    </span>
                    {booking.status === 'pending_approval' && (
                      <span className="text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded px-2 py-0.5">
                        Menunggu Persetujuan {activeUser.role === 'dosen' ? 'Dosen' : 'Admin'}
                      </span>
                    )}
                    {booking.status === 'approved' && (
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-2 py-0.5">
                        Disetujui
                      </span>
                    )}
                    {booking.status === 'rejected' && (
                      <span className="text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded px-2 py-0.5">
                        Ditolak
                      </span>
                    )}
                    {booking.status === 'cancelled' && (
                      <span className="text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-200 rounded px-2 py-0.5">
                        Dibatalkan Pemohon
                      </span>
                    )}
                  </div>

                  {/* Booking details info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-medium text-slate-800">{booking.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-medium text-slate-800">{booking.startTime} - {booking.endTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        <strong className="text-slate-800">{booking.userName}</strong> ({booking.userRole})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:col-span-2">
                      <strong className="text-slate-400 shrink-0">NIM/NIDN:</strong>
                      <span className="font-mono bg-slate-100 border border-slate-150 px-1 rounded text-slate-800">{booking.userIdNumber}</span>
                      {booking.department && (
                        <>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-700">{booking.department}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-xs text-slate-700">
                    <div className="font-semibold text-slate-500 mb-0.5 uppercase tracking-wider text-[9px]">Keperluan / Tujuan:</div>
                    <p className="italic font-medium text-slate-700">"{booking.purpose}"</p>
                    
                    {booking.rejectionReason && (
                      <div className="mt-2 pt-2 border-t border-rose-100 text-rose-700">
                        <strong>Alasan Penolakan:</strong> {booking.rejectionReason}
                      </div>
                    )}
                    {booking.approvedBy && (
                      <div className="mt-2 pt-2 border-t border-emerald-100 text-emerald-800">
                        <strong>Catatan Persetujuan:</strong> {booking.approvedBy}
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Quick Action Buttons for Pending State */}
                {booking.status === 'pending_approval' && (
                  <div className="flex items-center gap-2 w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-0 border-slate-100">
                    <button
                      onClick={() => {
                        setSelectedBookingForAction(booking);
                        setActionType('reject');
                        setNoteOrReason('');
                      }}
                      className="flex-1 md:flex-initial text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 hover:border-rose-600 bg-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all shadow-2xs"
                    >
                      <X className="w-3.5 h-3.5" /> Tolak
                    </button>
                    <button
                      onClick={() => {
                        setSelectedBookingForAction(booking);
                        setActionType('approve');
                        setNoteOrReason('Disetujui oleh ' + activeUser.name);
                      }}
                      className="flex-1 md:flex-initial text-emerald-600 hover:text-white hover:bg-emerald-600 border border-emerald-250 hover:border-emerald-600 bg-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all shadow-2xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Setujui
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Dialog (Approve with notes, or Reject with reasons) */}
      {selectedBookingForAction && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full overflow-hidden">
            <div className={`p-4 text-white font-bold flex items-center justify-between ${
              actionType === 'approve' ? 'bg-gradient-to-r from-emerald-600 to-teal-500' : 'bg-gradient-to-r from-rose-600 to-pink-500'
            }`}>
              <span className="text-sm">
                {actionType === 'approve' ? 'Persetujuan Peminjaman' : 'Penolakan Peminjaman'}
              </span>
              <button 
                onClick={() => { setSelectedBookingForAction(null); setActionType(null); }}
                className="hover:bg-black/20 text-white rounded-full p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="p-6 space-y-4">
              <div className="text-xs text-slate-600 leading-relaxed space-y-1">
                <div><strong>Ruangan:</strong> {selectedBookingForAction.roomName}</div>
                <div><strong>Pemohon:</strong> {selectedBookingForAction.userName} ({selectedBookingForAction.userIdNumber})</div>
                <div><strong>Waktu:</strong> {selectedBookingForAction.date} @ {selectedBookingForAction.startTime}-{selectedBookingForAction.endTime}</div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  {actionType === 'approve' ? 'Catatan Tambahan (Opsional)' : 'Alasan Penolakan (Wajib)'}
                </label>
                <textarea
                  id="action-comments"
                  rows={3}
                  value={noteOrReason}
                  onChange={(e) => {
                    setNoteOrReason(e.target.value);
                    if (e.target.value.trim()) setErrorText('');
                  }}
                  placeholder={actionType === 'approve' 
                    ? "Misal: Silakan ambil kunci ruangan di sekretariat Rektorat maksimal 15 menit sebelum acara..."
                    : "Misal: Mohon maaf, ruangan pada tanggal dan jam tersebut akan digunakan untuk Ujian Tengah Semester."
                  }
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 rounded-lg px-3 py-2 text-xs outline-none transition-all shadow-2xs resize-none"
                />
              </div>

              {errorText && (
                <div className="bg-rose-50 border border-rose-100 text-rose-700 p-2.5 rounded-lg text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-550 shrink-0" />
                  <span>{errorText}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setSelectedBookingForAction(null); setActionType(null); }}
                  className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  id="btn-confirm-approval-action"
                  type="submit"
                  className={`text-xs font-semibold text-white px-5 py-2 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors ${
                    actionType === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {actionType === 'approve' ? 'Setujui Sekarang' : 'Tolak Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
