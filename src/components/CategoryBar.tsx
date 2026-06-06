import React, { useState } from 'react';
import { Search, Compass, MapPin, Sparkles, Navigation } from 'lucide-react';
import { Outlet } from '../types.ts';

interface CategoryBarProps {
  outlets: Outlet[];
  selectedOutletId: string;
  onChangeOutlet: (id: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  sortBy: 'distance' | 'recommended';
  onChangeSortBy: (sort: 'distance' | 'recommended') => void;
  userCoordinates: { latitude: number; longitude: number } | null;
  onFetchLocation: () => void;
  loadingLocation: boolean;
}

export default function CategoryBar({
  outlets,
  selectedOutletId,
  onChangeOutlet,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onChangeSearchQuery,
  sortBy,
  onChangeSortBy,
  userCoordinates,
  onFetchLocation,
  loadingLocation,
}: CategoryBarProps) {
  const categories = ['Semua', 'Manis', 'Gurih', 'Gandum'];

  return (
    <div className="bg-white/80 border-b border-rose-100 py-6 px-4" id="category-bar-container">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Row 1: Search & Sort */}
        <div className="grid lg:grid-cols-12 gap-4 items-center">
          
          {/* Real-time search bar */}
          <div className="lg:col-span-12 xl:col-span-5 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-amber-900">
              <Search className="w-5 h-5 opacity-60" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="Cari roti hangat pilihanmu di sini... (cth: Gandum, Keju, Babka)"
              className="input input-bordered w-full pl-11 rounded-2xl bg-amber-50/45 focus:bg-white border-amber-200 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm h-12"
              id="search-input"
            />
          </div>

          {/* Sorting controls */}
          <div className="lg:col-span-12 xl:col-span-7 flex flex-wrap items-center justify-start xl:justify-end gap-3 text-xs">
            <span className="font-semibold text-amber-900 flex items-center gap-1">
              <Compass className="w-4 h-4 text-orange-600" /> Urutan Outlet:
            </span>
            
            <div className="join bg-amber-100/50 p-1 rounded-xl border border-amber-200">
              <button
                onClick={() => onChangeSortBy('recommended')}
                className={`join-item btn btn-xs border-none rounded-lg ${
                  sortBy === 'recommended'
                    ? 'bg-amber-900 text-white font-bold'
                    : 'bg-transparent text-amber-950 hover:bg-amber-200/50'
                }`}
              >
                <Sparkles className="w-3 h-3" /> Rekomendasi
              </button>
              
              <button
                onClick={() => onChangeSortBy('distance')}
                className={`join-item btn btn-xs border-none rounded-lg ${
                  sortBy === 'distance'
                    ? 'bg-amber-950 text-white font-bold'
                    : 'bg-transparent text-amber-950 hover:bg-amber-200/50'
                }`}
              >
                <Navigation className="w-3 h-3" /> Outlet Terdekat
              </button>
            </div>

            {/* Geolocation Trigger */}
            <button
              onClick={onFetchLocation}
              disabled={loadingLocation}
              className={`btn btn-xs rounded-lg flex items-center gap-1 ${
                userCoordinates 
                  ? 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200' 
                  : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
              }`}
            >
              <MapPin className="w-3 h-3" />
              {loadingLocation ? 'Memindai...' : userCoordinates ? 'Lokasi Aktif' : 'Gunakan Geolocation'}
            </button>
          </div>

        </div>

        {/* Row 2: Category Chips & Outlet Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-rose-50 pt-4">
          
          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0" id="category-chips">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`btn btn-sm rounded-full px-5 transition-all text-xs font-semibold uppercase tracking-wider ${
                  (selectedCategory === cat || (cat === 'Semua' && !selectedCategory))
                    ? 'bg-orange-600 hover:bg-orange-700 text-white border-none shadow-md shadow-orange-500/10'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-250/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Active Outlet Selection dropdown */}
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold text-amber-900">Pilih Cabang Outlet:</span>
            <select
              value={selectedOutletId}
              onChange={(e) => onChangeOutlet(e.target.value)}
              className="select select-bordered select-sm rounded-xl border-amber-200 text-amber-950 font-medium focus:border-orange-500 bg-amber-50/50"
              id="outlet-dropdown"
            >
              <option value="" disabled>Pilih Outlet Toko...</option>
              {outlets.map((ot) => (
                <option key={ot.id} value={ot.id}>
                  📍 {ot.name}
                </option>
              ))}
            </select>
          </div>

        </div>

      </div>
    </div>
  );
}
