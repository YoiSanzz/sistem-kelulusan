import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Image, Link } from 'lucide-react';
import { toast } from 'sonner';

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    countdownDate: '',
    logoUrl: '',
    appName: 'SMA Swasta Budi Agung Medan',
    customMessage: '',
    successMessage: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/config');
        if (res.ok) {
          const data = await res.json();
          setSettings({
            countdownDate: data.countdownDate || '',
            logoUrl: data.logoUrl || '',
            appName: data.appName || 'SMA Swasta Budi Agung Medan',
            customMessage: data.customMessage || '',
            successMessage: data.successMessage || ''
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        toast.success("Pengaturan berhasil disimpan.");
      }
    } catch (e) {
      toast.error("Gagal menyimpan pengaturan.");
    }
  };

  return (
    <Card className="rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50 border-b border-slate-200 p-8">
        <CardTitle className="text-slate-800 flex items-center gap-3 font-black uppercase tracking-wider text-sm">
          <Calendar className="w-5 h-5 text-blue-600" />
          Konfigurasi Website
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={saveSettings} className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="appName" className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Nama Instansi Sekolah</Label>
            <Input
              id="appName"
              value={settings.appName}
              onChange={e => setSettings({ ...settings, appName: e.target.value })}
              className="rounded-xl h-12 bg-slate-50 border-slate-200 focus:ring-blue-500 font-bold"
              placeholder="SMA SWASTA BUDI AGUNG MEDAN"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="countdownDate" className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Waktu Buka Pengumuman</Label>
            <Input
              id="countdownDate"
              type="datetime-local"
              value={settings.countdownDate}
              onChange={e => setSettings({ ...settings, countdownDate: e.target.value })}
              className="rounded-xl h-12 bg-slate-50 border-slate-200 focus:ring-blue-500 font-bold"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="logoFile" className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Upload Logo Sekolah</Label>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Input
                  id="logoFile"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setSettings({ ...settings, logoUrl: reader.result as string });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="rounded-xl h-12 bg-slate-50 border-slate-200 focus:ring-blue-500 font-medium pt-2.5"
                />
              </div>
              {settings.logoUrl && (
                <div className="p-4 border-2 border-dashed rounded-2xl bg-white flex flex-col items-center gap-2 shadow-inner relative group">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Pratinjau Logo</p>
                  <img src={settings.logoUrl} alt="Logo Preview" className="h-24 object-contain" />
                  <Button 
                    type="button"
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSettings({...settings, logoUrl: ''})}
                    className="text-[9px] font-black uppercase text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    Hapus Logo
                  </Button>
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-400 italic px-1 mt-1">* Disarankan menggunakan logo transparan (PNG).</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="customMessage" className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Keterangan Tambahan (Tampil setelah login)</Label>
            <textarea
              id="customMessage"
              value={settings.customMessage}
              onChange={e => setSettings({ ...settings, customMessage: e.target.value })}
              className="rounded-xl p-4 bg-slate-50 border-slate-200 focus:ring-blue-500 font-medium min-h-[120px] text-sm"
              placeholder="Contoh: Silahkan ambil surat kelulusan asli di sekolah pada hari Senin pukul 09:00 WIB."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="successMessage" className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Pesan Khusus Siswa Lulus</Label>
            <textarea
              id="successMessage"
              value={settings.successMessage}
              onChange={e => setSettings({ ...settings, successMessage: (e.target as HTMLTextAreaElement).value })}
              className="rounded-xl p-4 bg-slate-50 border-slate-200 focus:ring-blue-500 font-medium min-h-[120px] text-sm"
              placeholder="Contoh: Selamat atas kelulusan Anda! Silahkan datang ke sekolah untuk cap 3 jari pada tgl..."
            />
          </div>
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-7 rounded-xl shadow-xl shadow-blue-100 transition-all active:scale-95 text-xs uppercase tracking-widest">
            SIMPAN KONFIGURASI
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
