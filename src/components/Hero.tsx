import React from 'react';
import { Compass, Clock, Award, ShieldCheck } from 'lucide-react';

export default function Hero() {
  return (
    <div className="relative overflow-hidden bg-caramel-toast-gradient text-white py-12 px-4 shadow-inner" id="hero-banner">
      {/* Decorative Warm Sourdough Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400/20 blur-[100px] rounded-full pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* Pitch Statement */}
        <div className="md:col-span-7 flex flex-col items-start text-left gap-4">
          <div className="inline-flex items-center gap-1.5 bg-yellow-400 text-amber-950 font-bold px-3 py-1 rounded-full text-xs tracking-wide uppercase">
            <span>🥖 Terbuka untuk Booking Hari Ini!</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-serif font-extrabold tracking-tight leading-tight">
            Sensasi Roti Panggang Madu & Gandum Alami <span className="text-yellow-400">Terhangat</span>
          </h1>
          
          <p className="text-amber-105 text-amber-50 leading-relaxed text-sm max-w-xl">
            Selamat datang di <strong className="text-yellow-200">tokorotiku</strong>. Kami memanggang roti artisan berkualitas tinggi dengan ragi alami pilihan. Amankan stok roti favorit Anda di outlet terdekat sebelum kehabisan melalui sistem booking instan!
          </p>

          <div className="w-full h-[1px] bg-white/20 my-2"></div>

          {/* Core Values badges */}
          <div className="grid grid-cols-3 gap-4 w-full">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-yellow-300">
                <Clock className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="font-bold text-xs block text-white">Dipanggang Segar</span>
                <span className="text-[10px] text-amber-100 block">Setiap jam 06.00</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-yellow-300">
                <Award className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="font-bold text-xs block text-white">Ragi Organik</span>
                <span className="text-[10px] text-amber-100 block">Fermentasi 24 Jam</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-yellow-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="font-bold text-xs block text-white">Antrean Bebas</span>
                <span className="text-[10px] text-amber-100 block">Ambil di Outlet</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Interactive Callout Image Card */}
        <div className="md:col-span-5 relative">
          <div className="relative rounded-3xl overflow-hidden border-4 border-white/25 shadow-2xl bg-amber-900 group">
            <img 
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80" 
              alt="Fresh sourdough breads on wheat background" 
              referrerPolicy="no-referrer"
              className="w-full h-56 md:h-64 object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            {/* Soft Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5 text-left">
              <span className="text-[10px] tracking-wider uppercase font-bold text-yellow-400">Rekomendasi Pemindai Rasa</span>
              <h2 className="text-lg font-serif font-bold text-white mt-0.5">Roti Gandum Madu Karamel</h2>
              <p className="text-xs text-amber-200 mt-1">Gandum utuh berserat tinggi yang dipanggang dengan baluran glasir karamel gurih.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
