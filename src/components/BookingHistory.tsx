import React, { useState } from 'react';
import { Booking, UserSession, RoomType } from '../types';
import { Search, Filter, History, Trash2, Calendar, Clock, AlertTriangle, CheckCircle, XCircle, Ban, ArrowUpRight, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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
  const [selectedPrintBooking, setSelectedPrintBooking] = useState<Booking | null>(null);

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
            <Clock className="w-3.5 h-3.5 animate-pulse" /> Menunggu Persetujuan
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
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-5 space-y-4 print:hidden">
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
            <option value="pending_approval">Menunggu Persetujuan</option>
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
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden print:hidden">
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
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedPrintBooking(b)}
                          className="inline-flex items-center gap-1.5 bg-white hover:bg-blue-50 hover:text-blue-600 text-slate-650 border border-slate-250 hover:border-blue-200 font-bold text-2xs py-1.5 px-3 rounded-lg transition-all cursor-pointer shadow-3xs"
                        >
                          <Printer className="w-3.5 h-3.5 text-blue-500" /> Cetak Detail
                        </button>

                        {/* Let users cancel their active pending/approved items */}
                        {(b.status === 'pending_approval' || b.status === 'approved') && 
                         (activeUser.role === 'admin' || b.userIdNumber === activeUser.idNumber) ? (
                          <button
                            id={`btn-cancel-history-${b.id}`}
                            onClick={() => handleCancelClick(b.id)}
                            className="bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-500 border border-slate-200 hover:border-rose-200 font-semibold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Batalkan
                          </button>
                        ) : (
                          <div className="text-right">
                            {b.status === 'rejected' && b.rejectionReason && (
                              <span className="text-[11px] text-rose-600 font-medium block max-w-xs truncate text-right" title={b.rejectionReason}>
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
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation of Cancellation Popover Dialog */}
      <AnimatePresence>
        {confirmCancelId && (
          <div className="fixed inset-0 z-55 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setConfirmCancelId(null)}
            ></motion.div>

            {/* Dialog Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full overflow-hidden p-6 space-y-4 relative z-10"
            >
              <div className="flex items-center gap-3 text-rose-600">
                <div className="bg-rose-50 p-2.5 rounded-full text-rose-600 animate-pulse">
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
                  className="text-xs font-semibold text-slate-650 bg-white hover:bg-slate-100 border border-slate-200 px-4 py-2 rounded-xl transition-all cursor-pointer shadow-3xs"
                >
                  Kembali
                </button>
                <button
                  id="btn-confirm-cancel-booking"
                  onClick={confirmCancellation}
                  className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  Ya, Batalkan Booking
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print-friendly Booking Ticket Modal */}
      <AnimatePresence>
        {selectedPrintBooking && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 print:p-0 print:absolute print:inset-0">
            {/* Backdrop - hidden on print */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm print:hidden" 
              onClick={() => setSelectedPrintBooking(null)}
            ></motion.div>
            
            {/* Card Container */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative z-10 flex flex-col max-h-[90vh] print:shadow-none print:rounded-none print:w-full print:max-w-none print:max-h-none print:static"
            >
              
              {/* Header - custom styled, different on print */}
              <div className="bg-slate-800 p-5 flex justify-between items-center text-white shrink-0 print:bg-white print:text-slate-900 print:border-b-2 print:border-slate-800 print:px-0">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2 print:text-xl">
                    <Printer className="w-5 h-5 text-blue-400 print:hidden" />
                    TIKET PEMINJAMAN RUANGAN
                  </h2>
                  <p className="text-slate-300 text-2xs mt-0.5 font-medium print:text-slate-500 uppercase tracking-wider font-mono">
                    ID Booking: {selectedPrintBooking.id}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedPrintBooking(null)}
                  className="p-1.5 hover:bg-slate-700 rounded-full transition-colors print:hidden cursor-pointer"
                >
                  <XCircle className="w-5 h-5 text-slate-300" />
                </button>
              </div>

              {/* Ticket Body */}
              <div className="p-6 overflow-y-auto space-y-6 bg-slate-50/50 print:bg-white print:p-0">
                
                {/* Main Status Stamp */}
                <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-4 print:border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Status Pengajuan</span>
                    <span className={`inline-flex items-center gap-1.5 mt-1 text-xs font-extrabold uppercase px-3 py-1 rounded-full border ${
                      selectedPrintBooking.status === 'approved' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 print:bg-white print:text-emerald-800' 
                        : selectedPrintBooking.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-200 print:bg-white print:text-rose-800'
                        : selectedPrintBooking.status === 'cancelled'
                        ? 'bg-slate-50 text-slate-750 border-slate-200 print:bg-white print:text-slate-600'
                        : 'bg-amber-50 text-amber-700 border-amber-200 print:bg-white print:text-amber-800'
                    }`}>
                      {selectedPrintBooking.status === 'approved' && <CheckCircle className="w-3.5 h-3.5" />}
                      {selectedPrintBooking.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                      {selectedPrintBooking.status === 'cancelled' && <Ban className="w-3.5 h-3.5" />}
                      {selectedPrintBooking.status === 'pending_approval' && <Clock className="w-3.5 h-3.5 animate-pulse print:animate-none" />}
                      {selectedPrintBooking.status === 'approved' ? 'Disetujui' : selectedPrintBooking.status === 'rejected' ? 'Ditolak' : selectedPrintBooking.status === 'cancelled' ? 'Dibatalkan' : 'Menunggu Persetujuan'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tanggal Cetak</span>
                    <span className="text-xs font-mono text-slate-700 font-semibold">{new Date().toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                  </div>
                </div>

                {/* Room Information */}
                <div className="space-y-3">
                  <h4 className="text-2xs font-extrabold text-blue-600 uppercase tracking-wider print:text-slate-900 print:font-black">I. INFORMASI RUANGAN</h4>
                  <div className="grid grid-cols-2 gap-4 bg-white border border-slate-100 rounded-xl p-4 shadow-3xs print:border-none print:shadow-none print:p-0 print:grid-cols-1 print:gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Nama Ruangan</span>
                      <p className="text-sm font-bold text-slate-800">{selectedPrintBooking.roomName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Tipe Ruangan</span>
                      <p className="text-sm font-bold text-slate-800 uppercase">{selectedPrintBooking.roomType}</p>
                    </div>
                  </div>
                </div>

                {/* Schedule Information */}
                <div className="space-y-3">
                  <h4 className="text-2xs font-extrabold text-blue-600 uppercase tracking-wider print:text-slate-900 print:font-black">II. WAKTU PEMINJAMAN</h4>
                  <div className="grid grid-cols-2 gap-4 bg-white border border-slate-100 rounded-xl p-4 shadow-3xs print:border-none print:shadow-none print:p-0 print:grid-cols-1 print:gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Tanggal</span>
                      <p className="text-sm font-bold text-slate-800">{selectedPrintBooking.date}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Waktu / Jam</span>
                      <p className="text-sm font-bold text-slate-800">{selectedPrintBooking.startTime} - {selectedPrintBooking.endTime}</p>
                    </div>
                  </div>
                </div>

                {/* User / Requestor Info */}
                <div className="space-y-3">
                  <h4 className="text-2xs font-extrabold text-blue-600 uppercase tracking-wider print:text-slate-900 print:font-black">III. IDENTITAS PEMINJAM</h4>
                  <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-3xs space-y-3 print:border-none print:shadow-none print:p-0 print:space-y-2">
                    <div className="grid grid-cols-2 gap-2 print:grid-cols-1">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Nama Lengkap</span>
                        <p className="text-xs font-bold text-slate-800">{selectedPrintBooking.userName}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">NIM / NIDN / NIP</span>
                        <p className="text-xs font-mono font-bold text-slate-800">{selectedPrintBooking.userIdNumber}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 print:grid-cols-1">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Peran Civitas</span>
                        <p className="text-xs font-bold text-slate-800 uppercase">{selectedPrintBooking.userRole}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Instansi / Departemen</span>
                        <p className="text-xs font-bold text-slate-800">{selectedPrintBooking.department}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Purpose / Notes */}
                <div className="space-y-3">
                  <h4 className="text-2xs font-extrabold text-blue-600 uppercase tracking-wider print:text-slate-900 print:font-black">IV. TUJUAN & KETERANGAN</h4>
                  <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-3xs space-y-2 print:border-none print:shadow-none print:p-0">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Tujuan Penggunaan</span>
                      <p className="text-xs text-slate-700 italic leading-relaxed font-medium">"{selectedPrintBooking.purpose}"</p>
                    </div>
                    {selectedPrintBooking.approvedBy && (
                      <div className="pt-2 border-t border-slate-100 print:border-slate-300">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Catatan Persetujuan</span>
                        <p className="text-xs text-emerald-700 font-semibold">"{selectedPrintBooking.approvedBy}"</p>
                      </div>
                    )}
                    {selectedPrintBooking.rejectionReason && (
                      <div className="pt-2 border-t border-slate-100 print:border-slate-300">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Alasan Penolakan</span>
                        <p className="text-xs text-rose-700 font-semibold">"{selectedPrintBooking.rejectionReason}"</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer info/disclaimer */}
                <div className="text-center pt-4 border-t border-dashed border-slate-200 print:border-slate-800">
                  <p className="text-[9px] text-slate-400 font-medium uppercase tracking-wider">
                    SIRUKA - Sistem Informasi Peminjaman Ruangan Kampus
                  </p>
                  <p className="text-[8px] text-slate-400 mt-0.5">
                    Dokumen ini sah dikeluarkan secara sistem dan digunakan sebagai bukti otentik akses masuk ruangan.
                  </p>
                </div>

              </div>

              {/* Footer Controls Actions - hidden on print */}
              <div className="bg-slate-50 p-4 border-t border-slate-100 flex items-center justify-end gap-2 print:hidden shrink-0">
                <button
                  onClick={() => setSelectedPrintBooking(null)}
                  className="text-xs font-semibold text-slate-650 bg-white hover:bg-slate-100 border border-slate-200 px-4 py-2 rounded-xl transition-all cursor-pointer shadow-3xs"
                >
                  Tutup
                </button>
                <button
                  onClick={() => window.print()}
                  className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Printer className="w-4 h-4" /> Cetak Tiket
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
