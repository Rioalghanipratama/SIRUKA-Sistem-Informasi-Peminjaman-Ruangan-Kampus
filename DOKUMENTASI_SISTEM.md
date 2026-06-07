# DOKUMENTASI DAN DESAIN SISTEM - SIRUKA (Sistem Informasi Peminjaman Ruangan Kampus)

Dokumen ini berisi penjelasan komprehensif terkait rancangan, desain, proses bisnis, dan dokumentasi UML untuk platform SIRUKA yang telah dikembangkan secara lengkap.

---

## 1. Gambaran / Deskripsi Sistem
**SIRUKA (Sistem Informasi Peminjaman Ruangan Kampus)** adalah sebuah platform berbasis web yang dirancang untuk mendigitalisasi, memantau, dan mempermudah proses administrasi peminjaman ruangan di lingkungan perguruan tinggi atau kampus. 

Sistem ini menyelesaikan masalah birokrasi manual dengan menyediakan alur kerja (workflow) persetujuan secara berjenjang serta menyajikan informasi ketersediaan ruangan (`occupancy`) secara real-time.

**Fitur - Fitur Utama:**
- **Manajemen Peran (Role-Based Access):** Akses fungsional berbeda untuk tingkatan Mahasiswa, Dosen, dan Administrator.
- **Direktori & Status Ruangan Real-time:** Menampilkan daftar ruangan lengkap berserta kapasitas, fasilitas, persentase keterisian hari ini, dan peta denah lokasi ruangan.
- **Sistem Notifikasi Real-time:** Memberitahukan status pengajuan (disetujui/ditolak) secara langsung melalui lonceng notifikasi di header.
- **Pengajuan & Persetujuan Berjenjang:** Mahasiswa memerlukan persetujuan dosen sebelum diproses oleh admin. Dosen dapat langsung diproses oleh admin.
- **Manajemen Master Data:** Administrator dapat menambah/menghapus ruangan dan pengguna (dosen/admin).
- **Laporan & Analytics:** Admin dapat melihat grafik utilisation ruangan dan mengekspor log laporan berformat CSV.
- **Dark Mode:** Dukungan tema visual gelap/terang adaptif untuk kenyamanan operasional.

---

## 2. Rancangan Sistem Arsitektur
Sistem dirancang mengimplementasikan konsep Single Page Application (SPA) reaktif:
- **Frontend & UI Framework:** Menggunakan **React.js (TypeScript)** dan alat build **Vite**. Antarmuka dirancang konsisten responsif  menggunakan utilitas framework **Tailwind CSS**.
- **State Management & Persistence:** Menyimpan status aplikasi (katalog *rooms*, log *bookings*, data *users*) secara lokal menggunakan `useState`. Data disinkronkan ke **LocalStorage** browser untuk bertindak sebagai *Local Database* (simulasi persistence) sehingga state tetap tersimpan meski sesi ditutup/di-refresh.

---

## 3. Rancangan Antarmuka (Interface Design)
Berikut ini kami susun **6 (enam) rancangan antarmuka fungsional utama** yang menyusun tampilan menyeluruh dari sistem informasi ini:

### 1. Global Topbar & Sistem Navigasi
Panel header yang melayang (sticky) dan tersedia di segala halaman. Antarmuka ini menampung informasi sesi login aktif pengguna, tombol kendali *Logout*, ikon tombol *Dark Mode*, dan sistem notifikasi peringatan (lonceng) saat ada perubahan status persetujuan yang disajikan dalam panel *dropdown*.

### 2. Dashboard Katalog Ruangan (Room Cards)
Sebuah antarmuka navigasi utama berbentuk tata letak kisi (*grid layout*) responsif. Menampilkan kotak "kartu" setiap ruangan lengkap beserta metadata ruangan (gambar fisik hero, jenis, kapasitas minimum-maksimum), serta indikator kemajuan (progress bar) persentase harian keterisian ruangan.

### 3. Timeline Visual Jadwal Ruangan
Antarmuka berupa lini waktu horizontal (*schedule timeframe*) interaktif. Antarmuka ini berguna merangkum jadwal kosong dan ketersediaan waktu sebuah ruang yang akan dipesan guna mencegah benturan / tabrakan *booking* *conflict* secara visual warna (Merah = Terisi, dan Hijau/Kosong = Tersedia). 

### 4. Pusat Persetujuan (Approval Center Dashboard)
Antarmuka tekhusus bagi peran `Dosen` maupun `Administrator` yang berwujud tabel manajemen tugas harian. Di antarmuka ini, setiap persetujuan (*review*) dapat dianalisis (alasan/tujuan mahasiswa meminjam), kemudian Dosen/Admin berhak mengeklik tombol setujui (Ceklis) maupun penolakan pengajuan di mana mereka diharuskan mengisi *feedback* atau alasan penolakan.

### 5. Dialog Pemetaan Dinamis (Floor Map Overlay Node)
Modal Box (dialog mengambang) berfokus interaksi spasial yang menampilkan denah peta lantai 2D abstrak dari suatu gedung universitas. Antarmuka visual ini merangkum dan mengarahkan indikator lokasi titik (*dot map*) dari fisik suatu ruangan (Contoh: Menunjuk sayap utara lantai 2) guna membantu aktor mahasiswa bernavigasi langsung.

### 6. Dasbor Eksekutif & Laporan Analitik (Admin Dashboard Reports)
Modul antarmuka yang menampilkan sajian data metrik/KPI ringkas melalui panel *dashboard status bar graphs*. Panel ini menyajikan metrik berapa total mahasiswa mengajukan, distribusi presentase per departemen (fakultas), rasio utilisasi ruangan, hingga menyediakan *button* "Ekspor Laporan" ke basis lembar kerja tabel berbentuk CSV.

---

## 4. Model Desain (UML)
Berikut ini adalah **6 (enam) model arsitektur sistem menggunakan bahasa pemodelan kesatuan (UML)** untuk mendasari alur interaksi terangkum:

### A. Use Case Diagram
Mendemonstrasikan aktivitas secara konseptual antara Aktor pengguna fungsionalitas di lingkup makro aplikasi.
```mermaid
flowchart LR
    M([Mahasiswa])
    D([Dosen])
    A([Administrator])

    subgraph SIRUKA
        UC1(Mengelola & Mencari Ruangan)
        UC2(Mengajukan Pemesanan)
        UC3(Melihat Peta & Timeline)
        UC4(Melakukan Validasi Reviewing)
        UC5(Manajemen Master User/Room)
        UC6(Akses Laporan Analytic)
    end

    M --> UC1
    M --> UC2
    M --> UC3

    D --> UC1
    D --> UC2
    D --> UC3
    D --> UC4

    A --> UC3
    A --> UC4
    A --> UC5
    A --> UC6
```

### B. Activity Diagram
Menavigasikan langkah per langkah (*flow logic*) prosedural pengajuan peminjaman ruangan.
```mermaid
flowchart TD
    Start([Pengguna Login]) --> Form[Mengisi Form Peminjaman & Tujuan Waktu]
    Form --> Submit(Kirim Pengajuan Booking)
    
    Submit --> CekRole{Tingkat Aktor?}
    
    CekRole -- Mahasiswa --> DosenReview[Status: Menunggu Review Dosen]
    CekRole -- Dosen --> AdminReview[Status: Menunggu Review Admin]

    DosenReview --> KeputusanDosen{Dosen Setuju?}
    KeputusanDosen -- Tidak Menerima --> Tolak[Status Terupdate: Ditolak Dosen] --> End([Tuntas & Beritahu User])
    KeputusanDosen -- Ya --> AdminReview

    AdminReview --> KeputusanAdmin{Admin Setuju?}
    KeputusanAdmin -- Ya --> Setuju[Status: Disetujui (Terjadwal Penuh)]
    KeputusanAdmin -- Tidak Menerima --> TolakD[Status Terupdate: Ditolak Admin]

    Setuju --> Notif[Sistem Lonceng Terpanggil / Alert User]
    TolakD --> Notif
    Notif --> End
```

### C. Sequence Diagram
Visualisasi proses dan pengembalian waktu urutan pesan ketika komponen sistem mencetak transaksi Peminjaman baru.
```mermaid
sequenceDiagram
    actor M as Mahasiswa (User)
    participant UI as Browser / React UI
    participant C as Component State
    participant LS as Browser LocalStorage

    M->>UI: Input Form Kriteria & Pilih Ruang Kelas
    M->>UI: Tekan Simpan "Ajukan"
    UI->>C: handleBookRoom(Detail Peminjaman)
    C->>C: Assign Uniq ID Hash, Kalkulasi Jadwal
    C->>LS: Item 'book_room_queue' di-insert ke DB Lokal
    LS-->>C: Object status 200 (Success)
    C->>UI: Render Toast "Pemesanan berhasil direkam"
    UI-->>M: Dialog Ditutup & Memperbarui status lonceng notifikasi Header.
```

### D. Class Diagram (Data Entities)
Model tipe objek statis TypeScript yang menghubungkan relasi referensial dari tipe-tipe data dalam berkas `src/types.ts`.
```mermaid
classDiagram
    class UserSession {
        +String id_hash
        +String full_name
        +String user_role
        +String unique_id_number
    }

    class Room {
        +String roomId
        +String title
        +RoomTypeEnum buildType
        +Number max_capacity
        +String block_location
        +Boolean isCurrentlyMaintenance
        +String[] facilitiesTag
    }

    class Booking {
        +String sequenceID
        +String reference_roomId
        +String pic_userName
        +String pic_department
        +Date target_date
        +String start_hour_span
        +BookingStatusType state_approval
        +String? cancellationReason
    }

    Room "1" -- "0..*" Booking : Dipesan sebagai fasilitas
    UserSession "1" -- "0..*" Booking : Merupakan aktor penikmat
```

### E. State Machine Diagram (Statechart)
Grafik perpindahan dan siklus wujud konkrit sebuah `Pemesanan` / tiket persetujuan ruangan dalam modul State.
```mermaid
stateDiagram-v2
    [*] --> PendingApproval : Created (Mahasiswa Input)
    
    PendingApproval --> Approved : Validasi Dosen => OK \n Validasi Admin => OK
    PendingApproval --> Rejected : Validasi Dosen/Admin => Ditolak
    PendingApproval --> Cancelled : Pemohon membatalkan sepihak

    Approved --> [*] : Event Terlaksana (Selesai)
    Rejected --> [*] : Tutup Siklus (Archived)
    Cancelled --> [*] : Tutup Siklus (Archived)
```

### F. Component Diagram
Tatanan modularisasi paket dari modul-modul User Interface komponen di dalam React yang menyusun SIRUKA.
```mermaid
graph TD
    App[Root Component/App.tsx]
    StateProvider[(Local React State \n & Storage Hooks)]
    
    App <--> StateProvider
    App --> LP[LoginScreen.tsx]
    App --> Hdr[Global Header + Notifications]
    
    App --> RC[RoomCard.tsx]
    RC --> BM[BookingModal.tsx]
    RC --> MM[MapModal.tsx / Denah]
    
    App --> AC[ApprovalCenter.tsx]
    App --> HC[BookingHistory.tsx]
    App --> AR[AdminReports.tsx]
    App --> ST[ScheduleTimeline.tsx]
```
