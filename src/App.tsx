import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header.tsx';
import Hero from './components/Hero.tsx';
import CategoryBar from './components/CategoryBar.tsx';
import BreadCard from './components/BreadCard.tsx';
import BookingModal from './components/BookingModal.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';

import { auth, googleAuthProvider, db } from './lib/firebase.ts';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  runTransaction
} from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { Outlet, Bread, Booking, CustomUser } from './types.ts';
import { Compass, Clock, CheckCircle2, XCircle, ShoppingBag, MapPin, AlertCircle, Sparkles, Navigation } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<CustomUser | null>(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  // App States
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [breads, setBreads] = useState<Bread[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedOutletId, setSelectedOutletId] = useState<string>('outlet_denpasar'); // default to Denpasar (Principal)
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Geolocation and Sort States
  const [sortBy, setSortBy] = useState<'distance' | 'recommended'>('recommended');
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Interaction Modal orchestration States
  const [activeBookingBread, setActiveBookingBread] = useState<Bread | null>(null);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [authIdToken, setAuthIdToken] = useState<string | null>(null);

  // Helper: Haversine Geolocation Distance Calculator (in km)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth default radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // 1. Listen for true Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user: User | null) => {
      if (user) {
        try {
          const idToken = await user.getIdToken();
          setAuthIdToken(idToken);
          
          // Verify if the user's email matches adminEmail of any outlet
          const outletsSnapshot = await getDocs(
            query(collection(db, "outlets"), where("adminEmail", "==", user.email))
          );

          let isAdmin = false;
          let adminOutletId = undefined;

          if (!outletsSnapshot.empty) {
            const outletDoc = outletsSnapshot.docs[0];
            const outletData = outletDoc.data();
            isAdmin = true;
            adminOutletId = outletData.id;
          }
          
          setCurrentUser({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || 'User',
            isAdmin,
            adminOutletId
          });

          // Automatically direct verified admins to dashboard
          if (isAdmin) {
            setIsAdminMode(true);
            if (adminOutletId) {
              setSelectedOutletId(adminOutletId);
            }
          }
        } catch (err: any) {
          console.error("Error setting user credentials:", err);
        }
      } else {
        // Only clear if we are not currently simulating a Demo user
        setCurrentUser(prev => {
          if (prev?.uid && prev.uid.startsWith('demo_')) return prev;
          return null;
        });
        setAuthIdToken(null);
        setIsAdminMode(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 1.5. Resilient Client-Side Seeder function
  const seedDatabaseIfNeeded = async () => {
    try {
      const snap = await getDocs(collection(db, "outlets"));
      if (snap.empty) {
        console.log("Seeding data directly from client...");
        const initialOutlets = [
          {
            id: "outlet_denpasar",
            name: "Tokorotiku - Denpasar (Utama)",
            address: "Jl. Teuku Umar No. 88, Denpasar, Bali",
            adminEmail: "agengp360@gmail.com",
            latitude: -8.6738,
            longitude: 115.2104
          },
          {
            id: "outlet_ubud",
            name: "Tokorotiku - Ubud",
            address: "Jl. Raya Ubud No. 12, Ubud, Gianyar, Bali",
            adminEmail: "adminubud@tokorotiku.com",
            latitude: -8.5069,
            longitude: 115.2624
          },
          {
            id: "outlet_seminyak",
            name: "Tokorotiku - Seminyak",
            address: "Jl. Kayu Aya No. 45, Seminyak, Kuta, Bali",
            adminEmail: "adminseminyak@tokorotiku.com",
            latitude: -8.6826,
            longitude: 115.1554
          }
        ];

        for (const ot of initialOutlets) {
          await setDoc(doc(db, "outlets", ot.id), ot);
        }

        const initialBreads = [
          {
            id: "denpasar_gandum_madu",
            outletId: "outlet_denpasar",
            name: "Roti Gandum Madu Karamel",
            category: "Gandum",
            price: 18500,
            stock: 12,
            image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
            description: "Roti gandum utuh yang diperkaya madu karamel organik, bertekstur lembut dengan serat tinggi.",
            recommended: true
          },
          {
            id: "denpasar_keju_gurih",
            outletId: "outlet_denpasar",
            name: "Roti Keju Panggang Emas",
            category: "Gurih",
            price: 14500,
            stock: 20,
            image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
            description: "Roti panggang dengan lumatan keju cheddar melimpah dan taburan oregano kering khas Bali.",
            recommended: true
          },
          {
            id: "denpasar_strawberry_sweet",
            outletId: "outlet_denpasar",
            name: "Roti Manis Selai Stroberi",
            category: "Manis",
            price: 11000,
            stock: 25,
            image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80",
            description: "Roti manis berisikan selai stroberi segar olahan tangan dengan topping remah gula kelapa padat.",
            recommended: false
          },
          {
            id: "denpasar_abonsapi",
            outletId: "outlet_denpasar",
            name: "Roti Abon Sapi Pedas",
            category: "Gurih",
            price: 16500,
            stock: 15,
            image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
            description: "Gulungan roti empuk berlumuran mayones pedas dan abon sapi berkualitas tinggi.",
            recommended: true
          },
          {
            id: "ubud_gandum_murni",
            outletId: "outlet_ubud",
            name: "Roti Gandum Lembah Ubud",
            category: "Gandum",
            price: 19500,
            stock: 8,
            image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
            description: "Roti gandum murni tanpa bahan pengawet dengan ragi alami khas udara sejuk Ubud.",
            recommended: true
          },
          {
            id: "ubud_croissant_almond",
            outletId: "outlet_ubud",
            name: "Croissant Almond Butter Semurni",
            category: "Manis",
            price: 22000,
            stock: 15,
            image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80",
            description: "Pastry mentega berlapis renyah yang diisi krim almond manis dan ditaburi kacang almond panggang.",
            recommended: true
          },
          {
            id: "ubud_garlic_bread",
            outletId: "outlet_ubud",
            name: "Roti Bawang Gurih Herbal",
            category: "Gurih",
            price: 13000,
            stock: 18,
            image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
            description: "Roti dengan olesan mentega bawang putih pekat dan racikan rempah rosemary Ubud.",
            recommended: false
          },
          {
            id: "seminyak_sourdough",
            outletId: "outlet_seminyak",
            name: "Sourdough Gandum Mewah",
            category: "Gandum",
            price: 26000,
            stock: 5,
            image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
            description: "Sourdough artisan fermentasi 24 jam dengan kerak renyah yang kaya cita rasa gandum premium.",
            recommended: true
          },
          {
            id: "seminyak_chocolate_babka",
            outletId: "outlet_seminyak",
            name: "Choco Swirl Babka",
            category: "Manis",
            price: 18000,
            stock: 12,
            image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80",
            description: "Roti ragi gurih berpilin selai cokelat pekat Belgia dengan rempah kayumanis manis.",
            recommended: true
          },
          {
            id: "seminyak_sausage_puff",
            outletId: "outlet_seminyak",
            name: "Sosis Puff Flaky Cheese",
            category: "Gurih",
            price: 19500,
            stock: 10,
            image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
            description: "Sosis sapi premium berbalut puff pastry mentega berlapis, diselimuti taburan keju parmesan.",
            recommended: false
          }
        ];

        for (const bread of initialBreads) {
          await setDoc(doc(db, "breads", bread.id), bread);
        }
        console.log("Seeding done!");
      }
    } catch (e) {
      console.error("Client side seeding error:", e);
    }
  };

  // 2. Fetch Bakeries / Outlets
  const fetchOutlets = async () => {
    try {
      await seedDatabaseIfNeeded();
      const snap = await getDocs(collection(db, "outlets"));
      const list: Outlet[] = [];
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Outlet);
      });
      setOutlets(list);
    } catch (err: any) {
      setNetworkError(`Gagal mendapatkan outlet: ${err.message || err}`);
      setOutlets([]);
    }
  };

  // 3. Fetch Breads Catalog per configurations
  const fetchBreads = useCallback(async () => {
    try {
      let breadsQuery = query(collection(db, "breads"));
      if (selectedOutletId) {
        breadsQuery = query(breadsQuery, where("outletId", "==", selectedOutletId));
      }
      if (selectedCategory && selectedCategory !== 'Semua') {
        breadsQuery = query(breadsQuery, where("category", "==", selectedCategory));
      }

      const snap = await getDocs(breadsQuery);
      const list: Bread[] = [];
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Bread);
      });
      setBreads(list);
    } catch (err: any) {
      console.error("Gagal mendapatkan roti:", err);
      setBreads([]);
    }
  }, [selectedOutletId, selectedCategory]);

  // 4. Fetch Client/Admin Bookings Tracker list
  const fetchBookings = useCallback(async () => {
    if (!currentUser) {
      setBookings([]);
      return;
    }
    try {
      let bookingsQuery = query(collection(db, "bookings"));
      if (currentUser.isAdmin && currentUser.adminOutletId) {
        bookingsQuery = query(bookingsQuery, where("outletId", "==", currentUser.adminOutletId));
      } else {
        bookingsQuery = query(bookingsQuery, where("userId", "==", currentUser.uid));
      }

      const snap = await getDocs(bookingsQuery);
      const list: Booking[] = [];
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Booking);
      });
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBookings(list);
    } catch (err: any) {
      console.error("Gagal mendapatkan data booking:", err);
      setBookings([]);
    }
  }, [currentUser]);

  // Initialize Core Data
  useEffect(() => {
    fetchOutlets();
  }, []);

  // Refetch relative lists on changes
  useEffect(() => {
    fetchBreads();
  }, [fetchBreads]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Handle Geolocation Retrieve
  const handleFetchLocation = () => {
    if (!navigator.geolocation) {
      alert("Browser Anda tidak mendukung layanan Geolocation.");
      return;
    }
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setSortBy('distance');
        setLoadingLocation(false);
      },
      (error) => {
        console.error("Geolocation fetch error:", error);
        // Fallback simulate location near Denpasar/Sanur for fun simulation
        setUserLocation({
          latitude: -8.700, 
          longitude: 115.195
        });
        setSortBy('distance');
        setLoadingLocation(false);
        alert("Akses lokasi ditolak/gagal. Sistem mengaktifkan simulasi koordinat default Bali.");
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  // Google Sign-In trigger
  const handleLoginGoogle = async () => {
    setGlobalLoading(true);
    setNetworkError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error: any) {
      console.error("Google Auth Fail:", error);
      setNetworkError("Gagal masuk menggunakan Google Authentication.");
    } finally {
      setGlobalLoading(false);
    }
  };

  // Logout trigger
  const handleLogout = async () => {
    setGlobalLoading(true);
    try {
      // Clear simulations too
      setCurrentUser(null);
      setAuthIdToken(null);
      setIsAdminMode(false);
      await signOut(auth);
    } catch (error) {
      console.error(error);
    } finally {
      setGlobalLoading(false);
    }
  };

  // Demo Login Quick-switch bypass
  const handleDemoLogin = (role: 'customer' | 'admin') => {
    if (role === 'customer') {
      setCurrentUser({
        uid: "demo_customer_uid",
        displayName: "Santi Larasati (Demo)",
        email: "santi@gmail.com",
        isAdmin: false
      });
      setIsAdminMode(false);
    } else {
      setCurrentUser({
        uid: "demo_admin_uid",
        displayName: "Ageng (Demo Pengelola Denpasar)",
        email: "agengp360@gmail.com", // Developer preset
        isAdmin: true,
        adminOutletId: "outlet_denpasar"
      });
      setIsAdminMode(true);
      setSelectedOutletId("outlet_denpasar");
    }
  };

  // Confirm booking action from customer (direct to Firestore Client)
  const handleConfirmBooking = async (quantity: number) => {
    if (!currentUser || !activeBookingBread) return;

    const bookingId = `book_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const bookingDocRef = doc(db, "bookings", bookingId);
    
    const newBooking: Booking = {
      id: bookingId,
      outletId: activeBookingBread.outletId,
      breadId: activeBookingBread.id,
      breadName: activeBookingBread.name,
      quantity,
      totalPrice: activeBookingBread.price * quantity,
      userId: currentUser.uid,
      userName: currentUser.displayName || 'Pelanggan',
      userEmail: currentUser.email || 'customer@tokorotiku.com',
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(bookingDocRef, newBooking);
      // Refresh list
      await fetchBreads();
      await fetchBookings();
    } catch (e: any) {
      throw new Error(e.message || 'Gagal menyimpan pesanan');
    }
  };

  // Admin approval processing (direct to Firestore transaction)
  const handleApproveBooking = async (bookingId: string) => {
    try {
      await runTransaction(db, async (transaction) => {
        const bookingRef = doc(db, "bookings", bookingId);
        const bookingSnap = await transaction.get(bookingRef);
        if (!bookingSnap.exists()) {
          throw new Error('Pesanan tidak ditemukan');
        }

        const data = bookingSnap.data() as Booking;
        if (data.status !== 'Pending') {
          throw new Error('Hanya pesanan Pending yang bisa disetujui');
        }

        const breadRef = doc(db, "breads", data.breadId);
        const breadSnap = await transaction.get(breadRef);
        if (!breadSnap.exists()) {
          throw new Error('Produk roti tidak ditemukan');
        }

        const breadData = breadSnap.data() as Bread;
        if (breadData.stock < data.quantity) {
          throw new Error(`Stok tidak mencukupi! Tersedia: ${breadData.stock} pcs.`);
        }

        transaction.update(bookingRef, { status: 'Approved' });
        transaction.update(breadRef, { stock: breadData.stock - data.quantity });
      });

      await fetchBreads();
      await fetchBookings();
    } catch (e: any) {
      throw new Error(e.message || 'Persetujuan gagal');
    }
  };

  // Admin rejection processing (direct to Firestore)
  const handleRejectBooking = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, "bookings", bookingId), { status: 'Rejected' });
      await fetchBreads();
      await fetchBookings();
    } catch (e: any) {
      throw new Error(e.message || 'Penolakan gagal');
    }
  };

  // Admin direct replenishment (direct to Firestore)
  const handleUpdateStock = async (breadId: string, newStock: number) => {
    try {
      await updateDoc(doc(db, "breads", breadId), { stock: Number(newStock) });
      await fetchBreads();
    } catch (e: any) {
      throw new Error(e.message || 'Gagal merubah stok ketersediaan');
    }
  };

  const handleAddBread = async (newBread: Omit<Bread, 'id'>) => {
    try {
      const newId = `bread_${Date.now()}`;
      await setDoc(doc(db, "breads", newId), { ...newBread, id: newId });
      await fetchBreads();
    } catch (e: any) {
      throw new Error(e.message || 'Gagal menambahkan produk');
    }
  };

  const handleToggleBreadActive = async (breadId: string, isActive: boolean) => {
    try {
      await updateDoc(doc(db, "breads", breadId), { isActive });
      await fetchBreads();
    } catch (e: any) {
      throw new Error(e.message || 'Gagal mengubah status produk');
    }
  };

  // Process outlet search lists, matching distance and coordinates if requested 
  const sortedOutlets = [...outlets].sort((a, b) => {
    if (sortBy === 'distance' && userLocation) {
      const distA = calculateDistance(userLocation.latitude, userLocation.longitude, a.latitude, a.longitude);
      const distB = calculateDistance(userLocation.latitude, userLocation.longitude, b.latitude, b.longitude);
      return distA - distB;
    }
    // Default recommended sorting
    if (a.id === 'outlet_denpasar') return -1;
    if (b.id === 'outlet_denpasar') return 1;
    return a.name.localeCompare(b.name);
  });

  const activeOutlet = outlets.find(o => o.id === selectedOutletId);

  // Search filter implementation
  const filteredBreads = breads.filter(b => {
    // Hide explicitly disabled items from the customer catalog
    if (b.isActive === false) return false;
    
    const query = searchQuery.toLowerCase();
    return b.name.toLowerCase().includes(query) || b.description.toLowerCase().includes(query);
  });

  const getDistanceString = (outlet: Outlet) => {
    if (!userLocation) return null;
    const distance = calculateDistance(userLocation.latitude, userLocation.longitude, outlet.latitude, outlet.longitude);
    return `${distance.toFixed(1)} km`;
  };

  // Check and prompt login for booking clicks
  const triggerBookingFlow = (bread: Bread) => {
    if (!currentUser) {
      alert("⚠️ Silakan masuk (Login) terlebih dahulu menggunakan Google di pojok kanan atas, atau gunakan opsi 'Demo Pelanggan' untuk mulai memesan roti.");
      // Scroll to top to focus user on login
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveBookingBread(bread);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Pending': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'Approved': return 'text-green-700 bg-green-100 border-green-200';
      case 'Rejected': return 'text-red-700 bg-red-100 border-red-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans" id="app-root-container">
      
      {/* 1. Header Bar */}
      <Header
        user={currentUser}
        isAdminMode={isAdminMode}
        onToggleAdminMode={setIsAdminMode}
        onLoginGoogle={handleLoginGoogle}
        onLogout={handleLogout}
        onDemoLogin={handleDemoLogin}
      />

      {networkError && (
        <div className="alert alert-warning rounded-none py-2 text-xs flex justify-center font-semibold bg-amber-500 text-amber-950">
          ⚠️ {networkError}
        </div>
      )}

      {/* 2. Routing Views Core Controller */}
      {isAdminMode && currentUser?.isAdmin ? (
        
        /* ADMIN OUTLET INTERACTIVE WORKSPACE */
        <main className="flex-grow bg-slate-50/50">
          <AdminDashboard
            outletName={currentUser.adminOutletId === 'outlet_denpasar' ? 'Tokorotiku - Denpasar (Utama)' : activeOutlet?.name || 'Tokorotiku'}
            adminOutletId={currentUser.adminOutletId || 'outlet_denpasar'}
            bookings={bookings}
            breads={breads}
            onApproveBooking={handleApproveBooking}
            onRejectBooking={handleRejectBooking}
            onUpdateStock={handleUpdateStock}
            onAddBread={handleAddBread}
            onToggleBreadActive={handleToggleBreadActive}
            onRefresh={() => {
              fetchBreads();
              fetchBookings();
            }}
            loading={globalLoading}
          />
        </main>

      ) : (
        
        /* CUSTOMER PUBLIC CATALOG FRONTSTORE */
        <main className="flex-grow flex flex-col">
          
          {/* Promo Header section */}
          <Hero />

          {/* Category section with searches & geolocation distance options */}
          <CategoryBar
            outlets={sortedOutlets}
            selectedOutletId={selectedOutletId}
            onChangeOutlet={setSelectedOutletId}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            sortBy={sortBy}
            onChangeSortBy={setSortBy}
            userCoordinates={userLocation}
            onFetchLocation={handleFetchLocation}
            loadingLocation={loadingLocation}
          />

          {/* Catalog grid content */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-rose-100 pb-4 mb-8 text-left">
              <div>
                <h2 className="text-xl font-serif font-extrabold text-amber-950 flex items-center gap-1.5">
                  <ShoppingBag className="w-5 h-5 text-orange-600" />
                  Katalog Roti Panggang Segar
                </h2>
                <p className="text-xs text-amber-900/60 mt-1">
                  Menampilkan menu roti di {activeOutlet?.name || 'Outlet Pilihan'}. {userLocation && activeOutlet && (
                    <span className="text-orange-700 font-semibold">(Jarak Anda: {getDistanceString(activeOutlet)})</span>
                  )}
                </p>
              </div>
              
              <div className="text-xs text-amber-900/70 font-semibold bg-amber-50 px-3 py-1 rounded-xl border border-amber-200/50 max-w-xs mt-2 md:mt-0">
                📌 Alamat: {activeOutlet?.address}
              </div>
            </div>

            {filteredBreads.length === 0 ? (
              <div className="py-20 text-center text-amber-900/55 bg-white border border-rose-100 rounded-3xl p-6" id="empty-catalog-state">
                <AlertCircle className="w-12 h-12 stroke-1 opacity-50 mx-auto text-amber-700" />
                <h4 className="font-serif font-bold text-base text-amber-950 mt-4">Menu Roti Tidak Ditemukan</h4>
                <p className="text-xs text-amber-900/60 mt-2">Coba sesuaikan kata pencarian Anda atau cek kategori menu lainnya.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="public-bread-grid">
                {filteredBreads.map((bread) => (
                  <BreadCard
                    key={bread.id}
                    bread={bread}
                    onBookingClick={triggerBookingFlow}
                  />
                ))}
              </div>
            )}

            {/* PUBLIC CUSTOMER'S ACTIVE RESERVATION DIAL HISTORY */}
            {currentUser && (
              <div className="mt-16 bg-white p-6 rounded-3xl border border-rose-100/80 shadow-md text-left" id="my-reservations-pane">
                <div className="flex items-center justify-between mb-4 border-b border-rose-50 pb-3">
                  <h3 className="font-serif font-bold text-base text-amber-950 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-orange-600" />
                    Riwayat Booking Anda ({bookings.length})
                  </h3>
                  <span className="text-[10px] bg-sky-100 text-sky-800 font-bold px-2 py-0.5 rounded uppercase">Pelanggan aktif</span>
                </div>

                {bookings.length === 0 ? (
                  <p className="text-xs text-amber-900/50 text-center py-6">Anda belum memesan roti di outlet ini. Pesan roti Anda sekarang!</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-72 overflow-y-auto pr-1">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="p-3.5 rounded-2xl border border-amber-105-border border-amber-100 bg-amber-50/10 flex items-center justify-between gap-4">
                        <div className="text-xs">
                          <p className="font-bold text-amber-950 text-sm">{booking.breadName}</p>
                          <p className="text-[10px] text-amber-900/60 font-mono mt-0.5">Booking ID: {booking.id}</p>
                          <p className="text-[10px] text-amber-900/60 mt-1">
                            Jumlah: <strong>{booking.quantity} pcs</strong> | Cabang: {outlets.find(o => o.id === booking.outletId)?.name.replace('Tokorotiku - ', '') || 'Denpasar'}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <span className="font-bold text-amber-950 font-sans block">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(booking.totalPrice)}</span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full border mt-1.5 ${getStatusStyle(booking.status)}`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </section>

        </main>
      )}

      {/* 3. Global Booking Dialog */}
      {activeBookingBread && (
        <BookingModal
          bread={activeBookingBread}
          outletName={activeOutlet?.name || 'Tokorotiku - Denpasar'}
          onClose={() => setActiveBookingBread(null)}
          onConfirm={handleConfirmBooking}
        />
      )}

      {/* Footer Branding Credit */}
      <footer className="bg-amber-950 text-amber-100 py-10 mt-auto text-center border-t border-amber-900" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-amber-200/60">
          <div className="text-left">
            <h4 className="font-serif font-bold text-amber-50 text-sm">tokorotiku</h4>
            <p className="mt-1">Panggangan Alami untuk Gaya Hidup Modern Bali.</p>
          </div>
          <div className="text-center md:text-right">
            <p>© 2026 Tokorotiku Premium Bakehouse. Hak cipta dilindungi.</p>
            <p className="mt-1 text-[10px] font-mono">Platform Integrated with Cloud Run & Enterprise Firestore</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
