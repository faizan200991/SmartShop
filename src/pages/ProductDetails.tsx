import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, doc, getDoc, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy } from '../demoBackend';
import { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'motion/react';
import { ShoppingCart, ArrowLeft, Star, ShieldCheck, Truck, RotateCcw, Loader2, Send, Heart } from 'lucide-react';
import { toast } from 'sonner';

export const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const reviewsRef = collection(db, 'products', id, 'reviews');
    const q = query(reviewsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      setReviews(reviewData);
    });

    return () => unsubscribe();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;
    if (!newReview.comment.trim()) return;

    setSubmitting(true);
    try {
      const reviewsRef = collection(db, 'products', id, 'reviews');
      await addDoc(reviewsRef, {
        userId: user.uid,
        userName: user.displayName || 'Guest',
        userPhoto: user.photoURL,
        rating: newReview.rating,
        comment: newReview.comment,
        createdAt: serverTimestamp()
      });
      setNewReview({ rating: 5, comment: '' });
    } catch (error) {
      console.error("Error adding review:", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-brand" size={48} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-black mb-4">Product Not Found</h2>
        <button onClick={() => navigate('/')} className="text-brand font-bold hover:underline">
          {t.product.back}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-brand font-black mb-12 transition-colors uppercase tracking-widest text-xs"
      >
        <ArrowLeft size={18} /> {t.product.back}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Image Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="aspect-square bg-slate-50 rounded-[48px] overflow-hidden border border-slate-100 shadow-2xl shadow-slate-200/50">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/demo/product-fallback.svg";
              }}
            />
          </div>

          {/* Badges */}
          <div className="absolute top-6 left-6 flex flex-col gap-3">
             <div className="bg-brand text-white px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg">
                MALAYSIA SELLER
             </div>
             <div className="bg-accent text-brand-dark px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg">
                FREE SHIPPING
             </div>
          </div>
        </motion.div>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-orange-400">
                {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < Math.round(reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0) ? "currentColor" : "none"} />)}
                <span className="text-xs font-bold text-slate-400 ml-1">{reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : "0.0"} ({reviews.length} Reviews)</span>
              </div>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 font-display leading-tight uppercase">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-4 mb-8">
               <span className="text-5xl font-black text-brand tracking-tighter">RM{product.price}</span>

               <span className="text-sm font-bold text-slate-500">Demo price</span>
            </div>
          </div>

          <div className="space-y-8 mb-12">
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300 mb-4">{t.product.description}</h3>
              <p className="text-slate-500 font-medium leading-relaxed bg-slate-50 p-6 rounded-[32px] border border-slate-100 italic">
                {product.description || "No description provided for this premium item."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 bg-white border border-slate-100 rounded-3xl flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
                    <ShieldCheck />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Authentic</p>
                    <p className="font-bold text-sm text-slate-700">100% Ori</p>
                  </div>
               </div>
               <div className="p-4 bg-white border border-slate-100 rounded-3xl flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
                    <Truck />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Delivery</p>
                    <p className="font-bold text-sm text-slate-700">Fast Ship</p>
                  </div>
               </div>
            </div>
          </div>

          <div className="mt-auto flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => {
                addToCart(product);
                toast.success(`Added to cart: ${product.name}`, {
                  action: {
                    label: 'View Cart',
                    onClick: () => navigate('/cart')
                  }
                });
              }}
              className="flex-1 bg-brand text-white py-6 rounded-[32px] font-black text-xl shadow-2xl shadow-brand/20 hover:bg-brand-dark transition-all transform active:scale-95 flex items-center justify-center gap-3"
            >
              <ShoppingCart size={24} /> {t.product.addToCart}
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              className={`px-8 py-6 rounded-[32px] border-2 transition-all flex items-center justify-center shadow-lg active:scale-95 ${
                isInWishlist(product.id)
                ? "border-brand bg-brand/5 text-brand"
                : "border-slate-100 text-slate-300 hover:border-brand/30 hover:text-brand"
              }`}
            >
              <Heart size={24} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <div className="mt-24 max-w-4xl">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-3xl font-black font-display uppercase tracking-tight">{t.reviews.title}</h2>
          <div className="flex items-center gap-2 bg-brand/10 text-brand px-4 py-2 rounded-2xl font-black">
            <Star size={20} fill="currentColor" />
            <span>{reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : "0.0"}</span>
            <span className="text-sm opacity-50 font-bold ml-1">({reviews.length})</span>
          </div>
        </div>

        {/* Add Review Form */}
        {user ? (
          <form onSubmit={handleSubmitReview} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50 mb-16">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center text-white text-xl font-black">
                {user.displayName?.[0] || user.email?.[0] || 'U'}
              </div>
              <div>
                <p className="font-black text-slate-900">{t.reviews.addReview}</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} out of 5 stars`}
                      aria-pressed={star === newReview.rating}
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                      className={`hover:scale-120 transition-transform ${star <= newReview.rating ? 'text-orange-600' : 'text-slate-200'}`}
                    >
                      <Star size={20} fill={star <= newReview.rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="relative">
              <textarea
                aria-label={t.reviews.placeholder}
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder={t.reviews.placeholder}
                className="w-full bg-slate-50 rounded-[32px] p-6 border-transparent focus:border-brand focus:bg-white outline-none transition-all font-medium min-h-[120px] resize-none pr-16"
              />
              <button
                type="submit"
                aria-label={t.reviews.addReview}
                disabled={submitting}
                className="absolute bottom-4 right-4 w-12 h-12 bg-brand text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all disabled:bg-slate-200"
              >
                {submitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-slate-50 p-8 rounded-[40px] border border-slate-100 text-center mb-16">
            <p className="font-bold text-slate-400 mb-4">{t.reviews.mustLogin}</p>
            <button
              onClick={() => navigate('/login')}
              className="bg-brand text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-brand/20"
            >
              Log In
            </button>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-8">
          {reviews.length === 0 ? (
            <p className="text-slate-400 font-bold text-center py-12 italic">{t.reviews.noReviews}</p>
          ) : (
            reviews.map((review) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={review.id}
                className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 font-black">
                      {review.userName[0]}
                    </div>
                    <div>
                      <p className="font-black text-slate-900">{review.userName}</p>
                      <div className="flex gap-0.5 text-orange-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                    {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Just now'}
                  </span>
                </div>
                <p className="text-slate-600 font-medium leading-relaxed italic border-l-4 border-brand/20 pl-6 py-2">
                  "{review.comment}"
                </p>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
