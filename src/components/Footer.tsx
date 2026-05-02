import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer = () => {
  const { t } = useLanguage();
  
  return (
    <footer className="bg-slate-900 text-white pt-24 pb-12 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Info */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="bg-brand w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20 group-hover:rotate-12 transition-transform">
                <ShoppingBag className="text-white" size={24} />
              </div>
              <span className="text-2xl font-black font-display tracking-tight uppercase">Smart<span className="text-brand">Shop</span></span>
            </Link>
            <p className="text-slate-400 font-medium leading-relaxed">
              Premium e-commerce experience inspired by the best, delivered with love for our Malaysian community.
            </p>
            <div className="flex gap-4">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:bg-brand hover:text-white transition-all">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500 mb-8">Category</h4>
            <ul className="space-y-4">
              {["Tech & Gadgets", "Fashion Wear", "Home & Living", "Beauty & Care"].map((item) => (
                <li key={item}>
                  <Link to="/" className="text-slate-400 hover:text-brand font-bold transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500 mb-8">Help Center</h4>
            <ul className="space-y-4">
              {["Track Order", "How to Buy", "Payment Methods", "Refund Policy"].map((item) => (
                <li key={item}>
                  <Link to="/orders" className="text-slate-400 hover:text-brand font-bold transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500 mb-8">Contact Us</h4>
            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <Mail className="text-brand shrink-0" size={20} />
                <span className="text-slate-400 font-bold">hello@smartshop.com</span>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="text-brand shrink-0" size={20} />
                <span className="text-slate-400 font-bold">+60 3-1234 5678</span>
              </li>
              <li className="flex items-start gap-4">
                <MapPin className="text-brand shrink-0" size={20} />
                <span className="text-slate-400 font-bold">Jalan Pinang, 50450 Kuala Lumpur, Malaysia</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-500 text-sm font-black uppercase tracking-widest">
            © 2026 SmartShop. All rights reserved.
          </p>
          <div className="flex gap-8 group">
            <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="Paypal" className="h-6 opacity-30 hover:opacity-100 grayscale hover:grayscale-0 transition-all cursor-pointer" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6 opacity-30 hover:opacity-100 grayscale hover:grayscale-0 transition-all cursor-pointer" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-6 opacity-30 hover:opacity-100 grayscale hover:grayscale-0 transition-all cursor-pointer" />
          </div>
        </div>
      </div>
    </footer>
  );
};
