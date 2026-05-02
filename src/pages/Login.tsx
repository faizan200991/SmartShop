import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, googleProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, doc, setDoc, serverTimestamp } from '../firebase';
import { LogIn, UserPlus, Globe, Phone, Mail, Lock, Loader2, ArrowLeft, ShoppingCart, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { toast } from 'sonner';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  const handleGoogleLogin = async () => {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Pre-create profile with correct role
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email || '',
          displayName: user.email?.split('@')[0] || 'User',
          isAdmin: user.email === 'zikrullahk96@gmail.com',
          role: role,
          createdAt: serverTimestamp()
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Language Switcher */}
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-100 flex gap-1">
            <button 
              onClick={() => setLanguage('en')}
              className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${language === 'en' ? 'bg-brand text-white' : 'text-slate-400 hover:text-slate-600'}`}
            >
              ENGLISH
            </button>
            <button 
              onClick={() => setLanguage('ms')}
              className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${language === 'ms' ? 'bg-brand text-white' : 'text-slate-400 hover:text-slate-600'}`}
            >
              MALAY
            </button>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] shadow-2xl p-8 border border-slate-100"
        >
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-brand rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-lg rotate-[-10deg]">
              <LogIn size={32} />
            </div>
            <h1 className="text-3xl font-black font-display mb-2">
              {isRegister ? (language === 'en' ? 'Create Account' : 'Daftar Akaun') : (language === 'en' ? 'Welcome Back' : 'Selamat Kembali')}
            </h1>
            <p className="text-slate-400 font-medium">
              {language === 'en' ? 'Sign in to continue shopping' : 'Log masuk untuk mula membeli-belah'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {isRegister && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-8"
              >
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                  {language === 'en' ? 'I want to' : 'Saya ingin'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      role === 'buyer' 
                      ? 'border-brand bg-brand/5 text-brand' 
                      : 'border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    <ShoppingCart size={24} />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {language === 'en' ? 'Buy Stuff' : 'Beli Barang'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      role === 'seller' 
                      ? 'border-brand bg-brand/5 text-brand' 
                      : 'border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    <Store size={24} />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {language === 'en' ? 'Sell Stuff' : 'Jual Barang'}
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleEmailAuth} className="space-y-4 mb-8">
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input 
                  required
                  type="email"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-brand focus:bg-white transition-all outline-none font-medium"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input 
                  required
                  type="password"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-brand focus:bg-white transition-all outline-none font-medium"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs font-bold px-2">{error}</p>}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-brand text-white py-4 rounded-2xl font-black shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : (isRegister ? t.nav.signIn : t.nav.signIn)}
            </button>
          </form>

          <div className="relative mb-8 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <span className="relative px-4 bg-white text-slate-400 text-xs font-black uppercase tracking-widest">
              {language === 'en' ? 'Or continue with' : 'Atau guna'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <button 
              onClick={handleGoogleLogin}
              className="flex items-center justify-center gap-2 p-4 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all shadow-sm group"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5 grayscale group-hover:grayscale-0 transition-all" alt="Google" />
              <span className="text-xs font-black">Google</span>
            </button>
            <button 
              type="button"
              onClick={() => toast.info(language === 'en' ? "Phone login is currently limited to verified partners." : "Log masuk telefon kini terhad kepada rakan kongsi yang disahkan.")}
              className="flex items-center justify-center gap-2 p-4 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all shadow-sm active:scale-95"
            >
              <Phone className="text-brand" size={18} />
              <span className="text-xs font-black">Phone</span>
            </button>
          </div>

          <p className="text-center text-sm font-medium text-slate-400">
            {isRegister ? (language === 'en' ? 'Already have an account?' : 'Sudah ada akaun?') : (language === 'en' ? "Don't have an account?" : 'Belum ada akaun?')}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="ml-2 text-brand font-black hover:underline"
            >
              {isRegister ? (language === 'en' ? 'Sign In' : 'Log Masuk') : (language === 'en' ? 'Register Now' : 'Daftar Sekarang')}
            </button>
          </p>
        </motion.div>

        <button 
          onClick={() => navigate('/')}
          className="mt-8 flex items-center gap-2 text-slate-400 hover:text-brand mx-auto font-black italic text-sm"
        >
          <ArrowLeft size={18} /> {language === 'en' ? 'Back to Shop' : 'Kembali ke Kedai'}
        </button>
      </div>
    </div>
  );
};
