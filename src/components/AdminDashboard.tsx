import React, { useState } from 'react';
import { Booking, Bread } from '../types.ts';
import { 
  CheckCircle2, XCircle, Clock, Package, ShoppingBag, 
  TrendingUp, AlertTriangle, ChevronRight, RefreshCw, Plus, Minus
} from 'lucide-react';

interface AdminDashboardProps {
  outletName: string;
  adminOutletId: string;
  bookings: Booking[];
  breads: Bread[];
  onApproveBooking: (id: string) => Promise<void>;
  onRejectBooking: (id: string) => Promise<void>;
  onUpdateStock: (breadId: string, newStock: number) => Promise<void>;
  onAddBread: (bread: Omit<Bread, 'id'>) => Promise<void>;
  onToggleBreadActive: (breadId: string, isActive: boolean) => Promise<void>;
  onRefresh: () => void;
  loading: boolean;
}

export default function AdminDashboard({
  outletName,
  adminOutletId,
  bookings,
  breads,
  onApproveBooking,
  onRejectBooking,
  onUpdateStock,
  onAddBread,
  onToggleBreadActive,
  onRefresh,
  loading,
}: AdminDashboardProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [stockInputs, setStockInputs] = useState<{ [key: string]: number }>({});
  
  const [isAddingBread, setIsAddingBread] = useState(false);
  const [newBreadForm, setNewBreadForm] = useState<Partial<Bread>>({
    name: '',
    category: 'Manis',
    price: 0,
    stock: 0,
    image: '',
    description: '',
    outletId: adminOutletId,
    recommended: false,
    isActive: true
  });
  
  const [processingAdd, setProcessingAdd] = useState(false);

  const pendingBookings = bookings.filter(b => b.status === 'Pending');
  const approvedBookings = bookings.filter(b => b.status === 'Approved');
  
  // Calculate analytics
  const totalBookingsValue = bookings
    .filter(b => b.status !== 'Rejected')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const lowStockItems = breads.filter(br => br.stock <= 5);

  const formatIDR = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleString('id-ID', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  const handleApprove = async (id: string) => {
    setUpdatingId(id);
    try {
      await onApproveBooking(id);
    } catch (err: any) {
      alert(err.message || 'Gagal menyetujui pemesanan');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setUpdatingId(id);
    try {
      await onRejectBooking(id);
    } catch (err: any) {
      alert(err.message || 'Gagal menolak pemesanan');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAdjustStock = async (breadId: string, currentStock: number, change: number) => {
    const updatedStock = Math.max(0, currentStock + change);
    try {
      await onUpdateStock(breadId, updatedStock);
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah stok');
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessingAdd(true);
    try {
      if (!newBreadForm.name || !newBreadForm.image || newBreadForm.price === undefined) {
        throw new Error('Kolom Nama, Gambar, dan Harga wajib diisi');
      }
      await onAddBread({
        ...newBreadForm,
        outletId: adminOutletId,
        isActive: true,
      } as Omit<Bread, 'id'>);
      setIsAddingBread(false);
      setNewBreadForm({
        name: '',
        category: 'Manis',
        price: 0,
        stock: 0,
        image: '',
        description: '',
        outletId: adminOutletId,
        recommended: false,
        isActive: true
      });
    } catch (err: any) {
      alert(err.message || 'Gagal menambah produk.');
    } finally {
      setProcessingAdd(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="admin-dashboard-container">
      
      {/* Dashboard Brand Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="text-left">
          <div className="flex items-center gap-2 mb-1">
            <span className="badge bg-amber-950 text-amber-205 font-bold uppercase py-2 text-[10px] bg-amber-900 text-white rounded-lg px-2">Administrator Panel</span>
            {loading && <span className="loading loading-spinner text-orange-600 loading-xs"></span>}
          </div>
          <h2 className="text-2xl font-serif font-extrabold text-amber-950">
            Dasbor Pengelola Outlet
          </h2>
          <p className="text-sm text-amber-850 mt-1 font-semibold flex items-center gap-1">
            🟢 Cabang: <span className="text-orange-700 underline">{outletName}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingBread(true)}
            className="btn btn-sm bg-orange-600 hover:bg-orange-700 text-white rounded-xl border-none flex items-center gap-1.5 shadow-sm font-bold"
          >
            <Plus className="w-4 h-4" />
            Tambah Produk
          </button>
          {/* Sync panel status */}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="btn btn-outline btn-sm rounded-xl border-amber-250 text-amber-950 hover:bg-amber-100 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Segarkan Data
          </button>
        </div>
      </div>

      {/* Analytics Summary Widget Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8" id="monitoring-cards">
        
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-3xl border border-rose-100/60 shadow-sm flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6 text-yellow-600" />
          </div>
          <div>
            <span className="text-amber-900/60 text-xs font-semibold uppercase tracking-wider block">Booking Pending</span>
            <span className="text-2xl font-black text-amber-950 mt-0.5 block">{pendingBookings.length} pesanan</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-3xl border border-rose-100/60 shadow-sm flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-900 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <span className="text-amber-900/60 text-xs font-semibold uppercase tracking-wider block">Disetujui</span>
            <span className="text-2xl font-black text-amber-950 mt-0.5 block">{approvedBookings.length} pesanan</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-3xl border border-rose-100/60 shadow-sm flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-900 flex items-center justify-center font-bold">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <span className="text-amber-900/60 text-xs font-semibold uppercase tracking-wider block">Peringatan Stok</span>
            <span className={`text-2xl font-black mt-0.5 block ${lowStockItems.length > 0 ? 'text-red-650 text-red-600' : 'text-amber-950'}`}>
              {lowStockItems.length} menu tipis
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-3xl border border-rose-100/60 shadow-sm flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-900 flex items-center justify-center font-bold">
            <TrendingUp className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <span className="text-amber-900/60 text-xs font-semibold uppercase tracking-wider block">Estimasi Omzet</span>
            <span className="text-xl font-black text-orange-600 font-sans mt-0.5 block">{formatIDR(totalBookingsValue)}</span>
          </div>
        </div>

      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Left Section: Live Booking Queue */}
        <div className="lg:col-span-8 flex flex-col gap-6 text-left">
          <div className="bg-white border border-rose-100/70 p-6 rounded-3xl shadow-sm">
            
            <div className="flex justify-between items-center mb-4 border-b border-rose-50 pb-3">
              <h3 className="font-serif font-bold text-lg text-amber-950">Antrean Booking Masuk</h3>
              <span className="badge bg-amber-100 border-none text-amber-950 font-bold px-2 py-1 text-xs">Instan</span>
            </div>

            {bookings.length === 0 ? (
              <div className="py-12 text-center text-amber-900/50 flex flex-col items-center gap-2">
                <ShoppingBag className="w-12 h-12 stroke-1 opacity-50" />
                <span className="font-semibold text-sm">Belum ada booking yang masuk untuk outlet {outletName}.</span>
                <span className="text-xs">Data transaksi pelanggan akan tampil real-time di sini.</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table table-compact w-full text-xs">
                  <thead>
                    <tr className="border-b border-rose-100 bg-amber-50/40 text-amber-955 text-amber-900">
                      <th className="rounded-l-xl font-bold py-3">Rincian Booking</th>
                      <th className="font-bold py-3">Pelanggan</th>
                      <th className="font-bold py-3 text-right">Rupiah</th>
                      <th className="font-bold py-3 text-center">Status</th>
                      <th className="rounded-r-xl font-bold py-3 text-right">Aksi Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((book) => {
                      const isPending = book.status === 'Pending';
                      const isApproved = book.status === 'Approved';
                      const isRejected = book.status === 'Rejected';

                      return (
                        <tr key={book.id} className="hover:bg-amber-50/20 border-b border-rose-50">
                          
                          {/* Booking Details */}
                          <td className="py-3">
                            <div className="flex flex-col gap-0.5 text-left">
                              <span className="font-bold text-amber-950">{book.breadName}</span>
                              <span className="text-[10px] text-amber-900/60 font-mono tracking-wide">{book.id} • Qty: {book.quantity} pcs</span>
                              <span className="text-[10px] text-amber-900/50">{formatTime(book.createdAt)}</span>
                            </div>
                          </td>

                          {/* Customer info */}
                          <td className="py-3">
                            <div className="flex flex-col text-left">
                              <span className="font-medium text-amber-900">{book.userName}</span>
                              <span className="text-[10px] text-amber-900/55 max-w-[120px] truncate" title={book.userEmail}>{book.userEmail}</span>
                            </div>
                          </td>

                          {/* Money */}
                          <td className="py-3 text-right font-sans font-bold text-amber-950">
                            {formatIDR(book.totalPrice)}
                          </td>

                          {/* Status Badge */}
                          <td className="py-3 text-center">
                            {isPending && (
                              <span className="badge bg-yellow-100 text-yellow-800 border-yellow-250 text-[10px] font-bold uppercase rounded-lg">
                                <Clock className="w-2.5 h-2.5 mr-0.5" /> Pending
                              </span>
                            )}
                            {isApproved && (
                              <span className="badge bg-green-100 text-green-800 border-green-250 text-[10px] font-bold uppercase rounded-lg">
                                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" /> Approved
                              </span>
                            )}
                            {isRejected && (
                              <span className="badge bg-red-100 text-red-800 border-red-250 text-[10px] font-bold uppercase rounded-lg">
                                <XCircle className="w-2.5 h-2.5 mr-0.5" /> Rejected
                              </span>
                            )}
                          </td>

                          {/* Actions columns */}
                          <td className="py-3 text-right">
                            {isPending ? (
                              <div className="flex justify-end gap-1.5" id={`actions-${book.id}`}>
                                <button
                                  onClick={() => handleReject(book.id)}
                                  disabled={updatingId === book.id}
                                  className="btn btn-xs btn-outline btn-error rounded-md py-1 px-2 h-7"
                                  title="Tolak Reservasi"
                                >
                                  Tolak
                                </button>
                                <button
                                  onClick={() => handleApprove(book.id)}
                                  disabled={updatingId === book.id}
                                  className="btn btn-xs bg-green-600 hover:bg-green-700 text-white border-none rounded-md py-1 px-2 h-7 font-bold shadow-sm"
                                  title="Setujui Booking & Potong Stok"
                                >
                                  {updatingId === book.id ? '...' : 'Setujui ✔️'}
                                </button>
                              </div>
                            ) : (
                              <span className="text-[10px] text-amber-800 font-semibold italic">Selesai diulas</span>
                            )}
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>

        {/* Right Section: Real-time Stock Manager */}
        <div className="lg:col-span-4 flex flex-col gap-6 text-left">
          <div className="bg-white border border-rose-100/70 p-6 rounded-3xl shadow-sm">
            
            <div className="flex justify-between items-center mb-4 border-b border-rose-50 pb-3">
              <h3 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-1.5">
                <Package className="w-5 h-5 text-orange-600" />
                Manajemen Stok Roti
              </h3>
            </div>

            <p className="text-xs text-amber-900/60 leading-relaxed mb-4">
              Ubah atau tambahkan stok roti segar secara instan. Ketika Anda memperbarui stok di bawah ini, pelanggan akan langsung melihat angka tersebut di katalog utama mereka.
            </p>

            <div className="flex flex-col gap-3">
              {breads.map((br) => {
                const isUnderStocked = br.stock <= 5;
                const isZeroStock = br.stock <= 0;

                return (
                  <div 
                    key={br.id} 
                    className={`p-3 rounded-2xl border transition-all flex flex-col gap-2 ${
                      isZeroStock 
                        ? 'bg-rose-50/50 border-rose-100' 
                        : isUnderStocked 
                        ? 'bg-yellow-50/50 border-yellow-150 border-yellow-250 border-amber-200' 
                        : 'bg-amber-50/20 border-rose-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={br.image}
                        alt={br.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-cover rounded-lg border border-rose-100"
                      />
                      <div className="flex-grow flex flex-col text-left">
                        <span className="font-bold text-xs text-amber-950 truncate max-w-[140px]">{br.name}</span>
                        <span className="text-[9px] text-amber-900/65 uppercase tracking-wider font-semibold">{br.category} • {formatIDR(br.price)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-rose-50/40 pt-2 text-xs">
                      <span className="font-semibold text-amber-900 flex items-center gap-1">
                        Stok: 
                        <strong className={`font-mono ${isZeroStock ? 'text-rose-600' : isUnderStocked ? 'text-amber-700' : 'text-green-700'}`}>
                          {br.stock} pcs
                        </strong>
                      </span>

                      {/* Stock Adjustment quick actions */}
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="toggle toggle-xs toggle-success" 
                            checked={br.isActive !== false} 
                            onChange={(e) => onToggleBreadActive(br.id, e.target.checked)}
                          />
                          <span className="text-[10px] text-amber-900">{br.isActive !== false ? 'Aktif' : 'Nonaktif'}</span>
                        </label>
                        
                        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-amber-100 shadow-sm">
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(br.id, br.stock, -1)}
                            disabled={br.stock <= 0}
                            className="btn btn-ghost btn-xs btn-circle text-amber-950 disabled:text-amber-100"
                            title="Kurangi 1"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          
                          <span className="font-mono text-xs font-bold px-1.5 text-amber-950">{br.stock}</span>
                          
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(br.id, br.stock, 5)}
                            className="btn btn-ghost btn-xs btn-circle text-amber-950"
                            title="Tambah 5"
                          >
                            <Plus className="w-3 h-3 text-green-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>

      {/* Add Bread Modal */}
      {isAddingBread && (
        <div className="modal modal-open">
          <div className="modal-box bg-white text-amber-950 max-w-lg rounded-3xl p-6">
            <h3 className="font-bold text-lg mb-4 text-amber-900 border-b pb-2">Tambah Produk Roti Baru</h3>
            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              <div className="form-control">
                <label className="label text-xs font-bold pt-0"><span className="label-text text-amber-900">Nama Produk</span></label>
                <input type="text" required placeholder="Contoh: Roti Sosis Keju" className="input input-sm input-bordered bg-amber-50" 
                  value={newBreadForm.name} onChange={e => setNewBreadForm({...newBreadForm, name: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label text-xs font-bold pt-0"><span className="label-text text-amber-900">Kategori</span></label>
                  <select className="select select-sm select-bordered bg-amber-50" 
                    value={newBreadForm.category} onChange={e => setNewBreadForm({...newBreadForm, category: e.target.value as any})}
                  >
                    <option value="Manis">Manis</option>
                    <option value="Gurih">Gurih</option>
                    <option value="Gandum">Gandum</option>
                  </select>
                </div>
                <div className="form-control">
                  <label className="label text-xs font-bold pt-0"><span className="label-text text-amber-900">Harga (Rp)</span></label>
                  <input type="number" required min="0" className="input input-sm input-bordered bg-amber-50" 
                    value={newBreadForm.price} onChange={e => setNewBreadForm({...newBreadForm, price: Number(e.target.value)})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label text-xs font-bold pt-0"><span className="label-text text-amber-900">Stok Awal</span></label>
                  <input type="number" required min="0" className="input input-sm input-bordered bg-amber-50" 
                    value={newBreadForm.stock} onChange={e => setNewBreadForm({...newBreadForm, stock: Number(e.target.value)})} />
                </div>
                <div className="form-control flex flex-row items-center gap-2 mt-6">
                  <label className="cursor-pointer label flex items-center gap-2 p-0">
                    <input type="checkbox" className="checkbox checkbox-sm checkbox-warning" 
                      checked={newBreadForm.recommended} onChange={e => setNewBreadForm({...newBreadForm, recommended: e.target.checked})} />
                    <span className="label-text text-amber-900 font-bold text-xs">Rekomendasi?</span>
                  </label>
                </div>
              </div>

              <div className="form-control">
                <label className="label text-xs font-bold pt-0"><span className="label-text text-amber-900">URL Gambar</span></label>
                <input type="url" required placeholder="https://..." className="input input-sm input-bordered bg-amber-50" 
                  value={newBreadForm.image} onChange={e => setNewBreadForm({...newBreadForm, image: e.target.value})} />
              </div>

              <div className="form-control">
                <label className="label text-xs font-bold pt-0"><span className="label-text text-amber-900">Deskripsi</span></label>
                <textarea className="textarea textarea-sm textarea-bordered bg-amber-50" rows={2}
                  value={newBreadForm.description} onChange={e => setNewBreadForm({...newBreadForm, description: e.target.value})} />
              </div>

              <div className="modal-action mt-2">
                <button type="button" className="btn btn-sm btn-ghost text-amber-900" onClick={() => setIsAddingBread(false)} disabled={processingAdd}>
                  Batal
                </button>
                <button type="submit" className="btn btn-sm bg-orange-600 hover:bg-orange-700 text-white border-none font-bold shadow-sm" disabled={processingAdd}>
                  {processingAdd ? <span className="loading loading-spinner loading-xs"></span> : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop bg-amber-900/40" onClick={() => !processingAdd && setIsAddingBread(false)}></div>
        </div>
      )}

    </div>
  );
}
