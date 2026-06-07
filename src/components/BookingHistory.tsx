import React, { useState } from 'react';
import { Booking, UserSession, RoomType } from '../types';
import { Search, Filter, History, Trash2, Calendar, Clock, AlertTriangle, CheckCircle, XCircle, Ban, ArrowUpRight } from 'lucide-react';

interface BookingHistoryProps {
  bookings: Booking[];
  activeUser: UserSession;
  onCancelBooking: (id: string) => void;
}

export default function BookingHistory({
  bookings,
  activeUser,
  onCancelBooking
}: BookingHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('all');
  const [scopeFilter, setScopeFilter] = useState<'my' | 'all'>(activeUser.role === 'mahasiswa' ? 'my' : 'all');
  
  // Dialog state for confirming cancellation
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Filter bookings based on active user and selections
  const filteredBookings = bookings.filter((b) => {
    // 1. Role / Scope Filter
    if (activeUser.role === 'mahasiswa' || scopeFilter === 'my') {
      // Students only see their own, or users choosing 'my' see their own matching ID
      if (b.userIdNumber !== activeUser.idNumber) return false;
    }

    // 2. Search text filter
    const matchesSearch = 
      b.roomName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.userIdNumber.includes(searchTerm);
    if (!matchesSearch) return false;

    // 3. Status filter
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;

    // 4. Room type filter
    if (roomTypeFilter !== 'all' && b.roomType !== roomTypeFilter) return false;

    return true;
  });

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5" /> Disetujui
          </span>
        );
      case 'pending_approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5 animate-pulse" /> Menunggu Review
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" /> Ditolak
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
            <Ban className="w-3.5 h-3.5" /> Dibatalkan
          </span>
        );
      default:
        return null;
    }
  };

  const handleCancelClick = (id: string) => {
    setConfirmCancelId(id);
  };

  const confirmCancellation = () => {
    if (confirmCancelId) {
      onCancelBooking(confirmCancelId);
      setConfirmCancelId(null);
    }
  };

  return (
    <div id="booking-history-panel" className="space-y-6">
      {/* Search & Filters block */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="search-booking-input"
              type="text"
              placeholder="Cari berdasarkan ruangan, pemohon, atau keperluan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none transition-all shadow-2xs text-slate-800 font-medium"
            />
          </div>

          {/* Scope filter (only shown to Dosen/Admin) */}
          {activeUser.role !== 'mahasiswa' && (
            <div className="flex bg-slate-50 border border-slate-200 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setScopeFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  scopeFilter === 'all' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500 hover:text-slate-750'
                }`}
              >
                Semua Riwayat
              </button>
              <button
                onClick={() => setScopeFilter('my')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  scopeFilter === 'my' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500 hover:text-slate-755'
                }`}
              >
                Pemesanan Saya
              </button>
            </div>
          )}
        </div>

        {/* Drops Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-450 font-bold">
            <Filter className="w-3.5 h-3.5" />
            <span>Saring:</span>
          </div>

          {/* Status Select */}
          <select
            id="filter-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-150 rounded-lg text-xs font-semibold py-1.5 px-3 text-slate-700 outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="pending_approval">Menunggu Review</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
            <option value="cancelled">Dibatalkan</option>
          </select>

          {/* Room Type Select */}
          <select
            id="filter-room-select"
            value={roomTypeFilter}
            onChange={(e) => setRoomTypeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-150 rounded-lg text-xs font-semibold py-1.5 px-3 text-slate-700 outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="all">Semua Tipe Ruang</option>
            <option value="aula">Aula</option>
            <option value="laboratorium">Laboratorium</option>
            <option value="kelas">Ruang Kelas</option>
            <option value="rapat">Ruang Rapat</option>
          </select>

          {/* Info label counts */}
          <div className="ml-auto text-xs font-semibold text-slate-450">
            Menampilkan <span className="text-slate-705 font-bold">{filteredBookings.length}</span> data
          </div>
        </div>
      </div>

      {/* Main Results Listing */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-16 text-center text-slate-400 text-sm">
            <div className="flex justify-center mb-4">
              <History className="w-12 h-12 text-slate-200" />
            </div>
            <p className="font-medium text-slate-500 mb-1">Riwayat Peminjaman Kosong</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">Tidak ditemukan pemesanan ruangan yang cocok dengan kriteria saringan di atas.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-x-auto min-w-full">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-5">Kegiatan & Ruangan</th>
                  <th className="py-4 px-5">Waktu Peminjaman</th>
                  <th className="py-4 px-5">Oleh & Instansi</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Aksi / Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-55 text-xs text-slate-600">
                {filteredBookings.map((b) => (
                  <tr key={b.id} id={`history-row-${b.id}`} className="hover:bg-slate-50/30 transition-all">
                    {/* Room & purpose */}
                    <td className="py-4 px-5 max-w-[260px]">
                      <div>
                        <div className="font-bold text-slate-800 text-sm line-clamp-1">{b.roomName}</div>
                        <p className="text-slate-650 font-medium italic mt-0.5 line-clamp-2">"{b.purpose}"</p>
                        <span className="inline-block mt-1 font-semibold text-[9px] uppercase tracking-wider bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">
                          {b.roomType}
                        </span>
                      </div>
                    </td>

                    {/* Date & Time */}
                    <td className="py-4 px-5 whitespace-nowrap">
                      <div className="flex flex-col gap-1 text-[11px] font-medium text-slate-700">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" /> {b.date}
                        </span>
                        <span className="flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {b.startTime} - {b.endTime}
                        </span>
                      </div>
                    </td>

                    {/* User Profile */}
                    <td className="py-4 px-5">
                      <div className="text-slate-800">
                        <div className="font-bold">{b.userName}</div>
                        <div className="text-[10px] text-slate-405 font-mono">{b.userIdNumber}</div>
                        {b.department && (
                          <span className="text-[10px] text-blue-600 bg-blue-50/70 font-semibold px-2 py-0.5 rounded-full border border-blue-100">{b.department}</span>
                        )}
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="py-4 px-5 whitespace-nowrap">
                      {getStatusBadge(b.status)}
                    </td>

                    {/* Controls Actions */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      {/* Let users cancel their active pending/approved items */}
                      {(b.status === 'pending_approval' || b.status === 'approved') && 
                       (activeUser.role === 'admin' || b.userIdNumber === activeUser.idNumber) ? (
                        <button
                          id={`btn-cancel-history-${b.id}`}
                          onClick={() => handleCancelClick(b.id)}
                          className="bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-500 border border-slate-200 hover:border-rose-200 font-semibold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 ml-auto transition-all cursor-pointer shadow-2xs"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Batalkan
                        </button>
                      ) : (
                        <div className="text-right">
                          {b.status === 'rejected' && b.rejectionReason && (
                            <span className="text-[11px] text-rose-600 font-medium block max-w-xs truncate text-right title={b.rejectionReason}">
                              Alasan: "{b.rejectionReason}"
                            </span>
                          )}
                          {b.status === 'approved' && b.approvedBy && (
                            <span className="text-[11px] text-emerald-600 font-medium block max-w-xs truncate text-right" title={b.approvedBy}>
                              Catatan: "{b.approvedBy}"
                            </span>
                          )}
                          {b.status === 'cancelled' && (
                            <span className="text-[11px] text-slate-400 block italic text-right">
                              Pemesanan Dibatalkan
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation of Cancellation Popover Dialog */}
      {confirmCancelId && (
        <div className="fixed inset-0 z-55 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="bg-rose-50 p-2.5 rounded-full text-rose-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">Batalkan Peminjaman?</h3>
            </div>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin membatalkan peminjaman ruangan ini? Pembatalan bersifat permanen dan slot waktu yang dibebaskan akan kembali tersedia bagi civitas akademika lainnya.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-50">
              <button
                onClick={() => setConfirmCancelId(null)}
                className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Kembali
              </button>
              <button
                id="btn-confirm-cancel-booking"
                onClick={confirmCancellation}
                className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-5 py-2 rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                Ya, Batalkan Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
