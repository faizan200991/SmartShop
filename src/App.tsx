import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ShoppingCart, User, Package, LayoutDashboard, LogOut, Menu, X, ShoppingBag, Globe, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from './context/CartContext';
import { useWishlist } from './context/WishlistContext';
import { auth, signOut, placeholderImage } from './demoBackend';

import { Home } from './pages/Home';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrderTracking } from './pages/OrderTracking';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProductDetails } from './pages/ProductDetails';
import { Wishlist } from './pages/Wishlist';
import { Login } from './pages/Login';
import { Footer } from './components/Footer';
import { Toaster } from 'sonner';

const Navbar = () => {
  const { user, profile, isAdmin } = useAuth();
  const isSeller = profile?.role === 'seller';
  const { totalItems } = useCart();
  const { favorites } = useWishlist();
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shopee-shadow transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-brand w-10 h-10 rounded-xl flex items-center justify-center text-white rotate-[-10deg] group-hover:rotate-0 transition-transform shadow-lg">
              <ShoppingBag size={24} />
            </div>
            <span className="text-2xl font-bold font-display tracking-tight text-gray-900">
              Smart<span className="text-brand">Shop</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-10">
            <Link to="/" className="text-gray-600 hover:text-brand font-semibold transition-colors">{t.nav.home}</Link>
            {user && <Link to="/orders" className="text-gray-600 hover:text-brand font-semibold transition-colors">{t.nav.orders}</Link>}
            {user && (isAdmin || isSeller) && (
              <Link to="/admin" className="bg-slate-100 text-slate-800 px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-200 transition-all">
                <LayoutDashboard size={18} />
                {isAdmin ? t.nav.dashboard : isSeller ? 'Seller Center' : 'Dashboard'}
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {/* Language Switcher */}
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${language === 'en' ? 'bg-white shadow-sm text-brand' : 'text-slate-400 hover:text-slate-600'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('ms')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${language === 'ms' ? 'bg-white shadow-sm text-brand' : 'text-slate-400 hover:text-slate-600'}`}
              >
                MS
              </button>
            </div>

            <Link to="/wishlist" className="relative p-2.5 text-gray-700 hover:bg-slate-50 rounded-2xl transition-all">
              <Heart size={24} className={favorites.length > 0 ? "text-brand fill-brand" : ""} />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-bold px-2 py-1 rounded-full border-2 border-white shadow-sm scale-110">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative p-2.5 text-gray-700 hover:bg-slate-50 rounded-2xl transition-all">
              <ShoppingCart size={24} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-bold px-2 py-1 rounded-full border-2 border-white shadow-sm scale-110">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-4 bg-slate-50 pl-2 pr-4 py-1.5 rounded-full border border-slate-100">
                <div className="w-9 h-9 rounded-full bg-white p-0.5 border border-slate-200 shadow-sm overflow-hidden">
                  <img
                    src={profile?.avatarUrl || user.photoURL || placeholderImage}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = placeholderImage;
                    }}
                  />
                </div>
                <div className="hidden lg:block">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-0.5">Welcome back</p>
                  <p className="text-xs font-bold text-slate-900 leading-none truncate max-w-[80px]">{profile?.displayName || user.displayName || 'User'}</p>
                </div>
                <button onClick={() => signOut(auth)} className="text-slate-400 hover:text-brand transition-colors ml-1" title="Logout">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="bg-brand text-white px-6 py-2.5 rounded-2xl font-bold shadow-lg shadow-brand/20 hover:bg-brand-dark hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              >
                <User size={18} /> {t.nav.signIn}
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            <Link to="/cart" className="relative p-2 text-slate-700">
              <ShoppingCart size={26} />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white">
                  {totalItems}
                </span>
              )}
            </Link>
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-900 bg-slate-50 p-2 rounded-xl">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-4">
              <Link to="/" onClick={() => setIsOpen(false)} className="block px-4 py-3 text-lg font-bold text-gray-700 hover:bg-slate-50 rounded-2xl">
                {t.nav.home}
              </Link>
              {user && (
                <Link to="/orders" onClick={() => setIsOpen(false)} className="block px-4 py-3 text-lg font-bold text-gray-700 hover:bg-slate-50 rounded-2xl">
                  {t.nav.orders}
                </Link>
              )}
              {user && (isAdmin || isSeller) && (
                <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-4 py-3 text-lg font-bold text-brand hover:bg-brand-light rounded-2xl">
                  {isAdmin ? t.nav.dashboard : isSeller ? 'Seller Center' : 'Dashboard'}
                </Link>
              )}

              <div className="pt-4 border-t border-slate-50">
                 <div className="flex justify-between items-center px-4 mb-4">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Language</span>
                    <div className="flex bg-slate-50 p-1 rounded-xl">
                      <button
                        onClick={() => setLanguage('en')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${language === 'en' ? 'bg-white shadow-sm text-brand' : 'text-slate-400'}`}
                      >
                        ENG
                      </button>
                      <button
                        onClick={() => setLanguage('ms')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${language === 'ms' ? 'bg-white shadow-sm text-brand' : 'text-slate-400'}`}
                      >
                        MAY
                      </button>
                    </div>
                 </div>

                 {user ? (
                   <button
                    onClick={() => {
                      signOut(auth);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-4 text-red-700 font-bold hover:bg-red-50 rounded-2xl transition-colors"
                  >
                    <LogOut size={20} /> {t.nav.logout}
                  </button>
                 ) : (
                   <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-brand text-white font-bold rounded-2xl shadow-lg shadow-brand/20"
                  >
                    <User size={20} /> {t.nav.signIn}
                  </Link>
                 )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <BrowserRouter>
              <div className="min-h-screen bg-white font-sans selection:bg-brand/10 selection:text-brand">
                <div className="bg-amber-50 text-amber-900 text-center px-4 py-2 text-xs font-bold">Educational demo — fictional data, no real payments. <Link to="/login" className="underline">Switch demo role</Link></div>
                <Toaster position="top-center" richColors closeButton />
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="*" element={
                  <>
                    <Navbar />
                    <main>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/product/:id" element={<ProductDetails />} />
                        <Route path="/wishlist" element={<Wishlist />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/orders" element={<OrderTracking />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                      </Routes>
                    </main>
                    <Footer />
                  </>
                } />
              </Routes>
            </div>
          </BrowserRouter>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  </LanguageProvider>
  );
}
