import { Room } from './types';

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'room-aula-utama',
    name: 'Aula Utama Auditorium Ganesha',
    type: 'aula',
    capacity: 500,
    location: 'Gedung Rektorat, Lantai 3',
    facilities: [
      'Sound System Profesional',
      'Proyektor Laser 4K',
      'AC Central',
      'Panggung Utama',
      '500 Kursi Lipat',
      'Ruang Ganti (Backstage)',
      'High-speed Wi-Fi'
    ],
    description: 'Aula serbaguna berkapasitas besar yang dirancang untuk seminar nasional, wisuda, kuliah umum bergengsi, konser kampus, serta pameran seni skala besar.',
    image: 'bg-gradient-to-tr from-indigo-700 via-purple-700 to-pink-600'
  },
  {
    id: 'room-lab-komputer',
    name: 'Laboratorium Komputer Terpadu (FIK)',
    type: 'laboratorium',
    capacity: 40,
    location: 'Gedung Fakultas Ilmu Komputer, Lantai 2',
    facilities: [
      '40 PC High-End (i7, RTX 3060, 32GB RAM)',
      'Proyektor HD',
      'Full AC',
      'Koneksi LAN & Fiber Optic 200 Mbps',
      'Interactive Smart Board',
      'UPS Backup'
    ],
    description: 'Laboratorium komputer spesifikasi tinggi yang diperuntukkan bagi kegiatan praktikum pemrograman, kecerdasan buatan, desain grafis, animasi, dan ujian berbasis komputer.',
    image: 'bg-gradient-to-tr from-emerald-600 via-teal-700 to-cyan-600'
  },
  {
    id: 'room-lab-bahasa',
    name: 'Laboratorium Bahasa & Multimedia',
    type: 'laboratorium',
    capacity: 30,
    location: 'Gedung Pusat Bahasa, Lantai 1',
    facilities: [
      '30 Unit Audio Headset Headphone',
      'Console Master Dosen',
      'AC',
      'Sistem Perekam Suara',
      'Proyektor Pintar'
    ],
    description: 'Laboratorium interaktif khusus yang dirancang untuk mendukung pelatihan bahasa asing, ujian kemampuan bahasa (TOEFL/IELTS), dan presentasi multimedia.',
    image: 'bg-gradient-to-tr from-teal-500 to-emerald-600'
  },
  {
    id: 'room-kelas-teater',
    name: 'Ruang Kuliah Teater GKB 201',
    type: 'kelas',
    capacity: 80,
    location: 'Gedung Kuliah Bersama, Lantai 2',
    facilities: [
      'Kursi Kuliah Berundak (Teater)',
      'Sistem Proyektor Ganda',
      'Sound System Kelas Terintegrasi',
      'AC Central',
      'Papan Tulis Whiteboard 4 Meter',
      'Wi-Fi Publik'
    ],
    description: 'Ruang kelas multimedia berstruktur teater yang ideal untuk pelaksanaan kuliah umum fakultas, presentasi skripsi/tesis terbuka, serta forum diskusi mahasiswa.',
    image: 'bg-gradient-to-tr from-rose-600 via-orange-600 to-amber-500'
  },
  {
    id: 'room-kelas-reguler',
    name: 'Ruang Kelas Reguler B.102',
    type: 'kelas',
    capacity: 40,
    location: 'Gedung B, Lantai 1',
    facilities: [
      '40 Meja & Kursi Fleksibel (Mudah Diatur)',
      'Proyektor LCD',
      '2 Unit AC Split',
      'Papan Tulis Whiteboard',
      'Wi-Fi Kampus'
    ],
    description: 'Ruang kelas standar yang nyaman, sejuk, dan terang untuk aktivitas akademik harian, perkuliahan reguler, bimbingan akademik, maupun rapat internal kepanitiaan.',
    image: 'bg-gradient-to-tr from-amber-500 to-yellow-600'
  },
  {
    id: 'room-rapat-senat',
    name: 'Ruang Rapat Eksekutif Senat',
    type: 'rapat',
    capacity: 25,
    location: 'Gedung Rektorat, Lantai 2',
    facilities: [
      'Meja Oval Kayu Jati Besar',
      '25 Kursi Ergonomis Eksekutif',
      'Layar TV LED 65 inci Sharp',
      'System Delegate Microphone per Peserta',
      'Full AC',
      'Mini Pantry'
    ],
    description: 'Ruang rapat formal dan eksklusif yang tenang, khusus disediakan untuk rapat pimpinan universitas, sidang senat akademik, penandatanganan MoU, atau rapat dosen penting.',
    image: 'bg-gradient-to-tr from-blue-700 via-slate-800 to-slate-900'
  },
  {
    id: 'room-rapat-hima',
    name: 'Ruang Rapat & Kolaborasi Student Center',
    type: 'rapat',
    capacity: 15,
    location: 'Gedung Student Union, Lantai 1',
    facilities: [
      'Smart TV 50 inci untuk Cast',
      'Whiteboard Kaca Pintar',
      'Sofa Diskusi Santai',
      'AC Split',
      'Colokan Listrik Terintegrasi',
      'Papan Pengumuman'
    ],
    description: 'Ruang kolaborasi kreatif yang cocok digunakan oleh Himpunan Mahasiswa (HIMA), Badan Eksekutif Mahasiswa (BEM), atau Unit Kegiatan Mahasiswa (UKM) untuk koordinasi program kerja.',
    image: 'bg-gradient-to-tr from-sky-500 to-indigo-600'
  }
];

export const TIME_SLOTS = [
  '07:30 - 09:30',
  '09:30 - 11:30',
  '11:30 - 13:30',
  '13:30 - 15:30',
  '15:30 - 17:30',
  '17:30 - 19:30',
  '19:30 - 21:30'
];

export const ACTIVE_DEPARTMENTS = [
  'Informatika',
  'Sistem Informasi',
  'Teknik Elektro',
  'Sastra Inggris',
  'Manajemen',
  'Akuntansi',
  'Fakultas Hukum',
  'Fakultas Kedokteran'
];
