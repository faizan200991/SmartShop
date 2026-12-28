import React, {useState} from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { db, collection, addDoc } from '../demoBackend';
import { toast } from 'sonner';
import { useLanguage } from '../context/LanguageContext';
export const Checkout=()=>{
 const {items,totalPrice,clearCart}=useCart();const {user,profile}=useAuth();const navigate=useNavigate();const [loading,setLoading]=useState(false);const {language}=useLanguage();const en=language==='en';
 const submit=async()=>{setLoading(true);try{await addDoc(collection(db,'orders'),{items});clearCart();toast.success(en?'Demo order placed':'Pesanan demo dibuat');navigate('/orders');}catch(e){toast.error(e instanceof Error?e.message:'Order failed');}finally{setLoading(false);}};
 return <div className="max-w-3xl mx-auto px-4 py-12"><Link to="/cart" className="text-brand font-bold">{en?'Back to cart':'Kembali ke troli'}</Link><h1 className="text-4xl font-black my-8">{en?'Simulated checkout':'Bayaran simulasi'}</h1><div className="rounded-3xl border border-slate-200 bg-white p-8"><p className="mb-6 text-slate-600">{en?'This is a fictional order. No money, bank transfer, receipt upload or personal data is required.':'Pesanan fiksyen. Tiada bayaran, resit atau maklumat peribadi diperlukan.'}</p>{items.map(i=><div key={i.id} className="flex justify-between py-3 border-b"><span>{i.name} × {i.quantity}</span><strong>RM{(i.price*i.quantity).toFixed(2)}</strong></div>)}<p className="text-xl font-bold my-6">{en?'Estimated total':'Jumlah anggaran'}: RM{totalPrice.toFixed(2)}</p>{!user||profile?.role!=='buyer'||profile?.isAdmin?<Link to="/login" className="text-brand font-bold">{en?'Select demo customer to continue':'Pilih pembeli demo'}</Link>:<button disabled={loading||!items.length} onClick={submit} className="bg-brand text-white px-8 py-4 rounded-2xl font-bold disabled:opacity-50">{loading?'...':en?'Place simulated order':'Buat pesanan simulasi'}</button>}</div></div>;
};
