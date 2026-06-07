import React, { useState } from 'react';
import { UserSession } from '../types';
import { 
  Users, 
  UserPlus, 
  MapPin, 
  Trash2, 
  Edit3, 
  X, 
  Check, 
  KeyRound, 
  ShieldCheck, 
  GraduationCap, 
  UserCheck 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminUserManagerProps {
  triggerToast: (text: string, type: 'success' | 'info' | 'error') => void;
}

// Seeded active campus user dataset inside initial memory
interface CampusUser {
  id: string;
  name: string;
  role: 'mahasiswa' | 'dosen' | 'admin';
  idNumber: string;
  department: string;
  username: string;
}

const INITIAL_CAMPUS_USERS: CampusUser[] = [
  {
    id: 'usr-1',
    name: 'Rio Alghani Pratama',
    role: 'mahasiswa',
    idNumber: '220401010045',
    department: 'Informatika',
    username: 'Rio Alghani Pratama'
  },
  {
    id: 'usr-2',
    name: 'Prof. Dr. Elizabeth Retno, M.T.',
    role: 'dosen',
    idNumber: '0412057802',
    department: '',
    username: 'Elizabeth Retno'
  },
  {
    id: 'usr-3',
    name: 'Hendra Wijaya, S.Kom.',
    role: 'admin',
    idNumber: '198804152015031003',
    department: '',
    username: 'Hendra Wijaya'
  },
  {
    id: 'usr-4',
    name: 'Siti Rahmawati',
    role: 'mahasiswa',
    idNumber: '220401010188',
    department: 'Sastra Inggris',
    username: 'Siti Rahmawati'
  },
  {
    id: 'usr-5',
    name: 'Rivaldo Kurnianto',
    role: 'mahasiswa',
    idNumber: '220401010999',
    department: 'Teknik Elektro',
    username: 'Rivaldo Kurnianto'
  },
  {
    id: 'usr-6',
    name: 'Prof. Dr. Ir. Gunawan M.T.',
    role: 'dosen',
    idNumber: '0412058810',
    department: '',
    username: 'Gunawan'
  }
];

export default function AdminUserManager({ triggerToast }: AdminUserManagerProps) {
  const [users, setUsers] = useState<CampusUser[]>(() => {
    const saved = localStorage.getItem('siperum_campus_users');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return INITIAL_CAMPUS_USERS; }
    }
    return INITIAL_CAMPUS_USERS;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<CampusUser | null>(null);
  const [deleteConfirmUserId, setDeleteConfirmUserId] = useState<string | null>(null);
  const [deleteConfirmUserName, setDeleteConfirmUserName] = useState<string>('');

  // Form Fields
  const [name, setName] = useState('');
  const [role, setRole] = useState<'mahasiswa' | 'dosen' | 'admin'>('mahasiswa');
  const [idNumber, setIdNumber] = useState('');
  const [department, setDepartment] = useState('');

  const syncUsers = (nextUsers: CampusUser[]) => {
    setUsers(nextUsers);
    localStorage.setItem('siperum_campus_users', JSON.stringify(nextUsers));
  };

  const openAddModal = () => {
    setEditingUser(null);
    setName('');
    setRole('mahasiswa');
    setIdNumber('');
    setDepartment('');
    setIsModalOpen(true);
  };

  const openEditModal = (user: CampusUser) => {
    setEditingUser(user);
    setName(user.name);
    setRole(user.role);
    setIdNumber(user.idNumber);
    setDepartment(user.department);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string, userName: string) => {
    if (id === 'usr-3' || userName.includes('Hendra Wijaya')) {
      triggerToast('Aktor Admin Utama (Hendra Wijaya, S.Kom.) tidak boleh dihapus!', 'error');
      return;
    }

    setDeleteConfirmUserId(id);
    setDeleteConfirmUserName(userName);
  };

  const confirmDelete = () => {
    if (deleteConfirmUserId) {
      const next = users.filter(u => u.id !== deleteConfirmUserId);
      syncUsers(next);
      triggerToast(`Pengguna "${deleteConfirmUserName}" berhasil dihapus.`, 'success');
      setDeleteConfirmUserId(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !idNumber.trim() || (role === 'mahasiswa' && !department.trim())) {
      triggerToast('Mohon lengkapi semua field yang wajib diisi!', 'error');
      return;
    }

    const finalDepartment = role === 'mahasiswa' ? department.trim() : '';

    if (editingUser) {
      const updated = users.map((u) => {
        if (u.id === editingUser.id) {
          return {
            ...u,
            name: name.trim(),
            role,
            idNumber: idNumber.trim(),
            department: finalDepartment,
            username: name.trim()
          };
        }
        return u;
      });
      syncUsers(updated);
      triggerToast(`Pengguna "${name}" berhasil diperbarui.`, 'success');
    } else {
      const newUser: CampusUser = {
        id: 'usr-' + Date.now().toString(),
        name: name.trim(),
        role,
        idNumber: idNumber.trim(),
        department: finalDepartment,
        username: name.trim()
      };
      syncUsers([...users, newUser]);
      triggerToast(`Pengguna "${name}" berhasil terdaftar di basis data SIRUKA.`, 'success');
    }

    setIsModalOpen(false);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'dosen':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-800">Manajemen Pengguna & Hak Akses</h3>
          <p className="text-xs text-slate-500 font-medium">Lihat, tambahkan, serta kelola peran (Role) dari mahasiswa, dosen, atau pengurus sarana prasarana.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer shadow-sm hover:shadow transition-all"
        >
          <UserPlus className="w-4 h-4" />
          Daftarkan Pengguna Baru
        </button>
      </div>

      <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-wider border-b border-slate-150">
                <th className="py-3 px-4">Nama Pengguna</th>
                <th className="py-3 px-4">Hak Akses / Peran</th>
                <th className="py-3 px-4">Nomor Identitas (NIM/NIDN/NIP)</th>
                <th className="py-3 px-4">Program Studi / Fakultas</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-slate-900 text-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs border border-slate-200">
                        {u.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div>{u.name}</div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">user: {u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap font-mono text-slate-600 font-medium">
                    {u.idNumber}
                  </td>
                  <td className="py-4 px-4 text-slate-500 font-medium font-medium">
                    {u.role === 'mahasiswa' ? u.department : '-'}
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(u)}
                        className="p-1 px-2.5 rounded-lg border border-slate-200 text-slate-650 hover:bg-slate-50 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(u.id, u.name)}
                        className="p-1 px-2.5 rounded-lg border border-rose-150 text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modern Dialog Modal to Add/Edit Users */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-999 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-100 mt-10 mb-10 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-slate-950 px-6 py-4 flex items-center justify-between text-white border-b border-indigo-900">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-black uppercase tracking-wider">{editingUser ? 'Edit Akun Pengguna' : 'Daftarkan Pengguna Baru'}</span>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form body */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Nama Pengguna Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Rio Alghani Pratama"
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-medium outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Hak Akses / Role Sistem
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold outline-none transition-all"
                  >
                    <option value="mahasiswa">Mahasiswa (Hanya Pinjam & Cek Riwayat)</option>
                    <option value="dosen">Dosen (Mengajukan, Riwayat & Jadwal)</option>
                    <option value="admin">Administrator Kampus (Kelola Total)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Nomor Induk Identitas (NIM/NIDN/NIP) *
                  </label>
                  <input
                    type="text"
                    required
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="Contoh: 220401010045"
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-mono font-medium outline-none transition-all"
                  />
                </div>

                {role === 'mahasiswa' && (
                  <div>
                    <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Program Studi *
                    </label>
                    <input
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Contoh: Informatika"
                      className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-medium outline-none transition-all"
                    />
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-[11px] text-blue-700 font-medium">
                  Informasi: Default password akun pengguna baru disesuaikan dengan peran, misalnya "mahasiswa1" untuk Mahasiswa, atau "dosen1" untuk Dosen.
                </div>

                {/* Footer action buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 hover:shadow-xs rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    {editingUser ? 'Simpan' : 'Daftarkan Pengguna'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation of Deletion Modal */}
      {deleteConfirmUserId && (
        <div className="fixed inset-0 z-999 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
              <Trash2 className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-slate-800 text-sm">Hapus Akun Pengguna</h3>
            </div>
            
            <p className="text-xs text-slate-650 leading-relaxed font-medium">
              Apakah Anda yakin ingin menghapus pengguna <strong className="text-slate-800 font-bold">"{deleteConfirmUserName}"</strong> dari sistem? Tindakan ini bersifat permanen dan seluruh data akses pengguna ini akan dihapus dari SIRUKA.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeleteConfirmUserId(null)}
                className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                id="btn-confirm-delete-user"
                onClick={confirmDelete}
                className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-5 py-2 rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                Ya, Hapus Pengguna
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
