import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer = () => {
  const { language } = useLanguage();
  const en = language === 'en';
  return (
    <footer className="bg-slate-900 text-white py-12 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-8 md:grid-cols-3">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 text-2xl font-black">
            <ShoppingBag className="text-brand" size={28} /> SmartShop
          </Link>
          <p className="mt-4 text-slate-300">{en ? 'Educational marketplace and ERP demonstration.' : 'Demonstrasi pasaran dan ERP untuk pembelajaran.'}</p>
        </div>
        <div className="flex flex-col gap-3 text-slate-300">
          <Link to="/" className="hover:text-white">{en ? 'Catalogue' : 'Katalog'}</Link>
          <Link to="/login" className="hover:text-white">{en ? 'Switch demo role' : 'Tukar peranan demo'}</Link>
          <a href="https://github.com/faizan200991/SmartShop" className="hover:text-white">GitHub</a>
        </div>
        <p className="text-slate-300">{en ? 'All records are fictional. No real transactions, payment services or delivery.' : 'Semua rekod adalah fiksyen. Tiada transaksi, perkhidmatan pembayaran atau penghantaran sebenar.'}</p>
      </div>
    </footer>
  );
};
