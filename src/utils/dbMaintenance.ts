import { db, collection, getDocs, deleteDoc, doc, addDoc, serverTimestamp, writeBatch, auth, setDoc } from '../firebase';
import { Product } from '../types';

/**
 * Script to seed 50 diverse, high-quality products into the database.
 */
export const seed50Products = async () => {
  const currentUserId = auth.currentUser?.uid || 'demo-seller-1';
  
  const techProducts = [
    { name: "Pro-X Gaming Laptop", price: 1899, category: "Tech", color: "Black", imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80", description: "High-performance gaming laptop with RTX 4080 and 32GB RAM." },
    { name: "UltraWide 49\" Curved Monitor", price: 1299, category: "Tech", color: "Gray", imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80", description: "Immersive 49-inch curved display for ultimate productivity and gaming." },
    { name: "Audiophile Wireless ANC Headphones", price: 349, category: "Tech", color: "Silver", imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80", description: "Premium noise-canceling headphones with 40-hour battery life." },
    { name: "Smart Watch Elite Series", price: 599, category: "Tech", color: "Black", imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80", description: "Advanced health tracking and cellular connectivity." },
    { name: "Mechanical RGB Keyboard", price: 159, category: "Tech", color: "White", imageUrl: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80", description: "Tactile typing experience with customizable lighting." },
    { name: "Mirrorless 4K Camera", price: 2100, category: "Tech", color: "Black", imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80", description: "Professional grade mirrorless camera with 24MP sensor." },
    { name: "Smart Home Hub Pro", price: 199, category: "Tech", color: "White", imageUrl: "https://images.unsplash.com/photo-1558002038-103390604297?auto=format&fit=crop&w=800&q=80", description: "Centralize your home automation with voice control." },
    { name: "Portable SSD 2TB", price: 179, category: "Tech", color: "Blue", imageUrl: "https://images.unsplash.com/photo-1597003463372-68a83d47c4de?auto=format&fit=crop&w=800&q=80", description: "Blazing fast read/write speeds for creators on the go." },
    { name: "Duo-Pad Wireless Charger", price: 79, category: "Tech", color: "Gray", imageUrl: "https://images.unsplash.com/photo-1615567675159-e248c3021d3f?auto=format&fit=crop&w=800&q=80", description: "Charge your phone and earbuds simultaneously." },
    { name: "Thunderbolt 4 Docking Station", price: 299, category: "Tech", color: "Silver", imageUrl: "https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?auto=format&fit=crop&w=800&q=80", description: "Expand your connectivity with multiple 4K displays and power delivery." }
  ];

  const fashionProducts = [
    { name: "Signature Trench Coat", price: 450, category: "Fashion", color: "Beige", imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80", description: "Timeless outerwear piece for any season." },
    { name: "Urban Runner Sneakers", price: 180, category: "Fashion", color: "White", imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80", description: "Breathable mesh sneakers with ultimate cushioning." },
    { name: "Luxe Cashmere Sweater", price: 290, category: "Fashion", color: "Camel", imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80", description: "Ultra-soft 100% cashmere for sophisticated warmth." },
    { name: "Selvedge Slim Denim", price: 140, category: "Fashion", color: "Indigo", imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", description: "High-quality raw denim that ages beautifully." },
    { name: "Minimalist Leather Tote", price: 320, category: "Fashion", color: "Brown", imageUrl: "https://images.unsplash.com/photo-1584917033904-491bb3c3c142?auto=format&fit=crop&w=800&q=80", description: "Spacious everyday bag made from Italian leather." },
    { name: "Polarized Aviator Shades", price: 165, category: "Fashion", color: "Gold", imageUrl: "https://images.unsplash.com/photo-1511499767350-a1590fdb7351?auto=format&fit=crop&w=800&q=80", description: "Classic style with superior optical clarity and UV protection." },
    { name: "Classic Oxford Shirt", price: 85, category: "Fashion", color: "Blue", imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80", description: "Versatile button-down for professional or casual looks." },
    { name: "Oversized Graphic Hoodie", price: 110, category: "Fashion", color: "Black", imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80", description: "Streetwear aesthetic with cozy heavy-weight cotton." },
    { name: "Wool Blend Fedoara", price: 75, category: "Fashion", color: "Black", imageUrl: "https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=800&q=80", description: "Refined statement accessory for your ensemble." },
    { name: "Automatic Skeleton Watch", price: 1200, category: "Fashion", color: "Silver", imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80", description: "Intricate mechanical time-piece with visible movement." }
  ];

  const homeProducts = [
    { name: "Velvet Sculptural Sofa", price: 2100, category: "Home", color: "Emerald", imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80", description: "Modern statement sofa with plush velvet upholstery." },
    { name: "Solid Oak Dining Table", price: 1500, category: "Home", color: "Natural", imageUrl: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80", description: "Hand-crafted dining table designed for a lifetime." },
    { name: "Geometric Floor Lamp", price: 220, category: "Home", color: "Gold", imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed657fa97a?auto=format&fit=crop&w=800&q=80", description: "Artistic lighting focus for your living area." },
    { name: "Egyptian Cotton Bedding", price: 380, category: "Home", color: "White", imageUrl: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80", description: "600 thread count sheets for a hotel-grade sleep experience." },
    { name: "Cast Iron Dutch Oven", price: 185, category: "Home", color: "Red", imageUrl: "https://images.unsplash.com/photo-1584990344619-358d6016e788?auto=format&fit=crop&w=800&q=80", description: "Professional grade cookware for slow-cooking and baking." },
    { name: "Abstract Canvas Art", price: 420, category: "Home", color: "Multi", imageUrl: "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=800&q=80", description: "Gallery quality abstract painting to elevate your walls." },
    { name: "Smart Air Purifier", price: 350, category: "Home", color: "White", imageUrl: "https://images.unsplash.com/photo-1585435421671-0c1676763909?auto=format&fit=crop&w=800&q=80", description: "HEPA filtration system for medical-grade air quality." },
    { name: "Walnut Floating Shelves", price: 145, category: "Home", color: "Brown", imageUrl: "https://images.unsplash.com/photo-1594913785162-e6785b42fbb1?auto=format&fit=crop&w=800&q=80", description: "Pack of 3 solid walnut shelves with invisible mounting." },
    { name: "Weighted Therapy Blanket", price: 199, category: "Home", color: "Gray", imageUrl: "https://images.unsplash.com/photo-1583847268964-b28dc2f51ac9?auto=format&fit=crop&w=800&q=80", description: "Calming pressure for better sleep and anxiety relief." },
    { name: "Automatic Espresso Machine", price: 899, category: "Home", color: "Silver", imageUrl: "https://images.unsplash.com/photo-1520690214124-2405c5217036?auto=format&fit=crop&w=800&q=80", description: "One-touch bean-to-cup coffee experience." }
  ];

  const lifestyleProducts = [
    { name: "Natural Rubber Yoga Mat", price: 125, category: "Lifestyle", color: "Teal", imageUrl: "https://images.unsplash.com/photo-1592419044706-39796d40f98c?auto=format&fit=crop&w=800&q=80", description: "High-grip eco-friendly mat for pilates and yoga." },
    { name: "Stainless Steel Insulated Flask", price: 55, category: "Lifestyle", color: "Navy", imageUrl: "https://images.unsplash.com/photo-1602143399827-70590c7aa20e?auto=format&fit=crop&w=800&q=80", description: "Keeps beverages cold for 24 hours or hot for 12 hours." },
    { name: "Adjustable Dumbbell Set", price: 450, category: "Lifestyle", color: "Black", imageUrl: "https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?auto=format&fit=crop&w=800&q=80", description: "Space-saving home gym equipment with rapid weight adjustment." },
    { name: "Solar Power Bank 30k", price: 110, category: "Lifestyle", color: "Orange", imageUrl: "https://images.unsplash.com/photo-1585338107529-13afc5f0141f?auto=format&fit=crop&w=800&q=80", description: "Rugged power source for outdoor expeditions." },
    { name: "Premium Leather Skateboard", price: 280, category: "Lifestyle", color: "Natural", imageUrl: "https://images.unsplash.com/photo-1520156582989-53a5c977937e?auto=format&fit=crop&w=800&q=80", description: "Hand-crafted cruiser board for style and speed." },
    { name: "Portable Hammock Set", price: 95, category: "Lifestyle", color: "Green", imageUrl: "https://images.unsplash.com/photo-1510114927103-6052beead468?auto=format&fit=crop&w=800&q=80", description: "Ultralight camping hammock with tree-friendly straps." },
    { name: "Smart Electric Scooter", price: 1100, category: "Lifestyle", color: "Black", imageUrl: "https://images.unsplash.com/photo-1558981403-c5f91cbba527?auto=format&fit=crop&w=800&q=80", description: "Foldable urban commuter scooter with 40km range." },
    { name: "Wireless Smart Skipping Rope", price: 65, category: "Lifestyle", color: "White", imageUrl: "https://images.unsplash.com/photo-1544216717-3b95dee9c115?auto=format&fit=crop&w=800&q=80", description: "Track your jumps and calories with mobile app sync." },
    { name: "Mountain Hiking Backpack", price: 240, category: "Lifestyle", color: "Grey", imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", description: "65L capacity with ergonomic support and rain cover." },
    { name: "Professional Tennis Racket", price: 320, category: "Lifestyle", color: "Red", imageUrl: "https://images.unsplash.com/photo-1622279457486-62dcc4a4b1ca?auto=format&fit=crop&w=800&q=80", description: "Carbon-fiber frame for explosive power and control." }
  ];

  const beautyProducts = [
    { name: "Radiance Vitamin C Serum", price: 85, category: "Beauty", color: "Yellow", imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80", description: "Highly potent antioxidant serum for glowing skin." },
    { name: "Organic Argan Oil", price: 45, category: "Beauty", color: "Amber", imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=800&q=80", description: "Cold-pressed pure Moroccan oil for hair and skin." },
    { name: "Ionic Hair Dryer Pro", price: 220, category: "Beauty", color: "Pink", imageUrl: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=800&q=80", description: "Fast-drying technology with friz-reduction technology." },
    { name: "Artisan Fragrance Mist", price: 130, category: "Beauty", color: "Blue", imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80", description: "Unique boutique scent with notes of bergamot and cedar." },
    { name: "Matte Liquid Lipstick Set", price: 95, category: "Beauty", color: "Rose", imageUrl: "https://images.unsplash.com/photo-1586776977607-310e9c725c37?auto=format&fit=crop&w=800&q=80", description: "Long-wear waterproof pigments in 10 essential shades." },
    { name: "Luxury Bath Salts", price: 35, category: "Beauty", color: "Pink", imageUrl: "https://images.unsplash.com/photo-1584949514123-474cfa705df2?auto=format&fit=crop&w=800&q=80", description: "Mineral-rich Himalayan salts for ultimate relaxation." },
    { name: "Ultrasonic Facial Cleanser", price: 160, category: "Beauty", color: "Mint", imageUrl: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=800&q=80", description: "Deep-cleaning vibration technology for clear pores." },
    { name: "Bamboo Makeup Brush Set", price: 75, category: "Beauty", color: "Natural", imageUrl: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80", description: "Eco-friendly synthetic bristles for professional application." },
    { name: "Silk Sleeping Mask", price: 40, category: "Beauty", color: "Black", imageUrl: "https://images.unsplash.com/photo-1583209814683-c023dd293cc6?auto=format&fit=crop&w=800&q=80", description: "100% Mulberry silk for uninterrupted beauty sleep." },
    { name: "Electric Facial Steamer", price: 110, category: "Beauty", color: "White", imageUrl: "https://images.unsplash.com/photo-1591130901020-efec443b37ea?auto=format&fit=crop&w=800&q=80", description: "Home spa treatment for deep hydration and detox." }
  ];

  const allProducts = [...techProducts, ...fashionProducts, ...homeProducts, ...lifestyleProducts, ...beautyProducts];

  for (const product of allProducts) {
    await addDoc(collection(db, 'products'), {
      ...product,
      sellerId: currentUserId,
      createdAt: serverTimestamp()
    });
  }
  
  console.log(`Seeded 50 high-quality products.`);
};

/**
 * Script to clear all products and orders from the database.
 */
export const seedFullDemoSuite = async () => {
  try {
    // Clear first as requested
    await clearDatabase();

    const demoSellers = [
      {
        uid: 'demo-seller-1',
        email: 'merchant.one@nexus.com',
        displayName: 'Nexus Merchant One',
        role: 'seller',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=merchant1',
        isAdmin: false,
        createdAt: serverTimestamp()
      },
      {
        uid: 'demo-seller-2',
        email: 'global.trade@nexus.com',
        displayName: 'Global Trade Hub',
        role: 'seller',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=globaltrade',
        isAdmin: false,
        createdAt: serverTimestamp()
      }
    ];

    // 1. Create Sellers
    for (const s of demoSellers) {
      await setDoc(doc(db, 'users', s.uid), s);
    }

    // 2. Create 50 Products
    await seed50Products();

    return true;
  } catch (error) {
    console.error('Seed Error:', error);
    throw error;
  }
};

export const clearDatabase = async () => {
  const collections = ['products', 'orders', 'users'];
  
  for (const collName of collections) {
    try {
      const collRef = collection(db, collName);
      const snapshot = await getDocs(collRef);
      const batch = writeBatch(db);
      
      let count = 0;
      snapshot.docs.forEach((d) => {
        // Don't delete the admin user profile during clear if you want to stay logged in
        if (collName === 'users' && (d.data().email === 'zikrullahk96@gmail.com' || d.data().isAdmin === true)) return;
        
        batch.delete(d.ref);
        count++;
      });
      
      if (count > 0) {
        await batch.commit();
      }
      console.log(`Cleared ${count} documents from collection: ${collName}`);
    } catch (e) {
      console.error(`Error clearing collection ${collName}:`, e);
      throw e;
    }
  }
};

