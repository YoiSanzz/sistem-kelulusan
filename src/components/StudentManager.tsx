import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, UserCog } from 'lucide-react';
import { toast } from 'sonner';

export const StudentManager: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingNote, setEditingNote] = useState<{ nisn: string, note: string } | null>(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/students');
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Gagal mengambil data siswa.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleUpdateNote = async () => {
    if (!editingNote) return;
    try {
      const res = await fetch(`/api/graduations/${editingNote.nisn}/note`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: editingNote.note })
      });
      if (res.ok) {
        toast.success("Keterangan siswa diperbarui.");
        setEditingNote(null);
        fetchStudents();
      }
    } catch (error) {
      toast.error("Gagal memperbarui keterangan.");
    }
  };

  const handleEditPassword = async (studentId: string) => {
    const newPassword = prompt("Masukkan password baru untuk siswa ini:");
    if (!newPassword) return;
    
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword })
      });
      if (res.ok) {
        toast.success("Password berhasil diubah.");
        fetchStudents();
      }
    } catch (error) {
      toast.error("Gagal mengubah password.");
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden border border-slate-200">
      <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase tracking-wider text-sm">
          <UserCog className="w-5 h-5 text-blue-600" />
          Manajemen Akun Siswa
        </h3>
        <Button variant="outline" size="sm" onClick={fetchStudents} className="rounded-lg font-bold border-slate-200">REFRESH</Button>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-slate-100 hover:bg-transparent">
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Nama Lengkap</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">NISN</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Tgl Lahir</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Orang Tua</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Status</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Keterangan</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-400 font-medium italic">
                  {loading ? "DATA SEDANG DIMUAT..." : "TIDAK ADA SISWA YANG TERDAFTAR."}
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <TableCell className="font-bold text-slate-700 px-6 py-4">{student.displayName || '-'}</TableCell>
                  <TableCell className="font-mono text-slate-500 px-6 py-4">{student.nisn || '-'}</TableCell>
                  <TableCell className="text-[11px] text-slate-600 px-6 py-4 font-medium uppercase">{student.birthDate || '-'}</TableCell>
                  <TableCell className="text-[11px] text-slate-600 px-6 py-4 font-medium uppercase">{student.parentName || '-'}</TableCell>
                  <TableCell className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      student.status === 'LULUS' 
                        ? 'bg-green-100 text-green-700 border border-green-200' 
                        : 'bg-red-100 text-red-700 border border-red-200'
                    }`}>
                      {student.status || 'BELUM ADA DATA'}
                    </span>
                  </TableCell>
                  <TableCell className="px-6 py-4 max-w-[150px] truncate">
                    <span className="text-[11px] text-slate-500 italic">
                      {student.note || '-'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right px-6 py-4 flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingNote({ nisn: student.nisn, note: student.note || '' })}
                      className="h-9 px-3 text-[10px] font-black uppercase border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl"
                      title="Edit Keterangan Personal"
                    >
                      KET.
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditPassword(student.id)}
                      className="h-9 px-3 text-[10px] font-black uppercase border-slate-200 text-blue-600 hover:bg-blue-50 rounded-xl"
                      title="Ubah Password Siswa"
                    >
                      PW
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal Edit Note */}
      {editingNote && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Edit Keterangan Personal</h3>
              <p className="text-xs font-medium text-slate-500">NISN: {editingNote.nisn}</p>
            </div>
            <div className="p-8">
              <textarea
                value={editingNote.note}
                onChange={(e) => setEditingNote({ ...editingNote, note: e.target.value })}
                className="w-full rounded-2xl bg-slate-50 border-slate-200 p-4 font-medium text-sm focus:ring-2 focus:ring-blue-500 min-h-[150px]"
                placeholder="Misal: Harap hubungi Tata Usaha untuk info lebih lanjut..."
              />
            </div>
            <div className="p-8 bg-slate-50 flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => setEditingNote(null)}
                className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-[10px]"
              >
                Batal
              </Button>
              <Button 
                onClick={handleUpdateNote}
                className="flex-1 rounded-xl h-12 font-black uppercase tracking-widest text-[10px] bg-blue-600 hover:bg-blue-700"
              >
                Simpan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
