import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db, collection, addDoc, serverTimestamp, storage, ref, uploadBytes, getDownloadURL, handleFirestoreError, OperationType } from '../firebase';
import { Upload, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { toast } from 'sonner';

export const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user, loading: loadingAuth } = useAuth();
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    phone: '',
    address: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  useEffect(() => {
    if (!loadingAuth && !user) {
      navigate('/login');
    }
  }, [user, loadingAuth, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!file) {
      toast.error(language === 'en' ? "Please upload payment proof (receipt)." : "Sila muat naik bukti pembayaran (resit).");
      return;
    }

    setLoading(true);
    try {
      // 1. Upload file
      const storageRef = ref(storage, `payments/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      // 2. Create order
      const sellerIds = Array.from(new Set(items.map(item => item.sellerId).filter(Boolean))) as string[];
      
      const orderData = {
        userId: user.uid,
        customerName: formData.name,
        phone: formData.phone,
        address: formData.address,
        items,
        sellerIds,
        totalAmount: totalPrice,
        paymentProofUrl: downloadURL,
        status: 'Pending',
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      setSuccess(true);
      clearCart();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-emerald-100 text-emerald-600 rounded-[40px] w-32 h-32 flex items-center justify-center mx-auto mb-10 shadow-xl shadow-emerald-200"
        >
          <CheckCircle size={64} />
        </motion.div>
        <h2 className="text-4xl font-black mb-6 font-display leading-tight">{t.checkout.successTitle}</h2>
        <p className="text-slate-400 mb-12 text-lg font-medium leading-relaxed">{t.checkout.successSub}</p>
        <button 
          onClick={() => navigate('/orders')}
          className="bg-brand text-white px-12 py-5 rounded-[24px] font-black text-lg shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all transform hover:scale-[1.02]"
        >
          {t.checkout.track}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate('/cart')}
        className="flex items-center gap-3 text-slate-400 hover:text-brand mb-10 transition-colors font-bold group"
      >
        <div className="bg-slate-50 p-2 rounded-xl group-hover:bg-brand-light group-hover:text-brand transition-colors">
          <ArrowLeft size={22} />
        </div> 
        {t.checkout.back}
      </button>
      
      <h1 className="text-5xl font-black mb-12 font-display text-slate-900">{t.checkout.title}</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-12">
          <section className="space-y-8 bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300">{t.checkout.shippingInfo}</h2>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-black text-slate-700 ml-1">{t.checkout.fullName}</label>
                <input 
                  required
                  type="text" 
                  placeholder="E.g. Ali bin Abu"
                  className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-[24px] focus:ring-2 focus:ring-brand focus:bg-white transition-all outline-none font-medium text-slate-700"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-black text-slate-700 ml-1">{t.checkout.phone}</label>
                <input 
                  required
                  type="tel" 
                  placeholder="012-3456789"
                  className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-[24px] focus:ring-2 focus:ring-brand focus:bg-white transition-all outline-none font-medium text-slate-700"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-black text-slate-700 ml-1">{t.checkout.address}</label>
                <textarea 
                  required
                  rows={4}
                  placeholder={t.home.searchPlaceholder}
                  className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-[24px] focus:ring-2 focus:ring-brand focus:bg-white transition-all outline-none font-medium text-slate-700 resize-none"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300 mb-6">{t.checkout.paymentProof}</h2>
            <div className="bg-slate-50 p-6 rounded-3xl mb-8 border border-slate-100 italic font-medium text-slate-500 leading-relaxed text-sm">
              {language === 'en' ? 
                `Please transfer RM${totalPrice} to our bank account below and upload your receipt (screenshot).` :
                `Sila pindahkan RM${totalPrice} ke akaun syarikat kami di bawah dan muat naik resit pembayaran anda (screenshot).`
              }
            </div>
            
            <div className="space-y-4 mb-10">
              <div className="flex justify-between items-center p-5 bg-slate-100/50 rounded-2xl border border-dashed border-slate-200">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">BANKA RAYA</span>
                 <span className="font-black text-slate-900">1234-5678-90 (MAYBANK)</span>
              </div>
            </div>

            <div className={`relative border-2 border-dashed rounded-[32px] p-10 text-center transition-all ${file ? "border-brand bg-brand-light" : "border-slate-200 hover:border-brand/30 bg-slate-50"}`}>
              <input 
                type="file" 
                accept="image/*,application/pdf"
                onChange={handleUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg ${file ? "bg-brand text-white" : "bg-white text-slate-300"}`}>
                  <Upload size={28} />
                </div>
                <p className="font-black text-slate-800 mb-1">{file ? file.name : t.checkout.upload}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">PNG, JPG atau PDF (Max 5MB)</p>
              </div>
            </div>
          </section>

          <div className="pt-4">
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-brand text-white py-6 rounded-[28px] font-black text-xl shadow-2xl shadow-brand/30 hover:bg-brand-dark disabled:bg-slate-200 disabled:shadow-none transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {loading ? <Loader2 className="animate-spin" /> : t.checkout.confirm}
            </button>
            <p className="text-center mt-6 text-slate-300 text-xs font-bold uppercase tracking-widest leading-loose">
              Pesanan anda dilindungi oleh <br/> SmartShop Buyer Protection
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
