import React from 'react';
import { Bread } from '../types.ts';
import { ShoppingBag, Star, AlertTriangle, Check } from 'lucide-react';

interface BreadCardProps {
  bread: Bread;
  onBookingClick: (bread: Bread) => void;
  key?: string | number;
}

export default function BreadCard({ bread, onBookingClick }: BreadCardProps) {
  // Format price in clean IDR
  const formatIDR = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Styled Category Badge Helper
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case 'Manis':
        return 'bg-pink-100 text-pink-800 border-pink-200';
      case 'Gurih':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Gandum':
        return 'bg-amber-905 bg-orange-150 text-orange-850 text-orange-900 border-orange-200 bg-orange-50';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const isOutOfStock = bread.stock <= 0;
  const isLowStock = bread.stock > 0 && bread.stock <= 5;

  return (
    <div 
      className="card card-compact bg-white border border-rose-100/60 shadow-sm hover:shadow-xl transition-all duration-300 rounded-3xl overflow-hidden flex flex-col group h-full"
      id={`bread-card-${bread.id}`}
    >
      {/* Image Block */}
      <div className="relative pt-[70%] overflow-hidden bg-amber-50">
        <img
          src={bread.image}
          alt={bread.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Recommended Tag */}
        {bread.recommended && (
          <div className="absolute top-3 left-3 bg-orange-600 text-white rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase flex items-center gap-1 shadow-md">
            <Star className="w-3 h-3 fill-yellow-300 stroke-yellow-300" /> Best Seller
          </div>
        )}

        {/* Category Badge */}
        <div className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getCategoryTheme(bread.category)}`}>
          {bread.category}
        </div>

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
            <span className="bg-rose-600 text-white font-bold text-xs uppercase px-4 py-1.5 rounded-full shadow-lg tracking-widest">
              Stok Habis 🥖
            </span>
          </div>
        )}
      </div>

      {/* Info Block */}
      <div className="p-5 flex flex-col flex-grow text-left justify-between gap-4">
        
        <div className="flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif font-bold text-base text-amber-950 leading-tight group-hover:text-orange-700 transition-colors">
              {bread.name}
            </h3>
          </div>
          <p className="text-xs text-amber-900/75 line-clamp-2 leading-relaxed">
            {bread.description}
          </p>
        </div>

        {/* Price & Stock Counter */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-t border-rose-50 pt-3">
            <span className="text-lg font-extrabold text-orange-600 font-sans">
              {formatIDR(bread.price)}
            </span>
            
            {/* Real Stock Status indicator */}
            <div className="text-right">
              {isOutOfStock ? (
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                  Habis
                </span>
              ) : isLowStock ? (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 flex items-center gap-0.5 animate-pulse">
                  <AlertTriangle className="w-2.5 h-2.5" /> Sisa {bread.stock} pcs!
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-md border border-green-200">
                  {bread.stock} pcs tersedia
                </span>
              )}
            </div>
          </div>

          {/* Action Trigger */}
          <button
            onClick={() => onBookingClick(bread)}
            disabled={isOutOfStock}
            className={`btn btn-sm w-full rounded-2xl font-bold uppercase transition-all flex items-center justify-center gap-1.5 border-none h-10 text-xs ${
              isOutOfStock
                ? 'bg-amber-100 text-amber-400 cursor-not-allowed'
                : 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-95'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Amankan / Booking
          </button>
        </div>

      </div>
    </div>
  );
}
