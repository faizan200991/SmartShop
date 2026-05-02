import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, SlidersHorizontal, Plus, ShoppingBag, Truck, Zap, Star, Flame, Heart, ShoppingCart } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toast } from 'sonner';

export const Home = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const CATEGORIES = [t.home.sections[0], "Tech", "Fashion", "Home", "Lifestyle", "Beauty"];
  const COLORS = [t.home.sections[0], "Black", "White", "Gray", "Blue", "Red", "Gold", "Rose", "Pink"];

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [color, setColor] = useState(COLORS[0]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    setCategory(CATEGORIES[0]);
    setColor(COLORS[0]);
  }, [t]);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(data);
      setLoading(false);
    }, (error) => {
      if (error.message.includes('unavailable')) {
        console.warn('Products Fetch Issue: Firestore backend unavailable. Will retry...');
      } else {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    });
    return () => unsubscribe();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === CATEGORIES[0] || p.category === category;
    const matchesColor = color === COLORS[0] || p.color === color;
    const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
    return matchesSearch && matchesCategory && matchesColor && matchesPrice;
  });

  const HERO_SLIDES = [
    {
      id: 1,
      title: "Elevate Your Gaming Setup",
      subtitle: "Discover next-gen tech with exclusive SmartShop flash deals.",
      image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=1000",
      accent: "bg-orange-500"
    },
    {
      id: 2,
      title: "The Future of Wearables",
      subtitle: "Premium smart watches and wireless audio for the modern move.",
      image: "https://images.unsplash.com/photo-1491933382434-500287f9b54b?auto=format&fit=crop&q=80&w=1000",
      accent: "bg-blue-600"
    },
    {
      id: 3,
      title: "Curated Style, Unmatched Comfort",
      subtitle: "Shop our new autumn collection featuring premium organic materials.",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1000",
      accent: "bg-emerald-600"
    },
    {
      id: 4,
      title: "Reimagine Your Living Space",
      subtitle: "Artisan furniture and smart home decor for the perfect sanctuary.",
      image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1000",
      accent: "bg-purple-600"
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [HERO_SLIDES.length]);

  return (
    <div className="pb-20">
      {/* Hero Slider Section */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden bg-slate-900">
        <AnimatePresence initial={false}>
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
            <motion.img 
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 6, ease: "easeOut" }}
              src={HERO_SLIDES[currentSlide].image} 
              alt="Promotion" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800";
              }}
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 z-20 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <motion.div 
              key={currentSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="max-w-xl text-white"
            >
              <div className={`inline-flex items-center gap-2 ${HERO_SLIDES[currentSlide].accent} px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-6`}>
                <Zap size={14} className="fill-white" />
                <span>SmartShop Exclusive</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black font-display tracking-tight mb-6 leading-tight">
                {HERO_SLIDES[currentSlide].title}
              </h1>
              <p className="text-white/70 text-lg md:text-xl font-medium mb-10 leading-relaxed">
                {HERO_SLIDES[currentSlide].subtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                <button className="bg-white text-slate-900 px-10 py-4 rounded-2xl font-black shadow-2xl hover:scale-105 active:scale-95 transition-all">
                  Shop Now
                </button>
                <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-4 rounded-2xl font-black hover:bg-white/20 transition-all">
                  Flash Sales
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-3">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 transition-all duration-500 rounded-full ${
                currentSlide === idx ? "w-12 bg-white" : "w-2 bg-white/30 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="h-10" />

        {/* Search & Filter Sticky Bar */}
        <div className="sticky top-[85px] bg-white/90 backdrop-blur-md rounded-3xl p-3 mb-10 z-40 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
            <input 
              type="text" 
              placeholder={t.home.searchPlaceholder} 
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 rounded-2xl focus:ring-2 focus:ring-brand focus:bg-white transition-all outline-none font-medium border-transparent"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-6 py-2.5 rounded-2xl font-bold whitespace-nowrap transition-all ${
                  category === cat ? "bg-brand text-white shadow-lg shadow-brand/20" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl font-bold transition-all ${
                isFilterOpen ? "bg-black text-white" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
              }`}
            >
              <SlidersHorizontal size={18} />
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-white rounded-3xl border border-slate-100 mb-10 shadow-lg p-8 grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Pilih Warna</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`px-5 py-2 rounded-xl border-2 transition-all font-bold ${
                        color === c ? "bg-brand border-brand text-white" : "border-slate-100 text-slate-400 hover:border-slate-200"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Julat Harga: SEHINGGA RM{priceRange[1]}</label>
                <input 
                  type="range" 
                  min="0" 
                  max="2000" 
                  step="50"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                  className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand"
                />
                <div className="flex justify-between mt-2 text-xs font-bold text-slate-400">
                  <span>RM0</span>
                  <span>RM2,000+</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-white rounded-[32px] animate-pulse border border-slate-50 shadow-sm" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <motion.div 
                layout
                key={product.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -6 }}
                onClick={() => navigate(`/product/${product.id}`)}
                className="group bg-white rounded-[32px] p-3 border border-slate-100 hover:shadow-2xl hover:shadow-brand/10 transition-all duration-300 relative h-full flex flex-col cursor-pointer"
              >
                <div className="relative aspect-square overflow-hidden rounded-[24px] bg-slate-50 mb-3 shrink-0">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800";
                    }}
                  />
                  {/* Status Badges */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1.5">
                    <span className="bg-brand text-white px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tight shadow-md">
                      {t.home.mall}
                    </span>
                    <span className="bg-accent text-brand-dark px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tight shadow-md">
                      {t.home.offer}
                    </span>
                  </div>
                  
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className={`absolute top-2 right-2 w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-white/80 backdrop-blur-sm shadow-sm ${
                      isInWishlist(product.id) ? "text-brand" : "text-slate-300 hover:text-brand"
                    }`}
                  >
                    <Heart size={18} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                  </button>
                  
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                      toast.success(`${product.name} added to cart`, {
                        action: { label: 'View Cart', onClick: () => navigate('/cart') }
                      });
                    }}
                    className="absolute bottom-2 right-2 bg-brand text-white p-3 rounded-2xl shadow-xl shadow-brand/20 opacity-0 group-hover:opacity-100 hover:bg-brand-dark transition-all scale-75 group-hover:scale-100"
                  >
                    <ShoppingCart size={20} />
                  </button>
                </div>
                
                <div className="px-1 flex flex-col h-full justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-tight mb-1 group-hover:text-brand transition-colors">
                      {product.name}
                    </h3>
                  </div>
                  
                  <div className="mt-2">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className="bg-emerald-50 text-emerald-600 p-0.5 rounded border border-emerald-100">
                        <Truck size={10} />
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600">{t.home.freeShipping}</span>
                    </div>
                    
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 line-through">RM{Math.floor(product.price * 1.5)}</span>
                        <span className="text-base font-black text-brand tracking-tighter">RM{product.price}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">1.2k+ {t.home.sold}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="text-center py-24 bg-white rounded-[40px] shadow-sm border border-slate-100">
            <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="text-slate-200" size={48} />
            </div>
            <p className="text-slate-400 text-lg font-bold">{t.home.noProducts}</p>
            <button onClick={() => {setSearch(""); setCategory(CATEGORIES[0]);}} className="mt-4 text-brand font-black hover:underline">{t.home.allProducts}</button>
          </div>
        )}
      </div>
    </div>
  );
};
