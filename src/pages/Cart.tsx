import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export const Cart = () => {
  const { items, totalPrice, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();
  const { t } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="bg-slate-50 border border-slate-100 rounded-[40px] p-20 max-w-2xl mx-auto">
          <div className="bg-white shopee-shadow w-24 h-24 flex items-center justify-center mx-auto mb-8 rounded-3xl text-slate-200">
            <ShoppingBag size={48} />
          </div>
          <h2 className="text-3xl font-black mb-4">{t.cart.empty}</h2>
          <p className="text-slate-400 mb-10 max-w-sm mx-auto font-medium">{t.cart.emptySub}</p>
          <Link to="/" className="inline-flex items-center gap-3 bg-brand text-white px-10 py-5 rounded-2xl font-black shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all transform hover:scale-[1.02]">
            {t.cart.startShopping} <ArrowRight size={22} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-4 font-display">{t.cart.title}</h1>
      <p className="text-slate-400 font-medium mb-12">Anda mempunyai {items.length} {t.home.sections[2]} dalam bakul.</p>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <motion.div 
              layout
              key={item.id}
              className="flex gap-6 p-6 bg-white border border-slate-100 rounded-[32px] hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
            >
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden bg-slate-50 shrink-0 border border-slate-50">
                <img 
                  src={item.imageUrl} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800";
                  }}
                />
              </div>
              
              <div className="flex flex-col justify-between flex-1 py-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-black text-slate-800 mb-1 group-hover:text-brand transition-colors">{item.name}</h3>
                    <div className="flex items-center gap-2">
                       <span className="bg-slate-50 text-slate-500 px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">{item.category}</span>
                       <span className="text-[10px] text-slate-300 font-bold">•</span>
                       <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{item.color}</span>
                    </div>
                  </div>
                  <p className="text-xl font-black text-brand tracking-tighter">RM{item.price * item.quantity}</p>
                </div>
                
                <div className="flex justify-between items-center mt-4">
                  <div className="flex items-center gap-1 bg-slate-50 rounded-2xl p-1.5 border border-slate-100">
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm hover:text-brand transition-colors active:scale-95"
                    >
                      <Minus size={18} />
                    </button>
                    <span className="w-12 text-center font-black text-lg">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center bg-brand text-white rounded-xl shadow-md hover:bg-brand-dark transition-all active:scale-95"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-3 rounded-2xl transition-all"
                  >
                    <Trash2 size={22} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-[40px] p-8 sticky top-32 border border-slate-100 shadow-2xl shadow-slate-200/50">
            <h2 className="text-2xl font-black mb-8 font-display">{t.cart.summary}</h2>
            
            <div className="space-y-6 mb-10">
              <div className="flex justify-between text-slate-500 font-bold">
                <span>{t.cart.subtotal}</span>
                <span className="text-slate-700 font-black tracking-tight">RM{totalPrice}</span>
              </div>
              <div className="flex justify-between text-slate-500 font-bold italic">
                <span className="flex items-center gap-2"><Truck size={18} className="text-emerald-500" /> {t.cart.shipping}</span>
                <span className="text-emerald-600 font-black">{t.cart.free}</span>
              </div>
              <div className="p-4 bg-brand-light rounded-2xl border border-brand/10 flex justify-between items-center">
                 <span className="text-brand font-black text-sm">Baucar SmartShop</span>
                 <span className="bg-brand text-white px-2 py-0.5 rounded-lg text-[10px] font-black italic shadow-sm">-RM0.00</span>
              </div>
              <div className="pt-6 border-t-2 border-slate-50 flex justify-between items-center">
                <span className="text-xl font-black font-display text-slate-400">{t.cart.total}</span>
                <span className="text-4xl font-black text-brand tracking-tighter">RM{totalPrice}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-brand text-white py-5 rounded-3xl font-black text-lg shadow-xl shadow-brand/20 hover:bg-brand-dark hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
            >
              {t.cart.checkout} <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform" />
            </button>
            <p className="text-center text-xs text-slate-400 mt-6 font-bold uppercase tracking-widest leading-relaxed">
              {t.cart.guarantee} <br/> 
              <span className="text-slate-300">Shopee-Inspired Experience</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
