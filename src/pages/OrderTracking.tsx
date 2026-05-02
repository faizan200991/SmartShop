import React, { useState, useEffect } from 'react';
import { db, collection, query, where, orderBy, onSnapshot, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { Package, Clock, Truck, CheckCheck, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { useLanguage } from '../context/LanguageContext';

const STATUS_ICONS: Record<string, any> = {
  'Pending': Clock,
  'Confirmed': CheckCheck,
  'Shipped': Truck,
  'Delivered': CheckCheck
};

const STATUS_COLORS: Record<string, string> = {
  'Pending': 'text-amber-500 bg-amber-50',
  'Confirmed': 'text-blue-500 bg-blue-50',
  'Shipped': 'text-purple-500 bg-purple-50',
  'Delivered': 'text-green-500 bg-green-50'
};

export const OrderTracking = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'), 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setOrders(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    });

    return () => unsubscribe();
  }, [user]);

  if (!user) {
    return <div className="p-24 text-center font-bold text-slate-400">{t.nav.signIn}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-12 font-display">{t.tracking.title}</h1>
      
      {loading ? (
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-gray-50 rounded-[32px] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24 bg-gray-50 rounded-[40px] border border-slate-100">
          <Package className="mx-auto text-slate-200 mb-4" size={64} />
          <p className="text-slate-400 font-bold">You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => {
            const StatusIcon = STATUS_ICONS[order.status] || Package;
            return (
              <div key={order.id} className="bg-white border border-slate-100 rounded-[40px] overflow-hidden shopee-shadow group transition-all">
                <div className="p-8">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
                    <div>
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-300">{t.tracking.orderId}: {order.id.slice(0, 8)}</span>
                      <p className="text-sm text-slate-400 font-bold mt-1 uppercase italic">
                        {t.tracking.placedOn} {order.createdAt?.toDate ? format(order.createdAt.toDate(), 'PPP p') : 'Recent'}
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 px-6 py-2 rounded-2xl font-black ${STATUS_COLORS[order.status]}`}>
                      <StatusIcon size={20} />
                      {order.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300 mb-6">{t.tracking.items}</h4>
                      <div className="space-y-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <span className="font-bold text-slate-800">{item.name} <span className="text-slate-400 ml-1">x{item.quantity}</span></span>
                            <span className="font-black text-brand">RM{item.price * item.quantity}</span>
                          </div>
                        ))}
                        <div className="pt-6 border-t-2 border-slate-50 flex justify-between items-center px-2">
                          <span className="font-black text-slate-400 uppercase tracking-widest text-xs">TOTAL</span>
                          <span className="font-black text-3xl text-brand tracking-tighter">RM{order.totalAmount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-8">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300 mb-4">{t.tracking.shippingTo}</h4>
                        <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
                          <p className="font-black text-slate-900">{order.customerName}</p>
                          <p className="text-slate-500 text-sm font-medium leading-relaxed mt-2">{order.address}</p>
                          <p className="text-brand font-black text-xs mt-3 bg-brand/5 inline-block px-3 py-1 rounded-full border border-brand/10">{order.phone}</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300 mb-4">{t.tracking.paymentStatus}</h4>
                        <a 
                          href={order.paymentProofUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="bg-slate-900 text-white inline-flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs hover:bg-black transition-all shadow-lg shadow-slate-200"
                        >
                          {t.tracking.viewReceipt} <ExternalLink size={16} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Visual Progress Bar */}
                <div className="bg-slate-100 h-3 w-full flex">
                  {['Pending', 'Confirmed', 'Shipped', 'Delivered'].map((s, i, arr) => {
                    const isActive = arr.indexOf(order.status) >= i;
                    return (
                      <div key={s} className={`h-full flex-1 transition-all duration-1000 ${isActive ? 'bg-brand' : 'bg-slate-200'} ${i < arr.length - 1 ? 'border-r-2 border-white' : ''}`} />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
