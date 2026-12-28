import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '../types';
import { toast } from 'sonner';

interface WishlistContextType {
  favorites: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (id: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Product[]>(() => {
    const saved = localStorage.getItem('smartshop_demo_wishlist_v1');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('smartshop_demo_wishlist_v1', JSON.stringify(favorites));
  }, [favorites]);

  const toggleWishlist = (product: Product) => {
    setFavorites(prev => {
      const isFav = prev.some(p => p.id === product.id);
      if (isFav) {
        toast.info(`Removed from wishlist: ${product.name}`);
        return prev.filter(p => p.id !== product.id);
      } else {
        toast.success(`Saved to wishlist: ${product.name}`);
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (id: string) => favorites.some(p => p.id === id);

  return (
    <WishlistContext.Provider value={{ favorites, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};
