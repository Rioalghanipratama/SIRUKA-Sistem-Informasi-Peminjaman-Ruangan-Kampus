/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Room, Booking, UserSession, RoomType } from './types';
import { INITIAL_ROOMS, ACTIVE_DEPARTMENTS } from './data';
import RoomCard from './components/RoomCard';
import BookingModal from './components/BookingModal';
import ApprovalCenter from './components/ApprovalCenter';
import BookingHistory from './components/BookingHistory';
import ScheduleTimeline from './components/ScheduleTimeline';
import LoginScreen from './components/LoginScreen';
import AdminRoomManager from './components/AdminRoomManager';
import AdminUserManager from './components/AdminUserManager';
import AdminReports from './components/AdminReports';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Calendar, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  Users, 
  ChevronRight, 
  Search, 
  Plus, 
  UserSquare2, 
  LayoutDashboard, 
  LogOut, 
  Bell, 
  Info,
  CalendarRange,
  Inbox,
  AlertTriangle,
  History,
  Sparkles,
  HelpCircle,
  Cpu,
  BarChart3,
  Filter,
  Check,
  Moon,
  Sun,
  X,
  Loader2
} from 'lucide-react';

export default function App() {
  // Database States
  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('siperum_rooms');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_ROOMS;
      }
    }
    return INITIAL_ROOMS;
  });
  
  const handleUpdateRooms = (updatedRooms: Room[]) => {
    setRooms(updatedRooms);
    localStorage.setItem('siperum_rooms', JSON.stringify(updatedRooms));
  };
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeUser, setActiveUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('siperum_logged_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  
  // Dashboard Core Navigation Page Tab State
  const [activeTab, setActiveTab] = useState<'rooms' | 'schedule' | 'approvals' | 'history' | 'manage_rooms' | 'manage_users' | 'reports'>('rooms');
  
  // UI states
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('siperum_theme') === 'dark';
  });
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<Room | null>(null);
  const [roomScheduleFilter, setRoomScheduleFilter] = useState<string>('');
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [filterMinCapacity, setFilterMinCapacity] = useState<number | ''>('');
  const [filterFacilities, setFilterFacilities] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [lastViewedNotifications, setLastViewedNotifications] = useState<number>(() => {
    return parseInt(localStorage.getItem('siperum_notif_viewed') || '0', 10);
  });
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      const now = Date.now();
      setLastViewedNotifications(now);
      localStorage.setItem('siperum_notif_viewed', now.toString());
    }
  };

  const userNotifications = activeUser ? bookings
    .filter(b => b.userIdNumber === activeUser.idNumber && (b.status === 'approved' || b.status === 'rejected'))
    .sort((a, b) => {
      const timeA = new Date(a.approvedAt || a.createdAt).getTime();
      const timeB = new Date(b.approvedAt || b.createdAt).getTime();
      return timeB - timeA;
    }) : [];

  const unreadNotificationsCount = userNotifications.filter(n => {
    const time = new Date(n.approvedAt || n.createdAt).getTime();
    return time > lastViewedNotifications;
  }).length;

  // Helper to calculate today's occupancy percentage
  const getDailyOccupancyPercent = (roomId: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayBookingsCount = bookings.filter(b => b.roomId === roomId && b.date === todayStr && b.status === 'approved').length;
    // We assume 7 time slots per day based on TIME_SLOTS definition
    const percent = (todayBookingsCount / 7) * 100;
    return Math.min(100, Math.max(0, percent));
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('siperum_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('siperum_theme', 'light');
    }
  }, [isDarkMode]);

  // Initialize and load data from LocalStorage
  useEffect(() => {
    const savedBookings = localStorage.getItem('siperum_bookings');
    if (savedBookings) {
      try {
        setBookings(JSON.parse(savedBookings));
      } catch (e) {
        console.error('Failed to parse saved bookings', e);
        initializeSampleBookings();
      }
    } else {
      initializeSampleBookings();
    }
  }, []);

  // Auto switch tab if user role changes or is loaded to prevent illegal tabs
  useEffect(() => {
    if (activeUser) {
      if (activeUser.role === 'admin') {
        if (!['approvals', 'manage_rooms', 'manage_users', 'reports'].includes(activeTab)) {
          setActiveTab('approvals');
        }
      } else if (activeUser.role === 'mahasiswa') {
        if (!['rooms', 'history'].includes(activeTab)) {
          setActiveTab('rooms');
        }
      } else if (activeUser.role === 'dosen') {
        if (!['rooms', 'schedule', 'history'].includes(activeTab)) {
          setActiveTab('rooms');
        }
      }
    }
  }, [activeUser, activeTab]);

  // Sync to local storage
  const saveAndSyncBookings = (updatedBookings: Booking[]) => {
    setBookings(updatedBookings);
    localStorage.setItem('siperum_bookings', JSON.stringify(updatedBookings));
  };

  const initializeSampleBookings = () => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const sampleBookings: Booking[] = [
      {
        id: 'b-sample-1',
        roomId: 'room-aula-utama',
        roomName: 'Aula Utama Auditorium Ganesha',
        roomType: 'aula',
        userName: 'Rio Alghani Pratama',
        userRole: 'mahasiswa',
        userIdNumber: '220401010045',
        department: 'HIMA Informatika',
        purpose: 'Kuliah Umum & Talkshow Artificial Intelligence bersama Google Developer Expert',
        date: today,
        startTime: '09:30',
        endTime: '11:30',
        status: 'approved',
        createdAt: new Date().toISOString(),
        approvedBy: 'Disetujui oleh Hendra Wijaya, S.Kom. (Sarpras). Rekomendasi: Gunakan genset cadangan.',
        approvedAt: new Date().toISOString()
      },
      {
        id: 'b-sample-2',
        roomId: 'room-lab-komputer',
        roomName: 'Laboratorium Komputer Terpadu (FIK)',
        roomType: 'laboratorium',
        userName: 'Prof. Dr. Elizabeth Retno, M.T.',
        userRole: 'dosen',
        userIdNumber: '0412057802',
        department: 'Fakultas Ilmu Komputer',
        purpose: 'Praktikum Ujian Tengah Semester (UTS) Pemrograman Web Lanjut',
        date: today,
        startTime: '07:30',
        endTime: '09:30',
        status: 'approved',
        createdAt: new Date().toISOString(),
        approvedBy: 'Disetujui otomatis untuk dosen penanggung jawab praktikum.',
        approvedAt: new Date().toISOString()
      },
      {
        id: 'b-sample-3',
        roomId: 'room-kelas-teater',
        roomName: 'Ruang Kuliah Teater GKB 201',
        roomType: 'kelas',
        userName: 'Siti Rahmawati',
        userRole: 'mahasiswa',
        userIdNumber: '220401010188',
        department: 'Sastra Inggris',
        purpose: 'Latihan Teater Bahasa Inggris untuk Kompetisi Nasional',
        date: tomorrow,
        startTime: '13:30',
        endTime: '15:30',
        status: 'pending_approval',
        createdAt: new Date().toISOString()
      },
      {
        id: 'b-sample-4',
        roomId: 'room-rapat-senat',
        roomName: 'Ruang Rapat Eksekutif Senat',
        roomType: 'rapat',
        userName: 'Dekanat FIK',
        userRole: 'dosen',
        userIdNumber: '0412057802',
        department: 'Senat Akademik',
        purpose: 'Rapat Sinkronisasi Kurikulum Kampus Merdeka Fakultas',
        date: tomorrow,
        startTime: '09:30',
        endTime: '11:30',
        status: 'pending_approval',
        createdAt: new Date().toISOString()
      },
      {
        id: 'b-sample-5',
        roomId: 'room-lab-bahasa',
        roomName: 'Laboratorium Bahasa & Multimedia',
        roomType: 'laboratorium',
        userName: 'Rivaldo Kurnianto',
        userRole: 'mahasiswa',
        userIdNumber: '220401010999',
        department: 'UKM Esport Campus',
        purpose: 'Turnamen internal Mobile Legends Bang Bang',
        date: yesterday,
        startTime: '15:30',
        endTime: '17:30',
        status: 'rejected',
        createdAt: new Date().toISOString(),
        rejectionReason: 'Fasilitas laboratorium bahasa hanya dikhususkan untuk perkuliahan bahasa asing dan ujian kompetensi digital terkait.'
      }
    ];

    saveAndSyncBookings(sampleBookings);
  };

  const triggerToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Sign out Event Handler
  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      setActiveUser(null);
      localStorage.removeItem('siperum_logged_user');
      triggerToast('Anda telah keluar dari akun.', 'info');
      setIsLoggingOut(false);
    }, 500);
  };

  // Sign in Event Handler
  const handleLogin = (session: UserSession) => {
    setActiveUser(session);
    if (session.role === 'admin') {
      setActiveTab('approvals');
    } else {
      setActiveTab('rooms');
    }
    localStorage.setItem('siperum_logged_user', JSON.stringify(session));
    triggerToast(`Berhasil masuk sebagai ${session.name}!`, 'success');
  };

  // Submit Booking handler
  const handleBookingSubmit = (data: {
    room: Room;
    date: string;
    timeSlot: string;
    purpose: string;
    department: string;
  }) => {
    const [start, end] = data.timeSlot.split(' - ');
    
    const newBooking: Booking = {
      id: 'booking-' + Date.now().toString(),
      roomId: data.room.id,
      roomName: data.room.name,
      roomType: data.room.type,
      userName: activeUser.name,
      userRole: activeUser.role,
      userIdNumber: activeUser.idNumber,
      department: data.department,
      purpose: data.purpose,
      date: data.date,
      startTime: start,
      endTime: end,
      status: 'pending_approval', // Need Dosen/Admin review
      createdAt: new Date().toISOString()
    };

    const nextBookings = [newBooking, ...bookings];
    saveAndSyncBookings(nextBookings);
    triggerToast(`Pengajuan booking untuk ${data.room.name} berhasil terkirim! Status menunggu review Sarpras/Dosen.`, 'success');
  };

  // Approve Peminjaman action
  const handleApproveBooking = (id: string, notes?: string) => {
    const updated = bookings.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          status: 'approved' as const,
          approvedBy: notes || `Disetujui oleh ${activeUser.name}`,
          approvedAt: new Date().toISOString()
        };
      }
      return b;
    });
    saveAndSyncBookings(updated);
    triggerToast('Peminjaman ruangan berhasil SIAP disetujui.', 'success');
  };

  // Reject Peminjaman action
  const handleRejectBooking = (id: string, reason: string) => {
    const updated = bookings.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          status: 'rejected' as const,
          rejectionReason: reason,
          approvedBy: `Ditolak oleh ${activeUser.name}`
        };
      }
      return b;
    });
    saveAndSyncBookings(updated);
    triggerToast('Peminjaman ruangan ditolak dengan alasan.', 'error');
  };

  // Cancel booking action (can be dismissed by student themselves or admin)
  const handleCancelBooking = (id: string) => {
    const updated = bookings.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          status: 'cancelled' as const
        };
      }
      return b;
    });
    saveAndSyncBookings(updated);
    triggerToast('Booking ruangan berhasil dibatalkan.', 'info');
  };

  // Check metrics based on current role (admin views all, other roles view only their own bookings)
  const relevantBookings = activeUser?.role === 'admin' 
    ? bookings 
    : bookings.filter(b => b.userIdNumber === activeUser?.idNumber);

  const pendingCount = relevantBookings.filter(b => b.status === 'pending_approval').length;
  const approvedCount = relevantBookings.filter(b => b.status === 'approved').length;

  // Filter the rooms based on inputs
  const filteredRooms = rooms.filter(room => {
    // Capacity filter
    if (filterMinCapacity !== '' && room.capacity < filterMinCapacity) {
      return false;
    }
    // Facilities filter
    for (const reqFac of filterFacilities) {
      const hasFac = room.facilities.some(f => f.toLowerCase().includes(reqFac.toLowerCase()));
      if (!hasFac) return false;
    }
    return true;
  });

  const handleQuickBookFromSchedule = (room: Room, date: string, slot: string) => {
    setSelectedRoomForBooking(room);
  };

  const handleViewScheduleFromRoom = (room: Room) => {
    setRoomScheduleFilter(room.id);
    setActiveTab('schedule');
  };

  // Rekomendasi Ruangan Cerdas (Smart Room Recommendation)
  const calculateRecommendations = () => {
    if (!activeUser || activeUser.role === 'admin') return [];
    
    // get user's past approved bookings
    const pastBookings = bookings.filter(b => b.userIdNumber === activeUser.idNumber && b.status === 'approved');
    if (pastBookings.length === 0) return [];
    
    // Count frequency of rooms
    const roomFreq: Record<string, number> = {};
    let totalCap = 0;
    
    pastBookings.forEach(b => {
      roomFreq[b.roomId] = (roomFreq[b.roomId] || 0) + 1;
      const r = rooms.find(room => room.id === b.roomId);
      if (r) totalCap += r.capacity;
    });
    
    const avgCapacity = pastBookings.length > 0 ? Math.round(totalCap / pastBookings.length) : 0;
    
    // 1. Most frequently booked room
    const favoriteRoomId = Object.keys(roomFreq).sort((a, b) => roomFreq[b] - roomFreq[a])[0];
    const favoriteRoom = rooms.find(r => r.id === favoriteRoomId);
    
    // 2. Rooms with capacity close to their average preference, excluding the favorite one and maintenance rooms
    const capacityBasedFavs = rooms
      .filter(r => r.id !== favoriteRoomId && !r.isMaintenance)
      .sort((a, b) => Math.abs(a.capacity - avgCapacity) - Math.abs(b.capacity - avgCapacity));
      
    const recommendations: Room[] = [];
    if (favoriteRoom && !favoriteRoom.isMaintenance) recommendations.push(favoriteRoom);
    if (capacityBasedFavs[0]) recommendations.push(capacityBasedFavs[0]);
    if (capacityBasedFavs[1]) recommendations.push(capacityBasedFavs[1]);
    
    return recommendations.slice(0, 3);
  };
  
  const recommendedRooms = calculateRecommendations();

  if (!activeUser) {
    return (
      <>
        {/* Dynamic Action Toast Alert Notifications */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-5 left-1/2 -translate-x-1/2 z-999 shadow-lg max-w-md w-full px-4 rounded-xl flex items-center p-3 gap-3 bg-white border border-slate-100"
            >
              <div className={`p-1.5 rounded-full shrink-0 ${
                notification.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                notification.type === 'error' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'
              }`}>
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-slate-700 flex-1">{notification.text}</div>
            </motion.div>
          )}
        </AnimatePresence>
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div id="siperum-main-layout" className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      
      {/* Dynamic Action Toast Alert Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-999 shadow-lg max-w-md w-full px-4 rounded-xl flex items-center p-3 gap-3 bg-white border border-slate-100"
          >
            <div className={`p-1.5 rounded-full shrink-0 ${
              notification.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
              notification.type === 'error' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'
            }`}>
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="text-xs font-semibold text-slate-700 flex-1">{notification.text}</div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* Main Beautiful Header Navigation */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 px-4 lg:px-8 py-3.5 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 items-center justify-between">
          
          {/* Logo Brand Brand Identity */}
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-100/60">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-widest font-black text-blue-600 block leading-tight">Sistem Informasi Peminjaman Ruangan Kampus</span>
              <h1 className="text-lg font-black text-slate-900 flex items-center gap-1.5 leading-tight">
                SIRUKA <span className="text-[9px] font-extrabold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md border border-blue-100">v1.2</span>
              </h1>
            </div>
          </div>

          {/* User profile & Log Out button */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={handleToggleNotifications}
                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors shadow-2xs relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 max-h-[400px] overflow-y-auto bg-white rounded-2xl shadow-xl border border-slate-100 z-50 flex flex-col">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50 sticky top-0 z-10 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 text-sm">Notifikasi</h3>
                    {unreadNotificationsCount > 0 && (
                      <span className="text-xs text-blue-600 font-semibold cursor-pointer hover:underline" onClick={handleToggleNotifications}>Tandai dibaca</span>
                    )}
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {userNotifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 text-xs">Belum ada notifikasi validasi peminjaman.</div>
                    ) : (
                      <div className="divide-y divide-slate-50">
                        {userNotifications.slice(0, 20).map(n => (
                          <div key={n.id} className="p-4 hover:bg-slate-50 transition-colors flex gap-3 items-start">
                            <div className={`p-1.5 rounded-full shrink-0 ${n.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                              {n.status === 'approved' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="text-xs text-slate-800 leading-snug">
                                <span className="font-bold">Peminjaman anda untuk {n.roomName}</span> telah <span className="font-bold">{n.status === 'approved' ? 'Disetujui' : 'Ditolak'}</span>.
                              </p>
                              {n.status === 'rejected' && n.rejectionReason && (
                                <p className="text-[10px] text-rose-600 mt-1 italic">Alasan: {n.rejectionReason}</p>
                              )}
                              <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {new Date(n.approvedAt || n.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors shadow-2xs"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-150 p-1.5 pl-3 rounded-xl shrink-0 flex-1 sm:flex-initial justify-between sm:justify-start">
              <div className="text-slate-400 p-1 hidden sm:block">
                <UserSquare2 className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left py-0.5 pr-2">
                <div className="text-xs font-bold text-slate-800 leading-tight">{activeUser.name}</div>
                <div className="text-[9px] uppercase tracking-wider font-extrabold text-blue-600 leading-none mt-0.5">{activeUser.role}</div>
              </div>
              <button
                id="logout-btn"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-250 text-slate-650 hover:text-rose-600 py-1.5 px-3 rounded-lg text-2xs font-bold transition-all duration-300 hover:scale-105 hover:shadow-md cursor-pointer shadow-3xs disabled:opacity-50 disabled:pointer-events-none"
              >
                {isLoggingOut ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                {isLoggingOut ? 'Mengeluarkan...' : 'Keluar'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Welcome banner panel identifying the active user context */}
      <section className="bg-slate-900 text-white py-6 px-4 lg:px-8 border-b border-indigo-900/60 relative overflow-hidden shrink-0 print:hidden">
        <div className="absolute inset-0 bg-radial-at-t from-indigo-950 via-slate-900 to-slate-950"></div>
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider block">Sistem Informasi Peminjaman Ruangan</span>
            <h2 className="text-lg md:text-xl font-bold tracking-tight">Selamat Datang, {activeUser.name}</h2>
            <div className="text-slate-400 text-xs flex flex-wrap items-center gap-2">
              {activeUser.role === 'mahasiswa' && (
                <>
                  <span>Program Studi: <strong className="text-white font-medium">{activeUser.department}</strong></span>
                  <span>•</span>
                </>
              )}
              <span>Identitas ID: <strong className="text-white font-mono">{activeUser.idNumber}</strong></span>
            </div>
          </div>

          {/* Secondary stats overview in banner */}
          <div className="flex flex-wrap items-center gap-3 md:gap-5">
            <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-center backdrop-blur-xs min-w-[100px]">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Disetujui</span>
              <span className="text-base md:text-lg font-extrabold text-emerald-400">{approvedCount} Disetujui</span>
            </div>
            
            <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-center backdrop-blur-xs min-w-[100px]">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Antrean Persetujuan</span>
              <span className="text-base md:text-lg font-extrabold text-amber-400">
                {pendingCount} Menunggu
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main app container section */}
      <main className="max-w-7xl mx-auto w-full px-4 lg:px-8 py-8 flex-1 flex flex-col gap-8">
        
        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap items-center border-b border-slate-200 gap-1.5 pb-0.5 select-none print:hidden">
          {activeUser.role !== 'admin' ? (
            <>
              <button
                id="tab-btn-rooms"
                onClick={() => setActiveTab('rooms')}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'rooms' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-550 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Pesan Ruangan</span>
              </button>

              {activeUser.role !== 'mahasiswa' && (
                <button
                  id="tab-btn-schedule"
                  onClick={() => setActiveTab('schedule')}
                  className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'schedule' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-550 hover:text-slate-800'
                  }`}
                >
                  <CalendarRange className="w-4 h-4" />
                  <span>Jadwal Ruangan</span>
                </button>
              )}

              <button
                id="tab-btn-history"
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'history' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-550 hover:text-slate-800'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Riwayat & Peminjaman Saya</span>
              </button>
            </>
          ) : (
            <>
              <button
                id="tab-btn-approvals"
                onClick={() => setActiveTab('approvals')}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer relative whitespace-nowrap ${
                  activeTab === 'approvals' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-550 hover:text-slate-800'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                <span>Persetujuan Booking</span>
                {pendingCount > 0 && (
                  <span className="bg-amber-500 text-white text-[9px] font-black rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
                    {pendingCount}
                  </span>
                )}
              </button>

              <button
                id="tab-btn-manage-rooms"
                onClick={() => setActiveTab('manage_rooms')}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'manage_rooms' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-550 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Kelola Ruangan</span>
              </button>

              <button
                id="tab-btn-manage-users"
                onClick={() => setActiveTab('manage_users')}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'manage_users' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-550 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Kelola Pengguna</span>
              </button>

              <button
                id="tab-btn-reports"
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'reports' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-550 hover:text-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Laporan & Statistik</span>
              </button>
            </>
          )}
        </div>

        {/* Tab Content Display Area */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* Tab: ROOMS LISTING */}
              {activeTab === 'rooms' && (
                <div className="space-y-6">
                  {/* Visual Instruction Guide for Users */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 text-slate-700 text-xs rounded-2xl p-5 border border-indigo-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-bold text-indigo-900 text-sm flex items-center gap-1.5">
                        <Inbox className="w-4 h-4" /> Alur Cepat Peminjaman Ruangan
                      </div>
                      <p className="max-w-2xl text-slate-650 font-medium">
                        Cukup temukan ruangan ideal (Aula, Lab, Kelas, atau Ruang Rapat), klik **Pesan Ruang**, tentukan tanggal serta jam slot waktu kosong, isi keperluan dan kirimkan proposal.
                      </p>
                    </div>
                    {activeUser.role !== 'admin' && (
                      <span className="bg-amber-100 text-amber-800 font-bold px-3 py-1.5 rounded-xl border border-amber-200 block text-xs shrink-0 select-none">
                        ⚠️ Butuh Persetujuan Admin
                      </span>
                    )}
                  </div>

                  {/* Smart Room Recommendations */}
                  {recommendedRooms.length > 0 && (
                    <div className="bg-sky-50 border border-sky-100 rounded-2xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Sparkles className="w-24 h-24 text-sky-600" />
                      </div>
                      <div className="relative z-10 flex flex-col items-start gap-4">
                        <div>
                          <h3 className="text-sm font-bold text-sky-900 mb-1 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-sky-600" />
                            Rekomendasi Ruangan Cerdas
                          </h3>
                          <p className="text-xs text-sky-700 max-w-xl">
                            Berdasarkan riwayat peminjaman Anda sebelumnya dan kebutuhan kapasitas ruangan yang sering digunakan.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full mt-2">
                          {recommendedRooms.map((room) => (
                            <RoomCard
                              key={room.id}
                              room={room}
                              activeRole={activeUser.role}
                              dailyOccupancyPercent={getDailyOccupancyPercent(room.id)}
                              bookings={bookings}
                              onBook={setSelectedRoomForBooking}
                              onViewSchedule={handleViewScheduleFromRoom}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Advanced Filter Section */}
                  <div className="bg-white px-5 py-4 border border-slate-200 rounded-xl flex flex-col md:flex-row gap-6 mb-2">
                    {/* Capacity Filter */}
                    <div className="w-full md:w-1/3">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Kapasitas Minimal (Orang)
                      </label>
                      <div className="relative">
                        <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="number" 
                          min="1"
                          placeholder="Min. orang..."
                          value={filterMinCapacity}
                          onChange={(e) => setFilterMinCapacity(e.target.value ? parseInt(e.target.value) : '')}
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 rounded-lg text-sm outline-none transition-all shadow-2xs"
                        />
                      </div>
                    </div>
                    {/* Facility Filter */}
                    <div className="flex-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                        <Filter className="w-3.5 h-3.5" /> Fasilitas Pendukung Ruangan
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        {['AC', 'Proyektor', 'Sound System'].map(fac => {
                          const isChecked = filterFacilities.includes(fac);
                          const descriptions: Record<string, string> = {
                            'AC': 'Pendingin ruangan (Air Conditioner) untuk menjaga suhu ruangan tetap sejuk dan nyaman selama kegiatan berlangsung.',
                            'Proyektor': 'Layar dan proyektor multimedia modern untuk mendukung presentasi visual, seminar, atau perkuliahan.',
                            'Sound System': 'Sistem pengeras suara terintegrasi dan mikrofon nirkabel/kabel untuk kualitas audio yang jernih.'
                          };
                          return (
                            <motion.label 
                              key={fac} 
                              whileHover={{ scale: 1.03, y: -1 }}
                              whileTap={{ scale: 0.97, y: 0 }}
                              transition={{ type: "spring", stiffness: 400, damping: 15 }}
                              className={`relative flex items-center gap-2 cursor-pointer group px-3 py-1.5 rounded-lg border transition-all duration-300 select-none ${
                                isChecked 
                                  ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-xs' 
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-white'
                              }`}
                            >
                              {/* Tooltip Deskripsi Fasilitas */}
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-56 bg-slate-900/95 backdrop-blur-xs text-white text-[10px] leading-relaxed p-3 rounded-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300 shadow-md text-center z-50">
                                <span className="font-extrabold text-blue-400 block mb-1 uppercase tracking-wider text-[9px]">{fac}</span>
                                <p className="font-medium text-slate-200">{descriptions[fac]}</p>
                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/95"></div>
                              </div>

                              <div className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center border transition-all duration-300 relative overflow-hidden ${
                                isChecked ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300 group-hover:border-blue-400'
                              }`}>
                                <AnimatePresence>
                                  {isChecked && (
                                    <motion.div
                                      initial={{ scale: 0, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      exit={{ scale: 0, opacity: 0 }}
                                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                                      className="absolute inset-0 flex items-center justify-center bg-blue-600"
                                    >
                                      <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                              <span className="text-xs font-bold transition-colors duration-300">{fac}</span>
                              <input 
                                type="checkbox" 
                                className="hidden"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) setFilterFacilities([...filterFacilities, fac]);
                                  else setFilterFacilities(filterFacilities.filter(f => f !== fac));
                                }}
                              />
                            </motion.label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {filteredRooms.length === 0 ? (
                    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center flex flex-col items-center justify-center">
                      <Filter className="w-8 h-8 text-slate-300 mb-3" />
                      <h3 className="text-sm font-bold text-slate-700">Tidak ada ruangan ditemukan</h3>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm">Sesuaikan filter pencarian kapasitas atau fasilitas Anda untuk melihat lebih banyak ruangan.</p>
                      <button 
                        onClick={() => { setFilterMinCapacity(''); setFilterFacilities([]); }}
                        className="mt-4 px-4 py-2 border border-slate-200 bg-white hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-700 transition-colors"
                      >
                        Reset Filter
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredRooms.map((room) => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          activeRole={activeUser.role}
                          dailyOccupancyPercent={getDailyOccupancyPercent(room.id)}
                          bookings={bookings}
                          onBook={setSelectedRoomForBooking}
                          onViewSchedule={handleViewScheduleFromRoom}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: SCHEDULE GRID */}
              {activeTab === 'schedule' && (
                <ScheduleTimeline
                  rooms={rooms}
                  bookings={bookings}
                  defaultRoomId={roomScheduleFilter || undefined}
                  onQuickBook={(room, date, slot) => {
                    setSelectedRoomForBooking(room);
                  }}
                />
              )}

              {/* Tab: APPROVAL CENTER REVIEW */}
              {activeTab === 'approvals' && activeUser.role === 'admin' && (
                <ApprovalCenter
                  bookings={bookings}
                  activeUser={activeUser}
                  onApprove={handleApproveBooking}
                  onReject={handleRejectBooking}
                />
              )}

              {/* Tab: KELOLA DATA RUANGAN */}
              {activeTab === 'manage_rooms' && activeUser.role === 'admin' && (
                <AdminRoomManager
                  rooms={rooms}
                  onUpdateRooms={handleUpdateRooms}
                  triggerToast={triggerToast}
                />
              )}

              {/* Tab: KELOLA PENGGUNA */}
              {activeTab === 'manage_users' && activeUser.role === 'admin' && (
                <AdminUserManager
                  triggerToast={triggerToast}
                />
              )}

              {/* Tab: MELIHAT LAPORAN */}
              {activeTab === 'reports' && activeUser.role === 'admin' && (
                <AdminReports
                  bookings={bookings}
                  rooms={rooms}
                />
              )}

              {/* Tab: LOGGING HISTORY & CANCELLATION */}
              {activeTab === 'history' && (
                <BookingHistory
                  bookings={bookings}
                  activeUser={activeUser}
                  onCancelBooking={handleCancelBooking}
                />
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Booking Form Overlay Modal Dialog Wrapper */}
      <BookingModal
        isOpen={selectedRoomForBooking !== null}
        onClose={() => setSelectedRoomForBooking(null)}
        room={selectedRoomForBooking}
        activeUser={activeUser}
        existingBookings={bookings}
        onSubmitBooking={handleBookingSubmit}
      />

      {/* Global Minimalistic Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 px-4 md:px-8 mt-12 text-slate-400 select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2026 SIRUKA (Sistem Informasi Peminjaman Ruangan Kampus). Universitas Modern Mandiri.</p>
          <div className="flex items-center gap-4 text-[11px] font-medium text-slate-400">
            <span>Biro Administrasi Umum & Sarpras</span>
            <span>•</span>
            <span>Support Center (Gedung Rektorat Lt. 1)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
