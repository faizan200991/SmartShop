import React, { useState, useEffect } from 'react';
import { auth, signOut, db, collection, onSnapshot, query, orderBy, where, handleFirestoreError, OperationType, updateDoc, doc, addDoc, serverTimestamp, deleteDoc, placeholderImage } from '../demoBackend';
import { Product, Order, OrderStatus, UserProfile } from '../types';
import { Package, ShoppingBag, Plus, Trash2, Eye, Check, X, Loader2, Database, LayoutDashboard, BarChart3, Users, Settings, LogOut, ChevronRight, Search, Filter, User as UserIcon, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { clearDatabase, seed50Products, seedFullDemoSuite } from '../utils/dbMaintenance';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export const AdminDashboard = () => {
  const { user, profile, isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'maintenance' | 'profile' | 'users'>('orders');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isMaintenanceLoading, setIsMaintenanceLoading] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', category: 'Tech', imageUrl: '', description: '', color: 'Black'
  });

  const [profileData, setProfileData] = useState({
    displayName: '',
    avatarUrl: ''
  });

  useEffect(() => {
    if (profile) {
      setProfileData({
        displayName: profile.displayName || '',
        avatarUrl: profile.avatarUrl || ''
      });
    }
  }, [profile]);

  const isSeller = profile?.role === 'seller';
  const hasAccess = isAdmin || isSeller;

  // Calculate Stats
  const totalRevenue = orders
    .filter(o => o.status !== 'Pending')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingOrders = orders.filter(o => o.status === 'Pending').length;
  const totalProducts = products.length;
  const activeOrders = orders.filter(o => o.status === 'Shipped').length;

  useEffect(() => {
    if (authLoading || !user?.uid) return;

    // Build queries inside useEffect to ensure user.uid is defined
    setProducts([]); setOrders([]); setUsers([]); setActiveTab("orders");
    const productsQuery = isAdmin
      ? query(collection(db, 'products'), orderBy('createdAt', 'desc'))
      : isSeller
        ? query(collection(db, 'products'), where('sellerId', '==', user.uid), orderBy('createdAt', 'desc'))
        : null;

    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : isSeller
        ? query(collection(db, 'orders'), where('sellerIds', 'array-contains', user.uid), orderBy('createdAt', 'desc'))
        : query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));

    let unsubProducts = () => {};
    if (productsQuery) {
      unsubProducts = onSnapshot(productsQuery, (snap) => {
        setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
      }, (err) => {
        if (!err.message.includes('permission-denied')) {
          handleFirestoreError(err, OperationType.GET, 'products');
        }
      });
    }

    const unsubOrders = onSnapshot(ordersQuery, (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
      setLoading(false);
    }, (err) => {
      if (err.message.includes('permission-denied') || err.message.includes('unavailable')) {
        console.warn('Orders Fetch Issue: Retrying or waiting for connection...');
      } else {
        handleFirestoreError(err, OperationType.GET, 'orders');
      }
    });

    let unsubUsers = () => {};
    if (isAdmin) {
      const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
      unsubUsers = onSnapshot(usersQuery, (snap) => {
        setUsers(snap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile)));
      }, (err) => {
        if (!err.message.includes('permission-denied') && !err.message.includes('unavailable')) {
          handleFirestoreError(err, OperationType.GET, 'users');
        }
      });
    }

    return () => {
      unsubProducts();
      unsubOrders();
      unsubUsers();
    };
  }, [user?.uid, isAdmin, isSeller]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp()
      });
      toast.success(`Order updated to ${status}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Demo action failed");
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...profileData,
        updatedAt: serverTimestamp()
      });
      toast.success("Profile updated!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Demo action failed");
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'products'), {
        ...newProduct,
        price: parseFloat(newProduct.price),
        sellerId: user?.uid,
        createdAt: serverTimestamp()
      });
      setIsAddingProduct(false);
      setNewProduct({ name: '', price: '', category: 'Tech', imageUrl: '', description: '', color: 'Black' });
      toast.success("Product listed successfully!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Demo action failed");
      handleFirestoreError(e, OperationType.CREATE, 'products');
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      await updateDoc(doc(db, 'products', editingProduct.id), {
        ...editingProduct,
        price: parseFloat(editingProduct.price as any),
        updatedAt: serverTimestamp()
      });
      setEditingProduct(null);
      toast.success("Product updated successfully!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Demo action failed");
      handleFirestoreError(e, OperationType.UPDATE, `products/${editingProduct.id}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      toast.success("Product deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Demo action failed");
      handleFirestoreError(e, OperationType.DELETE, `products/${id}`);
    }
  };

  if (authLoading) return <div className="p-12">Loading demo…</div>;
  if (!user || !hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white p-12 rounded-[40px] shadow-xl text-center border border-slate-100">
          <div className="w-16 h-16 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mx-auto mb-6">
            <LayoutDashboard size={32} />
          </div>
          <h2 className="text-2xl font-black mb-2">Access Restricted</h2>
          <p className="text-slate-400 font-bold mb-8">Select the demo seller or administrator role to access the management dashboard.</p>
          <button onClick={() => window.location.href = '/login'} className="w-full bg-brand text-white py-4 rounded-2xl font-black shadow-lg shadow-brand/20 hover:bg-brand/90 transition-all">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex-shrink-0 z-40">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center text-white">
              <Database size={20} />
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Nexus ERP</p>
              <h2 className="font-bold text-slate-900 leading-none">{isAdmin ? 'Admin Panel' : isSeller ? 'Seller Center' : 'User Panel'}</h2>
            </div>
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'orders' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <ShoppingBag size={18} />
              {isAdmin || isSeller ? 'Orders' : 'My Purchases'}
            </button>

            {(isAdmin || isSeller) && (
              <button
                onClick={() => setActiveTab('products')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'products' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Package size={18} />
                Inventory
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'users' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Users size={18} />
                User Registry
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setActiveTab('maintenance')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'maintenance' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Settings size={18} />
                System Tools
              </button>
            )}

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'profile' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <UserIcon size={18} />
              My Profile
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow-sm">
              <img
                src={profile?.avatarUrl || placeholderImage}
                alt="avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = placeholderImage;
                }}
              />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-black text-slate-900 truncate">{profile?.displayName || user.email}</p>
              <p className="text-[10px] font-black text-brand uppercase tracking-tighter">{isAdmin ? 'Administrator' : isSeller ? 'Seller' : 'Customer'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-30 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <h1 className="text-2xl font-black text-slate-900">
              {activeTab === 'orders' ? (isAdmin || isSeller ? 'Order Management' : 'Purchases') :
               activeTab === 'products' ? 'Inventory Control' :
               activeTab === 'users' ? 'User Management' :
               activeTab === 'profile' ? 'Account Settings' : 'System Maintenance'}
            </h1>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="text" aria-label="Search entries" placeholder="Search entries..." className="w-full bg-slate-50 border-none rounded-xl pl-12 pr-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-brand" />
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Overview */}
          {(isAdmin || isSeller) && activeTab !== 'maintenance' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <BarChart3 size={24} />
                  </div>
                  <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 px-2 py-1 rounded-full">Demo</span>
                </div>
                <p className="text-sm font-bold text-slate-400">Total Revenue</p>
                <h3 className="text-2xl font-black text-slate-900">RM{totalRevenue.toLocaleString()}</h3>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                    <ShoppingBag size={24} />
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-400">Pending Orders</p>
                <h3 className="text-2xl font-black text-slate-900">{pendingOrders}</h3>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <Users size={24} />
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-400">{isAdmin ? 'Total Registered' : 'Customer Reach'}</p>
                <h3 className="text-2xl font-black text-slate-900">{isAdmin ? users.length : new Set(orders.map(o => o.userId)).size}</h3>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                    <Check size={24} />
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-400">Active Shipments</p>
                <h3 className="text-2xl font-black text-slate-900">{activeOrders}</h3>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {activeTab === 'users' && isAdmin && (
              <motion.div
                key="users"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                      <Users size={16} />
                    </div>
                    <span className="font-bold text-slate-900">Platform Users</span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none">
                      <tr>
                        <th className="px-8 py-5">User Profile</th>
                        <th className="px-8 py-5">Role/Level</th>
                        <th className="px-8 py-5">Member Since</th>
                        <th className="px-8 py-5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map(u => (
                        <tr key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                                <img
                                  src={u.avatarUrl || placeholderImage}
                                  alt=""
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = placeholderImage;
                                  }}
                                />
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-900">{u.displayName}</p>
                                <p className="text-[10px] font-bold text-slate-400 lowercase">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                              u.role === 'seller' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'
                            }`}>
                              {u.isAdmin ? 'Administrator' : u.role === 'seller' ? 'Seller' : 'Customer'}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-xs text-slate-400 font-bold">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Recent'}
                          </td>
                          <td className="px-8 py-5 text-right">
                            <span className="px-2 py-1 bg-emerald-50 text-emerald-800 text-[9px] font-black uppercase tracking-widest rounded-md">Demo account</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="bg-white rounded-[48px] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-12">
                    <div className="flex flex-col md:flex-row gap-12">
                      <div className="flex-shrink-0">
                        <div className="relative group">
                          <div className="w-40 h-40 rounded-[40px] overflow-hidden border-4 border-slate-50 shadow-xl bg-slate-100">
                            <img
                              src={profileData.avatarUrl || placeholderImage}
                              alt="Profile"
                              className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = placeholderImage;
                              }}
                            />
                          </div>
                          <div className="absolute -bottom-2 -right-2 bg-brand text-white p-3 rounded-2xl shadow-lg shadow-brand/20 border-4 border-white">
                            <Camera size={20} />
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 space-y-8">
                        <div>
                          <h2 className="text-3xl font-black text-slate-900 mb-1">Personal Details</h2>
                          <p className="text-slate-400 font-bold">Update your public appearance across the platform.</p>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label htmlFor="profile-name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                              <input
                                id="profile-name"
                                required
                                className="w-full p-4 rounded-2xl bg-slate-50 border-transparent border focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/5 outline-none transition-all font-bold text-slate-900"
                                value={profileData.displayName}
                                onChange={e => setProfileData({...profileData, displayName: e.target.value})}
                              />
                            </div>
                            <div className="space-y-2">
                              <label htmlFor="profile-email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address (Read-only)</label>
                              <input
                                id="profile-email"
                                disabled
                                className="w-full p-4 rounded-2xl bg-slate-100 border-transparent border outline-none font-bold text-slate-400 cursor-not-allowed"
                                value={user.email || ''}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="profile-avatar" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Avatar URL</label>
                            <input
                              id="profile-avatar"
                              className="w-full p-4 rounded-2xl bg-slate-50 border-transparent border focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/5 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-300"
                              placeholder="https://..."
                              value={profileData.avatarUrl}
                              onChange={e => setProfileData({...profileData, avatarUrl: e.target.value})}
                            />
                          </div>

                          <div className="pt-4">
                            <button
                              type="submit"
                              className="bg-brand text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-brand/20 hover:scale-[1.02] active:scale-95 transition-all w-full md:w-auto"
                            >
                              Save Changes
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 border border-slate-200">
                        <Users size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase tracking-tighter">Account Tier</p>
                        <p className="text-xs font-bold text-slate-400">{isAdmin ? 'Demo Administrator' : 'Demo Merchant'}</p>
                      </div>
                    </div>

                    <button onClick={() => void signOut(auth).then(() => { window.location.href = '/login'; })} className="flex items-center gap-2 text-red-700 font-black text-xs uppercase tracking-widest hover:bg-red-50 px-6 py-3 rounded-xl transition-all">
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'orders' && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                    <Filter size={16} />
                  </div>
                  <span className="font-bold text-slate-900">Recent Transactions</span>
                </div>
                <button className="text-brand font-black text-xs uppercase tracking-widest hover:underline">Download CSV</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none">
                    <tr>
                      <th className="px-8 py-5">Order ID / Customer</th>
                      <th className="px-8 py-5">Items Managed</th>
                      <th className="px-8 py-5">Gross Amount</th>
                      <th className="px-8 py-5">Verification</th>
                      <th className="px-8 py-5">Workflow State</th>
                      {(isAdmin || isSeller) && <th className="px-8 py-5">Controls</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <p className="font-black text-slate-900 text-sm mb-0.5">#{order.id.toUpperCase()}</p>
                          <p className="text-xs font-bold text-slate-400">{order.customerName}</p>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex -space-x-3 overflow-hidden">
                            {order.items.slice(0, 3).map((item, idx) => (
                              <div key={idx} className="inline-block h-8 w-8 rounded-lg ring-2 ring-white overflow-hidden bg-slate-100" title={item.name}>
                                <img
                                  src={item.imageUrl}
                                  alt=""
                                  className="h-full w-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/demo/product-fallback.svg";
                                  }}
                                />
                              </div>
                            ))}
                            {order.items.length > 3 && (
                              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-black text-slate-500 ring-2 ring-white">
                                +{order.items.length - 3}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <p className="font-black text-slate-900">RM{order.totalAmount}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MYR</p>
                        </td>
                        <td className="px-8 py-6">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-slate-400 hover:text-brand transition-colors"
                          >
                            <Eye size={12} className="text-brand" /> View Details
                          </button>
                        </td>
                        <td className="px-8 py-6">
                          <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block ${
                            order.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                            order.status === 'Confirmed' ? 'bg-blue-100 text-blue-700' :
                            order.status === 'Shipped' ? 'bg-purple-100 text-purple-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            {order.status}
                          </div>
                        </td>
                        {(isAdmin || isSeller) && (
                          <td className="px-8 py-6">
                            <select
                              aria-label={`Update status for order ${order.id}`}
                              className="bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-black text-slate-600 outline-none focus:ring-2 focus:ring-brand appearance-none hover:bg-white transition-all cursor-pointer"
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                            >
                              <option value="Pending">Queue</option>
                              <option value="Confirmed">Authorize</option>
                              <option value="Shipped">Dispatch</option>
                              <option value="Delivered">Finalize</option>
                            </select>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'products' && (
          <motion.div
            key="products"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                    <Package size={16} />
                  </div>
                  <span className="font-bold text-slate-900">Current Inventory ({products.length} Items)</span>
                </div>
                <button
                  onClick={() => setIsAddingProduct(true)}
                  className="flex items-center gap-2 bg-brand text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <Plus size={18} /> New Listing
                </button>
              </div>

              {isAddingProduct && (
                <div className="p-8 bg-brand/5 border-b border-brand/10 animate-in fade-in slide-in-from-top-4 duration-300">
                  <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                    <button type="button" aria-label="Cancel new listing" onClick={() => setIsAddingProduct(false)} className="absolute -top-2 -right-2 p-2 text-slate-400 hover:text-black bg-white rounded-full shadow-sm border border-slate-100">
                      <X size={20} />
                    </button>
                    <div className="md:col-span-4">
                      <h3 className="text-lg font-black text-slate-900">Enter Listing Details</h3>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="new-product-name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Product Name</label>
                      <input id="new-product-name" required className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand font-medium text-sm" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="new-product-price" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Price (MYR)</label>
                      <input id="new-product-price" required type="number" className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand font-medium text-sm" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="new-product-category" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Category</label>
                      <select id="new-product-category" className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand shadow-none appearance-none font-bold text-sm" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                        <option>Tech</option>
                        <option>Fashion</option>
                        <option>Home</option>
                        <option>Lifestyle</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="new-product-image" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Image URL</label>
                      <input id="new-product-image" required className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand font-medium text-sm" value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} />
                    </div>
                    <div className="md:col-span-4 flex justify-end">
                      <button type="submit" className="bg-brand text-white px-8 py-3 rounded-xl font-black text-sm hover:bg-brand/90 transition-all shadow-lg shadow-brand/20">
                        Confirm & Publish Listing
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {editingProduct && (
                <div className="p-8 bg-slate-50 border-b border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
                  <form onSubmit={handleUpdateProduct} className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                    <button type="button" aria-label="Cancel product changes" onClick={() => setEditingProduct(null)} className="absolute -top-2 -right-2 p-2 text-slate-400 hover:text-black bg-white rounded-full shadow-sm border border-slate-100">
                      <X size={20} />
                    </button>
                    <div className="md:col-span-4">
                      <h3 className="text-lg font-black text-slate-900">Modify Listing</h3>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-product-name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Name</label>
                      <input id="edit-product-name" required className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand font-medium text-sm" value={editingProduct.name} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-product-price" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Price</label>
                      <input id="edit-product-price" required type="number" className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand font-medium text-sm" value={editingProduct.price} onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})} />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-product-category" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Category</label>
                      <select id="edit-product-category" className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand shadow-none appearance-none font-bold text-sm" value={editingProduct.category} onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}>
                        <option>Tech</option>
                        <option>Fashion</option>
                        <option>Home</option>
                        <option>Lifestyle</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-product-image" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Image URL</label>
                      <input id="edit-product-image" required className="w-full p-3 rounded-xl bg-white border-slate-200 border outline-none focus:ring-2 focus:ring-brand font-medium text-sm" value={editingProduct.imageUrl} onChange={e => setEditingProduct({...editingProduct, imageUrl: e.target.value})} />
                    </div>
                    <div className="md:col-span-4 flex justify-end">
                      <button type="submit" className="bg-slate-900 text-white px-8 py-3 rounded-xl font-black text-sm hover:bg-black transition-all">
                        Apply Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none">
                    <tr>
                      <th className="px-8 py-5">Product Details</th>
                      <th className="px-8 py-5">Category</th>
                      <th className="px-8 py-5">Unit Price</th>
                      <th className="px-8 py-5">Seller ID</th>
                      <th className="px-8 py-5">Status</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100">
                              <img
                                src={p.imageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/demo/product-fallback.svg";
                                }}
                              />
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-900">{p.name}</p>
                              <p className="text-[10px] font-bold text-slate-400">ID: {p.id.slice(0, 8)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-4 text-sm">
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest">{p.category}</span>
                        </td>
                        <td className="px-8 py-4 text-sm font-black text-slate-900">RM{p.price}</td>
                        <td className="px-8 py-4 text-xs text-slate-400 font-bold">{p.sellerId?.slice(0, 8) || 'SYSTEM'}</td>
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Active</span>
                          </div>
                        </td>
                        <td className="px-8 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setEditingProduct(p)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-slate-400 hover:bg-brand hover:text-white transition-all"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'maintenance' && (
          <motion.div
            key="maintenance"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-white p-12 rounded-[48px] border border-slate-100 shadow-xl text-center">
              <div className="w-20 h-20 bg-brand/10 text-brand rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Database size={40} />
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-4">Platform Maintenance</h2>
              <p className="text-slate-400 font-bold mb-12">
                Deploy full platform demo suites or clear staging data. These actions are for developer testing.
              </p>

              <div className="grid gap-4">
                <button
                  onClick={async () => {
                    setIsMaintenanceLoading(true);
                    try {
                      if (!confirm("Restore fictional demo fixtures? Local changes will be replaced.")) return;
                      await seedFullDemoSuite();
                      toast.success('Full platform demo suite deployed');
                    } catch (e) {
                      toast.error('Demo deployment failed');
                    } finally {
                      setIsMaintenanceLoading(false);
                    }
                  }}
                  disabled={isMaintenanceLoading}
                  className="w-full bg-emerald-500 text-white py-6 rounded-3xl font-black text-lg shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                >
                  {isMaintenanceLoading ? <Loader2 className="animate-spin" /> : <BarChart3 size={24} />}
                  Generate Full Demo Suite
                </button>

                <button
                  onClick={async () => {
                    setIsMaintenanceLoading(true);
                    try {
                      if (!confirm("Restore fictional demo fixtures? Local changes will be replaced.")) return;
                      await seed50Products();
                      toast.success('Demo fixtures restored');
                    } catch (e) {
                      toast.error('Seeding failed');
                    } finally {
                      setIsMaintenanceLoading(false);
                    }
                  }}
                  disabled={isMaintenanceLoading}
                  className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                >
                  {isMaintenanceLoading ? <Loader2 className="animate-spin" /> : <Plus size={24} />}
                  Restore Demo Fixtures
                </button>

                <button
                  disabled={isMaintenanceLoading}
                  onClick={async () => {
                    if (!confirm("Clear fictional products, orders and reviews from this browser?")) return;
                    setIsMaintenanceLoading(true);
                    try {
                      await clearDatabase();
                      toast.success("Local demo data cleared");
                    } catch (e) {
                      toast.error("Wipe failed");
                    } finally {
                      setIsMaintenanceLoading(false);
                    }
                  }}
                  className="w-full py-6 bg-red-50 text-red-600 rounded-3xl font-black text-lg border-2 border-transparent hover:border-red-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isMaintenanceLoading ? <Loader2 className="animate-spin" /> : <Trash2 size={24} />}
                  Deep Wipe Database
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Order Details</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Transaction #{selectedOrder.id.toUpperCase()}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 shadow-sm transition-all">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 max-h-[70vh] overflow-y-auto space-y-8">
                {/* Customer Info */}
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Customer Information</h4>
                    <p className="font-black text-slate-900">{selectedOrder.customerName}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1">{selectedOrder.phone}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1 whitespace-pre-line">{selectedOrder.address}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Payment Verification</h4>
                    <span className="text-sm text-slate-500">Simulated payment — no receipt stored.</span>
                    <div className="mt-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                      <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                        selectedOrder.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ordered Items */}
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Ordered Items</h4>
                  <div className="space-y-4">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className={`flex items-center gap-4 p-4 rounded-2xl border ${isSeller && item.sellerId !== user.uid ? 'bg-slate-50/50 opacity-60 border-slate-100' : 'bg-white border-slate-100 shadow-sm'}`}>
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/demo/product-fallback.svg";
                            }}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-slate-900 text-sm">{item.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Qty: {item.quantity} × RM{item.price}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-slate-900">RM{item.price * item.quantity}</p>
                          {isSeller && item.sellerId === user.uid && (
                            <span className="text-[9px] font-black text-brand uppercase tracking-tighter">Your Product</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Order Amount</p>
                  <p className="text-2xl font-black text-slate-900">RM{selectedOrder.totalAmount}</p>
                </div>
                {(isAdmin || isSeller) && (
                  <div className="flex gap-2">
                    {selectedOrder.status === 'Pending' && (
                      <button
                        onClick={() => { updateOrderStatus(selectedOrder.id, 'Confirmed'); setSelectedOrder(null); }}
                        className="bg-brand text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        Confirm Payment
                      </button>
                    )}
                    {selectedOrder.status === 'Confirmed' && (
                      <button
                        onClick={() => { updateOrderStatus(selectedOrder.id, 'Shipped'); setSelectedOrder(null); }}
                        className="bg-purple-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-purple-200 hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        Mark as Shipped
                      </button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  </main>
</div>
);
};
