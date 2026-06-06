import React, { useState, useEffect } from 'react';
import { Bread } from '../types.ts';
import { X, CheckCircle, Calculator, Loader2 } from 'lucide-react';

interface BookingModalProps {
  bread: Bread | null;
  outletName: string;
  onClose: () => void;
  onConfirm: (quantity: number) => Promise<void>;
}

export default function BookingModal({ bread, outletName, onClose, onConfirm }: BookingModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setQuantity(1);
    setSuccess(false);
    setErrorMsg('');
  }, [bread]);

  if (!bread) return null;

  const unitPrice = bread.price;
  const totalPrice = unitPrice * quantity;

  const handleIncrement = () => {
    if (quantity < bread.stock) {
      setQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (quantity > bread.stock) {
      setErrorMsg(`Maaf, jumlah booking melebihi stok yang tersedia.`);
      return;
    }

    setLoading(true);
    try {
      await onConfirm(quantity);
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal untuk melakukan booking. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const formatIDR = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" id="booking-modal-overlay">
      <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-rose-100 flex flex-col text-left">
        
        {/* Header Block */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-50 bg-amber-50/50">
          <div>
            <h2 className="text-lg font-serif font-bold text-amber-950">Konfirmasi Booking Roti</h2>
            <p className="text-xs text-amber-900/60 mt-0.5">Penjemputan di outlet: <strong className="text-amber-900">{outletName}</strong></p>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-circle btn-sm text-amber-950 hover:bg-rose-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success animation block */}
        {success ? (
          <div className="p-8 flex flex-col items-center justify-center gap-4 text-center my-6">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center animate-bounce shadow">
              <CheckCircle className="w-10 h-10" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-amber-950">Booking Berhasil Amankan!</h3>
              <p className="text-sm text-green-700 font-semibold mt-1">Status: PENDING</p>
              <p className="text-xs text-amber-900/60 mt-2">
                Segera hubungi outlet untuk konfirmasi atau tunggu persetujuan admin.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
            
            {/* Bread Details */}
            <div className="flex gap-4 p-3 bg-amber-50/30 rounded-2xl border border-amber-100">
              <img
                src={bread.image}
                alt={bread.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-cover rounded-xl border border-rose-100"
              />
              <div className="flex flex-col justify-center text-left">
                <span className="text-[10px] uppercase font-bold text-orange-600 tracking-wider mb-0.5">{bread.category}</span>
                <h4 className="font-serif font-bold text-amber-950 text-sm leading-tight">{bread.name}</h4>
                <span className="text-xs text-amber-900/70 mt-1 font-semibold">{formatIDR(bread.price)} / pcs</span>
              </div>
            </div>

            {/* Quantity Controls */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-sm">
                <label className="font-semibold text-amber-950">Pilih Jumlah Booking</label>
                <span className="text-xs text-amber-900/60 font-medium">Stok Tersedia: {bread.stock} pcs</span>
              </div>
              
              <div className="flex items-center justify-between gap-4 mt-1">
                <div className="join border border-amber-200 rounded-2xl overflow-hidden bg-amber-50/20">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="btn btn-ghost join-item px-4 border-none text-xl text-amber-950 disabled:text-amber-100"
                  >
                    -
                  </button>
                  <span className="join-item flex items-center justify-center px-6 font-mono font-bold text-amber-950 text-base min-w-[50px]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={quantity >= bread.stock}
                    className="btn btn-ghost join-item px-4 border-none text-xl text-amber-950 disabled:text-amber-100"
                  >
                    +
                  </button>
                </div>
                
                <div className="text-right">
                  <span className="text-xs text-amber-900/50 block">Estimasi Total</span>
                  <span className="text-xl font-extrabold text-orange-600 font-sans block">
                    {formatIDR(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="alert alert-error rounded-xl text-xs py-2 px-3 border border-red-200">
                <span className="text-red-800 font-semibold">{errorMsg}</span>
              </div>
            )}

            {/* Call Action buttons */}
            <div className="grid grid-cols-2 gap-3 border-t border-rose-50 pt-4 mt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline rounded-2xl border-amber-250 text-amber-950 hover:bg-amber-100 font-bold"
              >
                Kembali
              </button>
              
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary rounded-2xl bg-orange-600 hover:bg-orange-700 text-white border-none font-bold"
              >
                {loading ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="w-4 h-4 animate-spin" /> Booking...
                  </span>
                ) : (
                  'Selesaikan Booking'
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
