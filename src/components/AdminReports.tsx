import React from 'react';
import { Booking, Room } from '../types';
import { 
  BarChart3, 
  TrendingUp, 
  Building2, 
  Sparkles, 
  Activity, 
  Calendar, 
  CheckCircle, 
  XSquare, 
  AlertCircle,
  Users,
  Download,
  Printer
} from 'lucide-react';

interface AdminReportsProps {
  bookings: Booking[];
  rooms: Room[];
}

export default function AdminReports({ bookings, rooms }: AdminReportsProps) {
  // Compute Key Stats
  const total = bookings.length;
  const approved = bookings.filter((b) => b.status === 'approved').length;
  const pending = bookings.filter((b) => b.status === 'pending_approval').length;
  const rejected = bookings.filter((b) => b.status === 'rejected').length;
  const cancelled = bookings.filter((b) => b.status === 'cancelled').length;

  const approvedPercent = total > 0 ? Math.round((approved / total) * 100) : 0;
  const pendingPercent = total > 0 ? Math.round((pending / total) * 100) : 0;
  const rejectedPercent = total > 0 ? Math.round((rejected / total) * 100) : 0;

  // Compute room popularity / frequency
  const roomFrequency: Record<string, number> = {};
  rooms.forEach((r) => { roomFrequency[r.name] = 0; });
  bookings.forEach((b) => {
    if (roomFrequency[b.roomName] !== undefined) {
      roomFrequency[b.roomName]++;
    } else {
      roomFrequency[b.roomName] = 1;
    }
  });

  const sortedRoomStats = Object.entries(roomFrequency)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  // Compute bookings by Department
  const deptFrequency: Record<string, number> = {};
  bookings.forEach((b) => {
    deptFrequency[b.department] = (deptFrequency[b.department] || 0) + 1;
  });
  const sortedDeptStats = Object.entries(deptFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // Maximum count for percentage calculation
  const maxRoomBookings = Math.max(...sortedRoomStats.map((r) => r.count), 1);
  const maxDeptBookings = Math.max(...sortedDeptStats.map((d) => d.count), 1);

  const exportToCSV = () => {
    // Basic CSV generation for booking logs
    const headers = [
      'ID Booking', 'Ruangan', 'Tanggal', 'Waktu Mulai', 'Waktu Selesai',
      'Pemohon', 'NIM/NIP', 'Departemen', 'Tujuan', 'Status'
    ].join(',');

    const rows = bookings.map(b => {
      // Escape commas and quotes
      const sanitize = (text: string) => `"${text.replace(/"/g, '""')}"`;
      return [
        b.id,
        sanitize(b.roomName),
        b.date,
        b.startTime,
        b.endTime,
        sanitize(b.userName),
        b.userIdNumber,
        sanitize(b.department || ''),
        sanitize(b.purpose),
        b.status
      ].join(',');
    });

    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `laporan_peminjaman_ruangan_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Print-only Header Cover */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-6 mb-8 text-center">
        <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Laporan & Analisis Statistik SIRUKA</h1>
        <p className="text-xs text-slate-500 font-bold mt-1.5 uppercase tracking-wider">Sistem Informasi Peminjaman Ruangan Kampus</p>
        <div className="mt-4 flex justify-between items-center text-2xs text-slate-600 font-mono">
          <span>Dicetak oleh: Administrator SIRUKA ({new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })})</span>
          <span>Status Sistem: Aktif (Realtime)</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h3 className="text-lg font-black text-slate-800">Laporan & Analisis Statistik SIRUKA</h3>
          <p className="text-xs text-slate-500 font-medium">Informasi real-time utilisasi ruangan, distribusi departemen pengaju, serta persentase status persetujuan.</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Laporan
          </button>
        </div>
      </div>

      {/* KPI Metrics Dashboard Cards row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-3xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Pengajuan</span>
            <span className="text-xl font-black text-slate-800 leading-none">{total} <span className="text-xs font-semibold text-slate-400">Proposal</span></span>
          </div>
        </div>

        <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-3xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Disetujui</span>
            <span className="text-xl font-black text-slate-855 leading-none">{approved} <span className="text-xs font-semibold text-emerald-500">({approvedPercent}%)</span></span>
          </div>
        </div>

        <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-3xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <AlertCircle className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Menunggu Persetujuan</span>
            <span className="text-xl font-black text-slate-800 leading-none">{pending} <span className="text-xs font-semibold text-amber-500">({pendingPercent}%)</span></span>
          </div>
        </div>

        <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-3xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
            <XSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Ditolak / Batal</span>
            <span className="text-xl font-black text-slate-800 leading-none">{rejected + cancelled} <span className="text-xs font-semibold text-rose-500">({rejectedPercent}%)</span></span>
          </div>
        </div>
      </div>

      {/* Main Graph Distribution Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Occupancy and popular rooms histogram chart */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-600" />
              Frekuensi Penggunaan Ruangan
            </h4>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">Realtime</span>
          </div>

          <div className="space-y-4 pt-2">
            {sortedRoomStats.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 font-medium">Belum ada data pengajuan ruangan.</div>
            ) : (
              sortedRoomStats.map((room) => {
                const pct = Math.round((room.count / maxRoomBookings) * 100);
                return (
                  <div key={room.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-750 line-clamp-1">{room.name}</span>
                      <span className="font-mono font-bold text-slate-900">{room.count}x Booking</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                        style={{ width: `${pct || 4}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top Demands by Department and status bar distribution */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-2xs space-y-6">
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-650" />
              5 Program Studi Paling Aktif Meminjam
            </h4>

            <div className="space-y-3.5 pt-1">
              {sortedDeptStats.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 font-medium">Belum ada pengaju terdaftar.</div>
              ) : (
                sortedDeptStats.map((dept) => {
                  const pct = Math.round((dept.count / maxDeptBookings) * 100);
                  return (
                    <div key={dept.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{dept.name}</span>
                        <span className="text-[11px] font-mono font-bold text-indigo-600">{dept.count} Kali</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                          style={{ width: `${pct || 5}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Analisis Keberhasilan Proposal</h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-emerald-50 rounded-xl p-2.5 border border-emerald-100">
                <span className="text-[10px] text-slate-400 font-black block leading-none">APPROVED</span>
                <span className="text-base font-black text-emerald-700 leading-none mt-1.5 block">{approvedPercent}%</span>
              </div>
              <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-100">
                <span className="text-[10px] text-slate-400 font-black block leading-none">PENDING</span>
                <span className="text-base font-black text-amber-700 leading-none mt-1.5 block">{pendingPercent}%</span>
              </div>
              <div className="bg-rose-50 rounded-xl p-2.5 border border-rose-100">
                <span className="text-[10px] text-slate-400 font-black block leading-none">REJECTED</span>
                <span className="text-base font-black text-rose-700 leading-none mt-1.5 block">{rejectedPercent}%</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
