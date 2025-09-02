// File: src/pages/ProfilAnggota.jsx
// Deskripsi: Halaman detail untuk menampilkan semua data terkait satu anggota.

import React, { useMemo } from "react";
import { ArrowLeft, Package } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui";
import { QRCodeSVG } from "qrcode.react";

const formatRupiah = (number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number || 0);

const ProfilAnggota = ({ anggota, data, onBack }) => {
  const { transaksi_kas, log_absensi, inventaris } = data;

  const rekapData = useMemo(() => {
    const kas = (transaksi_kas || []).filter((t) => t.nis === anggota.nis);
    const absensi = (log_absensi || []).filter((a) => a.nis === anggota.nis);

    // PERBAIKAN: Logika untuk membaca struktur data peminjam yang baru
    const barangDipinjam = (inventaris || [])
      .map((item) => {
        const pinjaman = (item.peminjam || []).find(
          (p) => p.nis === anggota.nis
        );
        return pinjaman ? { ...item, jumlahPinjam: pinjaman.jumlah } : null;
      })
      .filter(Boolean); // Hapus item yang null (tidak dipinjam oleh anggota ini)

    return {
      kas: {
        totalBayar: kas.filter((k) => k.keterangan === "Iuran Kas Mingguan")
          .length,
      },
      absensi: {
        hadir: absensi.filter((a) => a.keterangan === "Hadir").length,
        sakit: absensi.filter((a) => a.keterangan === "Sakit").length,
        izin: absensi.filter((a) => a.keterangan === "Izin").length,
        alfa: absensi.filter((a) => a.keterangan === "Tanpa Keterangan").length,
      },
      barangDipinjam,
    };
  }, [anggota, transaksi_kas, log_absensi, inventaris]);

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Kembali ke Daftar Anggota
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-4xl font-bold text-gray-500">
                  {anggota.nama.charAt(0)}
                </span>
              </div>
              <h2 className="text-2xl font-bold">{anggota.nama}</h2>
              <p className="text-gray-500 dark:text-gray-400">{anggota.nis}</p>
              <div className="mt-4 flex justify-center gap-2 flex-wrap">
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300">
                  {anggota.kelas}
                </span>
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">
                  {anggota.bidang}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>QR Code Absensi</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center p-6">
              <QRCodeSVG
                value={`${anggota.nis}_${anggota.nama}_${anggota.kelas}`}
                size={180}
                includeMargin={true}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Rekapitulasi Keuangan</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-sm text-gray-500">Total Saldo Tabungan</p>
                <p className="text-2xl font-bold text-green-500">
                  {formatRupiah(anggota.totalTabungan)}
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-sm text-gray-500">Frekuensi Bayar Kas</p>
                <p className="text-2xl font-bold">
                  {rekapData.kas.totalBayar} Kali
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Rekapitulasi Absensi</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                <p className="text-sm">Hadir</p>
                <p className="text-2xl font-bold text-blue-500">
                  {rekapData.absensi.hadir}
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                <p className="text-sm">Sakit</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {rekapData.absensi.sakit}
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                <p className="text-sm">Izin</p>
                <p className="text-2xl font-bold text-purple-500">
                  {rekapData.absensi.izin}
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                <p className="text-sm">Alfa</p>
                <p className="text-2xl font-bold text-red-500">
                  {rekapData.absensi.alfa}
                </p>
              </div>
            </CardContent>
          </Card>
          {/* PERUBAHAN: Kartu baru untuk barang yang dipinjam */}
          <Card>
            <CardHeader>
              <CardTitle>Barang Sedang Dipinjam</CardTitle>
            </CardHeader>
            <CardContent>
              {rekapData.barangDipinjam.length > 0 ? (
                <ul className="space-y-2">
                  {rekapData.barangDipinjam.map((item) => (
                    <li key={item.id} className="flex items-center text-sm">
                      <Package className="w-4 h-4 mr-3 text-gray-500" />
                      {/* PERBAIKAN: Menampilkan jumlah yang dipinjam */}
                      <span>
                        {item.namaBarang} (Jumlah: {item.jumlahPinjam})
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">
                  Tidak ada barang yang sedang dipinjam.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilAnggota;
