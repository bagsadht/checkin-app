// app/dashboard/setoran/page.tsx
"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { loadSession } from "@/lib/session"; 
import { useRouter } from "next/navigation";

export default function SetoranPanitia() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const session = loadSession();
    
    // PERBAIKAN: Menggunakan session.userId
    if (!session || !session.userId) return alert("Sesi login tidak valid. Silakan login ulang.");
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return alert("Nominal tidak valid!");

    setLoading(true);
    try {
      // Simpan ke koleksi "deposits"
      await addDoc(collection(db, "deposits"), {
        panitiaId: session.userId,      // <-- Menggunakan userId (bukan id)
        panitiaName: session.name,      
        amount: Number(amount),         
        status: "pending",              // Status awal: pending (menunggu verifikasi)
        createdAt: serverTimestamp(),
      });
      
      alert("Setoran berhasil dikirim! Silakan tunggu verifikasi dari Super Admin.");
      setAmount("");
      router.push("/dashboard/cash"); // Kembali ke halaman cash panitia
    } catch (error) {
      console.error("Gagal setor:", error);
      alert("Terjadi kesalahan saat mengirim setoran.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto text-white">
      <h1 className="text-2xl font-bold mb-4">Form Setoran Tunai</h1>
      <p className="text-sm text-zinc-400 mb-6">Masukkan nominal uang cash yang ingin Anda setorkan ke Super Admin.</p>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nominal (Rp)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-[#121214] border border-white/10 p-3 rounded-xl focus:border-emerald-500 outline-none"
            placeholder="Contoh: 200000"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-500 text-black font-bold p-3 rounded-xl hover:bg-emerald-400 transition-colors disabled:bg-zinc-600"
        >
          {loading ? "Mengirim..." : "Kirim Setoran"}
        </button>
      </form>
    </div>
  );
}