import React, { useState } from 'react';
import { Room, RoomType } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  Check, 
  Building2, 
  Users, 
  MapPin, 
  Sparkles,
  HelpCircle,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminRoomManagerProps {
  rooms: Room[];
  onUpdateRooms: (rooms: Room[]) => void;
  triggerToast: (text: string, type: 'success' | 'info' | 'error') => void;
}

const GRADIENTS = [
  'bg-gradient-to-tr from-indigo-700 via-purple-700 to-pink-600',
  'bg-gradient-to-tr from-emerald-600 via-teal-700 to-cyan-600',
  'bg-gradient-to-tr from-rose-600 via-orange-600 to-amber-500',
  'bg-gradient-to-tr from-blue-700 via-slate-800 to-slate-900',
  'bg-gradient-to-tr from-sky-500 to-indigo-600',
  'bg-gradient-to-tr from-purple-600 to-indigo-700'
];

export default function AdminRoomManager({ rooms, onUpdateRooms, triggerToast }: AdminRoomManagerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deleteConfirmRoomId, setDeleteConfirmRoomId] = useState<string | null>(null);
  const [deleteConfirmRoomName, setDeleteConfirmRoomName] = useState<string>('');

  // Form Fields
  const [name, setName] = useState('');
  const [type, setType] = useState<RoomType>('kelas');
  const [capacity, setCapacity] = useState<number>(40);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [facilities, setFacilities] = useState<string>('');
  const [imageGrad, setImageGrad] = useState(GRADIENTS[0]);
  const [isMaintenance, setIsMaintenance] = useState<boolean>(false);

  const openAddModal = () => {
    setEditingRoom(null);
    setName('');
    setType('kelas');
    setCapacity(40);
    setLocation('');
    setDescription('');
    setFacilities('');
    setImageGrad(GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)]);
    setIsMaintenance(false);
    setIsModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setName(room.name);
    setType(room.type);
    setCapacity(room.capacity);
    setLocation(room.location);
    setDescription(room.description);
    setFacilities(room.facilities.join(', '));
    setImageGrad(room.image);
    setIsMaintenance(room.isMaintenance || false);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string, roomName: string) => {
    setDeleteConfirmRoomId(id);
    setDeleteConfirmRoomName(roomName);
  };

  const confirmDelete = () => {
    if (deleteConfirmRoomId) {
      const nextRooms = rooms.filter(r => r.id !== deleteConfirmRoomId);
      onUpdateRooms(nextRooms);
      triggerToast(`Ruangan "${deleteConfirmRoomName}" berhasil dihapus.`, 'success');
      setDeleteConfirmRoomId(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !location.trim() || !description.trim()) {
      triggerToast('Mohon lengkapi semua field yang wajib diisi!', 'error');
      return;
    }

    const facilitiesArray = facilities
      .split(',')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    if (editingRoom) {
      // Edit mode
      const updatedRooms = rooms.map((room) => {
        if (room.id === editingRoom.id) {
          return {
            ...room,
            name: name.trim(),
            type,
            capacity: Number(capacity),
            location: location.trim(),
            description: description.trim(),
            facilities: facilitiesArray,
            image: imageGrad,
            isMaintenance
          };
        }
        return room;
      });
      onUpdateRooms(updatedRooms);
      triggerToast(`Ruangan "${name}" berhasil diperbarui.`, 'success');
    } else {
      // Create mode
      const newRoom: Room = {
        id: 'room-' + Date.now().toString(),
        name: name.trim(),
        type,
        capacity: Number(capacity),
        location: location.trim(),
        description: description.trim(),
        facilities: facilitiesArray,
        image: imageGrad,
        isMaintenance
      };
      onUpdateRooms([...rooms, newRoom]);
      triggerToast(`Ruangan "${name}" berhasil ditambahkan ke SIRUKA.`, 'success');
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-800">Manajemen Fasilitas & Ruangan</h3>
          <p className="text-xs text-slate-500 font-medium">Tambah, edit, atau hapus aset ruangan kelas, aula, laboratorium, dan ruang rapat kampus.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer shadow-sm hover:shadow transition-all"
        >
          <Plus className="w-4 h-4" />
          Tambah Ruangan Baru
        </button>
      </div>

      <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-wider border-b border-slate-150">
                <th className="py-3 px-4">Nama Ruangan & Deskripsi</th>
                <th className="py-3 px-4">Tipe & Lokasi</th>
                <th className="py-3 px-4">Kapasitas</th>
                <th className="py-3 px-4">Fasilitas Utama</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rooms.map((room) => (
                <tr key={room.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 max-w-sm">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg ${room.image} flex items-center justify-center text-white text-xs font-bold font-mono shadow-3xs shrink-0 mt-0.5`}>
                        {room.type.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{room.name}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{room.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-100 text-slate-700 border border-slate-150">
                        {room.type}
                      </span>
                      {room.isMaintenance && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Maintenance
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500 flex items-center gap-1 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {room.location}
                    </div>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap font-semibold text-slate-700">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{room.capacity} Orang</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 max-w-xs">
                    <div className="flex flex-wrap gap-1">
                      {room.facilities.slice(0, 3).map((f) => (
                        <span key={f} className="text-[10px] bg-blue-50/60 text-blue-700 font-medium px-2 py-0.5 rounded-full border border-blue-100/50">
                          {f}
                        </span>
                      ))}
                      {room.facilities.length > 3 && (
                        <span className="text-[9px] text-slate-400 font-bold bg-slate-100 px-1.5 py-0.5 rounded-full">
                          +{room.facilities.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(room)}
                        className="p-1 px-2.5 rounded-lg border border-slate-200 text-slate-650 hover:bg-slate-50 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Edit Ruangan"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(room.id, room.name)}
                        className="p-1 px-2.5 rounded-lg border border-rose-150 text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Hapus Ruangan"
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

      {/* Modern Dialog Modal to Add/Edit Rooms */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-999 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-100 mt-10 mb-10 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-slate-950 px-6 py-4 flex items-center justify-between text-white border-b border-indigo-900">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-black uppercase tracking-wider">{editingRoom ? 'Edit Data Ruangan' : 'Tambah Ruangan Baru'}</span>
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
                    Nama Ruangan *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Laboratorium Data Science FIK"
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-medium outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Kategori Ruangan
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as RoomType)}
                      className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold outline-none transition-all"
                    >
                      <option value="aula">Aula & Auditorium</option>
                      <option value="laboratorium">Laboratorium Komputer/Sains</option>
                      <option value="kelas">Kelas Kuliah / Teater</option>
                      <option value="rapat">Ruang Rapat / Kolaborasi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Kapasitas Maksimal (Orang) *
                    </label>
                    <input
                      type="number"
                      required
                      min={5}
                      max={1000}
                      value={capacity}
                      onChange={(e) => setCapacity(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Lokasi / Letak Gedung *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Gedung Rektorat Lt. 3 Sayap Barat"
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-medium outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Fasilitas (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={facilities}
                    onChange={(e) => setFacilities(e.target.value)}
                    placeholder="AC, Proyektor, Wi-Fi, Sound System"
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-medium outline-none transition-all"
                  />
                  <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Silakan pisahkan fasilitas dengan karakter tanda koma ","</span>
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Deskripsi Ruangan *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tuliskan spesifikasi ruangan, kegunaan utama, serta regulasi khusus di sini..."
                    className="w-full px-3 py-2 border border-slate-205 focus:border-blue-600 focus:bg-white bg-slate-50 text-slate-800 rounded-xl text-sm font-medium outline-none transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Visual Background Theme
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {GRADIENTS.map((grad) => (
                      <button
                        key={grad}
                        type="button"
                        onClick={() => setImageGrad(grad)}
                        className={`h-10 rounded-lg cursor-pointer ${grad} transition-all relative flex items-center justify-center`}
                      >
                        {imageGrad === grad && (
                          <span className="bg-white/80 p-0.5 rounded-full text-slate-900 border border-white">
                            <Check className="w-3.5 h-3.5 font-bold" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-3 cursor-pointer p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={isMaintenance}
                      onChange={(e) => setIsMaintenance(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <div className="text-sm font-bold text-slate-800">
                        Maintenance Mode
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        Tandai sebagai tidak tersedia sementara untuk perawatan rutin.
                      </div>
                    </div>
                  </label>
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
                    {editingRoom ? 'Simpan Perubahan' : 'Tambahkan Ruangan'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation of Deletion Modal */}
      {deleteConfirmRoomId && (
        <div className="fixed inset-0 z-999 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
              <Trash2 className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-slate-800 text-sm">Hapus Ruangan Kampus</h3>
            </div>
            
            <p className="text-xs text-slate-650 leading-relaxed font-medium">
              Apakah Anda yakin ingin menghapus ruangan <strong className="text-slate-800 font-bold">"{deleteConfirmRoomName}"</strong>? Tindakan ini bersifat permanen dan data ruangan akan dihapus dari SIRUKA.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeleteConfirmRoomId(null)}
                className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                id="btn-confirm-delete-room"
                onClick={confirmDelete}
                className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-5 py-2 rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                Ya, Hapus Ruangan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
