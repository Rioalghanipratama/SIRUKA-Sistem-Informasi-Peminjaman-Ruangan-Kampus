export type RoomType = 'aula' | 'laboratorium' | 'kelas' | 'rapat';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
  location: string;
  facilities: string[];
  description: string;
  image: string;
  isMaintenance?: boolean;
}

export type BookingStatus = 'pending_approval' | 'approved' | 'rejected' | 'cancelled';

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  roomType: RoomType;
  userName: string;
  userRole: 'mahasiswa' | 'dosen' | 'admin';
  userIdNumber: string; // NIM for mahasiswa, NIDN for dosen, NIP for admin
  department: string;
  purpose: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  status: BookingStatus;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface UserSession {
  name: string;
  role: 'mahasiswa' | 'dosen' | 'admin';
  idNumber: string;
  department: string;
}
