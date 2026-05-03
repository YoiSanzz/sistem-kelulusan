import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, LogIn, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const AdminLoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { loginAsAdmin } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Explicit static credentials check
    if (username === 'ihsan123' && password === 'ihsan123') {
      setTimeout(() => {
        loginAsAdmin(username);
        toast.success("Selamat datang, Admin!");
        setLoading(false);
      }, 800);
    } else {
      toast.error("Username atau Password Admin salah!");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="bg-blue-600 p-4 rounded-3xl shadow-xl shadow-blue-500/20 mb-4">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">ADMIN PANEL ACCESS</h1>
          <p className="text-slate-500 mt-1 font-bold text-[10px] uppercase tracking-[0.2em]">
            Restricted Area • Authentication Required
          </p>
        </div>

        <Card className="bg-slate-800 border-slate-700 shadow-2xl overflow-hidden">
          <CardHeader className="pb-4 border-b border-slate-700/50">
            <CardTitle className="text-lg font-bold text-white">Administrator Login</CardTitle>
            <CardDescription className="text-slate-400 text-xs mt-1">
              Please enter your administrative credentials
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Username</Label>
                <Input 
                  id="username" 
                  placeholder="Admin Username" 
                  className="bg-slate-900 border-slate-700 text-white rounded-xl h-12 px-4 focus:ring-blue-500 font-medium placeholder:text-slate-600" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="bg-slate-900 border-slate-700 text-white rounded-xl h-12 px-4 focus:ring-blue-500 placeholder:text-slate-600" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                />
              </div>
              
              <div className="bg-blue-500/10 p-4 rounded-2xl border border-blue-500/20 flex gap-3 text-[10px] leading-relaxed text-blue-300 font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-blue-400" />
                <p>This session is encrypted. Unauthorized access will be logged by the system.</p>
              </div>

              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-xl shadow-lg transition-all active:scale-[0.98] h-12 mt-2" disabled={loading}>
                <LogIn className="w-4 h-4 mr-2" />
                {loading ? "AUTHENTICATING..." : "LOGIN AS ADMIN"}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="mt-8 text-center">
            <a href="/" className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-400 transition-colors">
                &larr; Back to Student Portal
            </a>
        </div>
      </motion.div>
    </div>
  );
};
