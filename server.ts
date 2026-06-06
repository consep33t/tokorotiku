import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import firebaseConfig from "./firebase-applet-config.json" with { type: "json" };
import requireAuth, { AuthRequest } from "./src/middleware/auth.ts";

// 1. Initialize Firebase Admin
const adminApp = !getApps().length
  ? initializeApp({
      projectId: firebaseConfig.projectId,
    })
  : getApps()[0];

const dbAdmin = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const adminAuth = getAuth();
const app = express();
const PORT = 3000;

app.use(express.json());

// 2. Database Seeder function
async function seedDatabase() {
  try {
    const outletsRef = dbAdmin.collection("outlets");
    const snapshot = await outletsRef.limit(1).get();
    
    if (snapshot.empty) {
      console.log("Seeding initial Tokorotiku data into Firestore...");
      
      const initialOutlets = [
        {
          id: "outlet_denpasar",
          name: "Tokorotiku - Denpasar (Utama)",
          address: "Jl. Teuku Umar No. 88, Denpasar, Bali",
          adminEmail: "agengp360@gmail.com", // Linked to developer's Google email for instant access!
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
        await outletsRef.doc(ot.id).set(ot);
      }

      const initialBreads = [
        // Denpasar Breads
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

        // Ubud Breads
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

        // Seminyak Breads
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

      for (const br of initialBreads) {
        await dbAdmin.collection("breads").doc(br.id).set(br);
      }
      console.log("Tokorotiku data seeded successfully!");
    }
  } catch (err) {
    console.error("Failed to seed database:", err);
  }
}

seedDatabase();

// 3. API Routes

// Health endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Resolve current user and their admin status
app.get("/api/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userEmail = req.user?.email;
    if (!userEmail) {
      return res.json({ profile: req.user, isAdmin: false });
    }

    // Check if user is an admin of any outlet
    const outletsSnapshot = await dbAdmin
      .collection("outlets")
      .where("adminEmail", "==", userEmail)
      .get();

    if (!outletsSnapshot.empty) {
      const outletDoc = outletsSnapshot.docs[0];
      const outletData = outletDoc.data();
      return res.json({
        profile: req.user,
        isAdmin: true,
        adminOutletId: outletData.id,
        adminOutletName: outletData.name,
      });
    }

    return res.json({
      profile: req.user,
      isAdmin: false,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch all outlets
app.get("/api/outlets", async (req, res) => {
  try {
    const snapshot = await dbAdmin.collection("outlets").get();
    const outlets = snapshot.docs.map(doc => doc.data());
    res.json(outlets);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch all breads
app.get("/api/breads", async (req, res) => {
  try {
    const { outletId, category } = req.query;
    let queryRef: any = dbAdmin.collection("breads");
    
    if (outletId) {
      queryRef = queryRef.where("outletId", "==", outletId);
    }
    if (category) {
      queryRef = queryRef.where("category", "==", category);
    }

    const snapshot = await queryRef.get();
    const breads = snapshot.docs.map((doc: any) => doc.data());
    res.json(breads);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch bookings
app.get("/api/bookings", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userEmail = req.user?.email;
    const uid = req.user?.uid;

    if (!userEmail || !uid) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Determine role: Check if user is an admin of an outlet
    const outletsSnapshot = await dbAdmin
      .collection("outlets")
      .where("adminEmail", "==", userEmail)
      .get();

    let bookingsSnapshot;
    if (!outletsSnapshot.empty) {
      // User is an Admin for this specific outlet, load bookings directed to this outlet
      const outletDoc = outletsSnapshot.docs[0];
      const outletId = outletDoc.data().id;
      
      bookingsSnapshot = await dbAdmin
        .collection("bookings")
        .where("outletId", "==", outletId)
        .orderBy("createdAt", "desc")
        .get();
    } else {
      // User is a Customer, load only their own bookings
      bookingsSnapshot = await dbAdmin
        .collection("bookings")
        .where("userId", "==", uid)
        .orderBy("createdAt", "desc")
        .get();
    }

    const bookings = bookingsSnapshot.docs.map(doc => doc.data());
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create physical booking
app.post("/api/bookings", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { outletId, breadId, breadName, quantity, totalPrice } = req.body;
    const uid = req.user?.uid;
    const userName = req.user?.name || req.user?.email?.split("@")[0] || "Pelanggan";
    const userEmail = req.user?.email || "";

    if (!uid || !outletId || !breadId || !quantity) {
      return res.status(400).json({ error: "Kolom pemesanan tidak lengkap" });
    }

    // Verify bread exists and has accurate stock
    const breadRef = dbAdmin.collection("breads").doc(breadId);
    const breadSnap = await breadRef.get();
    if (!breadSnap.exists) {
      return res.status(404).json({ error: "Roti tidak ditemukan" });
    }

    const breadData = breadSnap.data()!;
    if (breadData.stock < quantity) {
      return res.status(400).json({ error: `Stok tidak mencukupi. Tersedia: ${breadData.stock} pcs` });
    }

    const bookingId = `book_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newBooking = {
      id: bookingId,
      outletId,
      userId: uid,
      userName,
      userEmail,
      breadId,
      breadName,
      quantity,
      totalPrice,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    await dbAdmin.collection("bookings").doc(bookingId).set(newBooking);
    res.json({ message: "Booking berhasil dibuat", booking: newBooking });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Approve: mutates status to 'Approved' AND locks in the bread stock reduction
app.post("/api/bookings/:bookingId/approve", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { bookingId } = req.params;
    const userEmail = req.user?.email;

    if (!userEmail) {
      return res.status(401).json({ error: "Email token missing" });
    }

    const bookingRef = dbAdmin.collection("bookings").doc(bookingId);
    
    // Perform standard Transaction to guarantee atomic status update and stock decrement 
    await dbAdmin.runTransaction(async (transaction) => {
      const bookingSnap = await transaction.get(bookingRef);
      if (!bookingSnap.exists) {
        throw new Error("Pemesanan tidak ditemukan");
      }

      const booking = bookingSnap.data()!;
      if (booking.status !== "Pending") {
        throw new Error("Hanya pesanan berstatus 'Pending' yang bisa disetujui");
      }

      // Verify user is actually the admin of the target outlet
      const outletRef = dbAdmin.collection("outlets").doc(booking.outletId);
      const outletSnap = await transaction.get(outletRef);
      if (!outletSnap.exists) {
        throw new Error("Outlet tidak ditemukan");
      }
      
      const outletData = outletSnap.data()!;
      if (outletData.adminEmail !== userEmail) {
        throw new Error("Anda tidak terdaftar sebagai pengelola outlet ini!");
      }

      const breadRef = dbAdmin.collection("breads").doc(booking.breadId);
      const breadSnap = await transaction.get(breadRef);
      if (!breadSnap.exists) {
        throw new Error("Roti terkait tidak ditemukan");
      }

      const breadData = breadSnap.data()!;
      const newStock = breadData.stock - booking.quantity;
      if (newStock < 0) {
        throw new Error(`Stok tidak mencukupi untuk disetujui. Tersedia: ${breadData.stock} pcs`);
      }

      // Mutate booking status
      transaction.update(bookingRef, { status: "Approved" });
      
      // Permanently decrement stock
      transaction.update(breadRef, { stock: newStock });
    });

    res.json({ message: "Pemesanan berhasil disetujui, stok dipotong permanen", status: "Approved" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Admin Reject: mutates status to 'Rejected'
app.post("/api/bookings/:bookingId/reject", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { bookingId } = req.params;
    const userEmail = req.user?.email;

    if (!userEmail) {
      return res.status(401).json({ error: "Email token missing" });
    }

    const bookingRef = dbAdmin.collection("bookings").doc(bookingId);
    const bookingSnap = await bookingRef.get();
    if (!bookingSnap.exists) {
      return res.status(404).json({ error: "Pemesanan tidak ditemukan" });
    }

    const booking = bookingSnap.data()!;
    if (booking.status !== "Pending") {
      return res.status(400).json({ error: "Hanya pesanan berstatus 'Pending' yang bisa ditolak" });
    }

    const outletSnap = await dbAdmin.collection("outlets").doc(booking.outletId).get();
    if (!outletSnap.exists) {
      return res.status(404).json({ error: "Outlet tidak ditemukan" });
    }
    
    const outletData = outletSnap.data()!;
    if (outletData.adminEmail !== userEmail) {
      return res.status(403).json({ error: "Anda tidak terdaftar sebagai pengelola outlet ini!" });
    }

    await bookingRef.update({ status: "Rejected" });
    res.json({ message: "Pemesanan berhasil ditolak", status: "Rejected" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Stock update: allows outlet admins to restock manually for direct demonstration
app.post("/api/breads/:breadId/stock", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { breadId } = req.params;
    const { newStock } = req.body;
    const userEmail = req.user?.email;

    if (newStock === undefined || newStock < 0) {
      return res.status(400).json({ error: "Jumlah stok baru tidak valid" });
    }

    const breadRef = dbAdmin.collection("breads").doc(breadId);
    const breadSnap = await breadRef.get();
    if (!breadSnap.exists) {
      return res.status(404).json({ error: "Roti tidak ditemukan" });
    }

    const breadData = breadSnap.data()!;
    const outletSnap = await dbAdmin.collection("outlets").doc(breadData.outletId).get();
    const outletData = outletSnap.data()!;
    if (outletData.adminEmail !== userEmail) {
      return res.status(403).json({ error: "Anda tidak terdaftar sebagai pengelola outlet ini!" });
    }

    await breadRef.update({ stock: Number(newStock) });
    res.json({ message: "Stok roti diperbarui", newStock });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Vite Server Configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port [${PORT}]`);
  });
}

startServer();
