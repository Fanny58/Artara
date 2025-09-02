// File: src/pages/Kas.jsx
// Deskripsi: Komponen untuk halaman Manajemen Kas dengan fitur bayar cepat.

import React, { useState, useEffect, useMemo } from "react";
import { db } from "../firebaseConfig";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { CheckCircle } from "lucide-react";
import confetti from "canvas-confetti";

// Komponen UI
const Card = ({ children, className }) => (
  <div
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm ${className}`}
  >
    {children}
  </div>
);
const CardHeader = ({ children, className }) => (
  <div className={`p-6 flex justify-between items-center ${className}`}>
    {children}
  </div>
);
const CardTitle = ({ children }) => (
  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
    {children}
  </h3>
);
const CardContent = ({ children, className }) => (
  <div className={`p-4 sm:p-6 ${className}`}>{children}</div>
);
const Button = ({
  children,
  onClick,
  variant = "default",
  className = "",
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:opacity-50";
  const variants = {
    default: "bg-rose-600 text-white hover:bg-rose-700",
    success: "bg-green-600 text-white cursor-not-allowed",
  };
  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${
        variants[variant] || variants.default
      } px-4 py-2 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Kas = ({ data, showToast }) => {
  const { anggota, transaksi_kas } = data;
  const [anggotaLunas, setAnggotaLunas] = useState([]);
  const kasCollectionRef = collection(db, "transaksi_kas");

  const sortedAnggota = useMemo(() => {
    return [...(anggota || [])].sort((a, b) => (a.no || 0) - (b.no || 0));
  }, [anggota]);

  useEffect(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const lunasHariIni = (transaksi_kas || []).filter((t) => {
      const waktuTransaksi = t.waktu?.toDate();
      return (
        waktuTransaksi &&
        waktuTransaksi >= todayStart &&
        waktuTransaksi <= todayEnd &&
        t.keterangan === "Iuran Kas Mingguan"
      );
    });

    const lunasNis = lunasHariIni.map((t) => t.nis);
    setAnggotaLunas(lunasNis);
  }, [transaksi_kas]);

  const handleBayarCepat = async (anggotaBayar) => {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });

    const dataKas = {
      waktu: new Date(),
      nis: anggotaBayar.nis,
      nama: anggotaBayar.nama,
      keterangan: "Iuran Kas Mingguan",
      jenis: "Pemasukan",
      jumlah: 2000,
    };

    try {
      await addDoc(kasCollectionRef, dataKas);
      showToast(`Pembayaran untuk ${anggotaBayar.nama} berhasil!`);
    } catch (error) {
      console.error("Gagal menyimpan pembayaran kas: ", error);
      showToast("Pembayaran kas gagal.", "error");
    }
  };

  const AnggotaCard = ({ member }) => {
    const isLunas = anggotaLunas.includes(member.nis);
    return (
      <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
        <div>
          <p className="font-medium text-gray-900 dark:text-white">
            {member.nama}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {member.kelas}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <span
            className={`px-3 py-1 text-xs font-medium rounded-full ${
              isLunas
                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
            }`}
          >
            {isLunas ? "Lunas" : "Belum"}
          </span>
          <Button
            variant={isLunas ? "success" : "default"}
            disabled={isLunas}
            onClick={() => handleBayarCepat(member)}
            className="w-24"
          >
            {isLunas ? "Lunas" : "Bayar"}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pembayaran Kas Mingguan (Rp 2.000)</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y dark:divide-gray-700">
          {sortedAnggota.map((member) => (
            <AnggotaCard key={member.id} member={member} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default Kas;
