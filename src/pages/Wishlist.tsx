import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, ArrowRight, Trash2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

export const Wishlist = () => {
  const { favorites, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (favorites.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-50 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-8 text-slate-200"
        >
          <Heart size={64} />
        </motion.div>
        <h2 className="text-4xl font-black mb-4 font-display">Your Wishlist is Empty</h2>
        <p className="text-slate-400 mb-10 max-w-md mx-auto font-medium">Save items you love and they will show up here. Shopping is better with a plan!</p>
        <Link to="/" className="inline-flex items-center gap-3 bg-brand text-white px-10 py-5 rounded-2xl font-black shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all transform hover:scale-[1.02]">
          Discover Products <ArrowRight size={22} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
        <div>
          <h1 className="text-5xl font-black mb-2 font-display">Wishlist</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">You have {favorites.length} items saved</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {favorites.map((product) => (
          <motion.div 
            layout
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group bg-white rounded-[40px] p-4 border border-slate-100 hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500 flex flex-col"
          >
            <div className="relative aspect-square rounded-[32px] overflow-hidden bg-slate-50 mb-6">
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800";
                }}
              />
              <button 
                onClick={() => toggleWishlist(product)}
                className="absolute top-4 right-4 w-12 h-12 bg-white text-brand rounded-2xl flex items-center justify-center shadow-lg hover:bg-brand hover:text-white transition-all"
              >
                <Trash2 size={22} />
              </button>
            </div>

            <div className="flex-1 flex flex-col">
              <h3 className="text-lg font-black text-slate-800 mb-2 group-hover:text-brand transition-colors line-clamp-2">
                {product.name}
              </h3>
              <p className="text-brand font-black text-2xl tracking-tighter mb-6">RM{product.price}</p>
              
              <button 
                onClick={() => {
                  addToCart(product);
                  toast.success(`Added to cart: ${product.name}`);
                }}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-black transition-all active:scale-95 mt-auto"
              >
                <ShoppingCart size={20} /> Add to Cart
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
