// File: src/pages/Dashboard.jsx
// Deskripsi: Komponen untuk halaman Dashboard.

import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  Users,
  Wallet,
  Calendar,
  UserCheck,
  CreditCard,
  Megaphone,
  Clock,
  AlertTriangle,
} from "lucide-react";

// Komponen UI
const Card = ({ children, className }) => (
  <div
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm ${className}`}
  >
    {children}
  </div>
);
const CardHeader = ({ children, className }) => (
  <div
    className={`p-6 border-b border-gray-200 dark:border-gray-700 ${className}`}
  >
    {children}
  </div>
);
const CardTitle = ({ children, className }) => (
  <h3
    className={`text-lg font-semibold text-gray-900 dark:text-white ${className}`}
  >
    {children}
  </h3>
);
const CardDescription = ({ children, className }) => (
  <p className={`text-sm text-gray-500 dark:text-gray-400 mt-1 ${className}`}>
    {children}
  </p>
);
const CardContent = ({ children, className }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);
const Button = ({ children, onClick, className, ...props }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors bg-white text-rose-700 hover:bg-gray-100 px-4 py-3 font-semibold shadow-sm ${className}`}
    {...props}
  >
    {children}
  </button>
);

const formatRupiah = (number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number || 0);

const Dashboard = ({ data, setCurrentPage, user }) => {
  const { anggota, transaksi_kas, pengumuman, jadwal, log_absensi } = data;

  const totalAnggota = (anggota || []).length;
  const saldoKas = useMemo(
    () =>
      (transaksi_kas || []).reduce(
        (acc, t) => acc + (t.jenis === "Pemasukan" ? t.jumlah : -t.jumlah),
        0
      ),
    [transaksi_kas]
  );
  const totalTabungan = useMemo(
    () =>
      (anggota || []).reduce(
        (acc, member) => acc + (member.totalTabungan || 0),
        0
      ),
    [anggota]
  );

  const pengumumanTerbaru = useMemo(() => {
    return [...(pengumuman || [])]
      .sort((a, b) => b.waktu.toDate() - a.waktu.toDate())
      .slice(0, 2);
  }, [pengumuman]);

  const jadwalTerdekat = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return [...(jadwal || [])]
      .filter((j) => j.tanggal.toDate() >= today)
      .sort((a, b) => a.tanggal.toDate() - b.tanggal.toDate())
      .slice(0, 2);
  }, [jadwal]);

  const rekapAbsensiBulanIni = useMemo(() => {
    const today = new Date();
    const bulanIniLogs = (log_absensi || []).filter((item) => {
      const itemDate = item.waktu?.toDate();
      return (
        itemDate &&
        itemDate.getMonth() === today.getMonth() &&
        itemDate.getFullYear() === today.getFullYear()
      );
    });
    const totalPertemuan = [
      ...new Set(
        bulanIniLogs.map((log) => log.waktu.toDate().toLocaleDateString())
      ),
    ].length;
    const totalHadir = bulanIniLogs.filter(
      (log) => log.keterangan === "Hadir"
    ).length;

    if (totalPertemuan === 0 || totalAnggota === 0) return 0;

    const avgHadir = totalHadir / totalPertemuan;
    return ((avgHadir / totalAnggota) * 100).toFixed(0);
  }, [log_absensi, totalAnggota]);

  const anggotaPerluPerhatian = useMemo(() => {
    if (!anggota || !log_absensi) return [];

    return anggota
      .map((member) => {
        const alfaCount = log_absensi.filter(
          (log) =>
            log.nis === member.nis && log.keterangan === "Tanpa Keterangan"
        ).length;

        return { ...member, alfaCount };
      })
      .filter((member) => member.alfaCount >= 3);
  }, [anggota, log_absensi]);

  const chartData = useMemo(() => {
    const startDate = new Date("2025-08-01");
    const today = new Date();
    const monthlyData = {};

    let currentDate = new Date(startDate);
    while (currentDate <= today) {
      const monthKey = currentDate.toLocaleString("id-ID", {
        month: "short",
        year: "numeric",
      });
      monthlyData[monthKey] = {
        name: currentDate.toLocaleString("id-ID", { month: "short" }),
        Pemasukan: 0,
        Pengeluaran: 0,
      };
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    (transaksi_kas || []).forEach((t) => {
      if (t.waktu && t.waktu.toDate) {
        const transactionDate = t.waktu.toDate();
        if (transactionDate >= startDate) {
          const monthKey = transactionDate.toLocaleString("id-ID", {
            month: "short",
            year: "numeric",
          });
          if (monthlyData[monthKey]) {
            if (t.jenis === "Pemasukan")
              monthlyData[monthKey].Pemasukan += t.jumlah;
            else monthlyData[monthKey].Pengeluaran += t.jumlah;
          }
        }
      }
    });
    return Object.values(monthlyData);
  }, [transaksi_kas]);

  return (
    <div className="space-y-6">
      <div className="p-6 bg-gradient-to-br from-rose-600 to-rose-800 text-white rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold">
          Selamat Datang, {user?.role || "Bendahara"}!
        </h2>
        <p className="mt-1 opacity-90">
          Kelola keuangan dan data anggota dengan mudah.
        </p>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Button onClick={() => setCurrentPage("kas")}>
            <CreditCard className="w-4 h-4 mr-2" /> Kas
          </Button>
          <Button onClick={() => setCurrentPage("tabungan")}>
            <Wallet className="w-4 h-4 mr-2" /> Tabungan
          </Button>
          <Button onClick={() => setCurrentPage("absensi")}>
            <UserCheck className="w-4 h-4 mr-2" /> Absen
          </Button>
          <Button onClick={() => setCurrentPage("jadwal")}>
            <Calendar className="w-4 h-4 mr-2" /> Jadwal
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Total Saldo Kas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatRupiah(saldoKas)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Total Tabungan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatRupiah(totalTabungan)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Absensi Bulan Ini</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {rekapAbsensiBulanIni}%
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Grafik Keuangan</CardTitle>
              <CardDescription>
                Pemasukan vs Pengeluaran (mulai Agustus 2025).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-80">
                <ResponsiveContainer>
                  <BarChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(128, 128, 128, 0.2)"
                    />
                    <XAxis
                      dataKey="name"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) =>
                        formatRupiah(value).replace(/\s*Rp\s*/, "Rp")
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(31, 41, 55, 0.8)",
                        borderColor: "#4b5563",
                        borderRadius: "0.5rem",
                      }}
                      formatter={(value) => formatRupiah(value)}
                    />
                    <Legend iconSize={10} />
                    <Bar
                      dataKey="Pemasukan"
                      fill="#22c55e"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="Pengeluaran"
                      fill="#ef4444"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1 space-y-6">
          {/* PERUBAHAN: Kartu "Perlu Perhatian" Baru */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
                Perlu Perhatian
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {anggotaPerluPerhatian.length > 0 ? (
                  anggotaPerluPerhatian.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-yellow-50 dark:bg-yellow-900/50 rounded-lg"
                    >
                      <p className="font-semibold text-sm text-yellow-800 dark:text-yellow-200">
                        {item.nama}
                      </p>
                      <p className="text-xs text-yellow-600 dark:text-yellow-400">
                        Tercatat {item.alfaCount} kali tanpa keterangan.
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    Semua absensi anggota terpantau baik.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Papan Informasi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center mb-2">
                    <Calendar className="w-4 h-4 mr-2 text-rose-500" /> Jadwal
                    Terdekat
                  </h4>
                  <div className="space-y-3">
                    {jadwalTerdekat.length > 0 ? (
                      jadwalTerdekat.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                        >
                          <p className="font-semibold text-sm">
                            {item.namaKegiatan}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-1">
                            <Clock className="w-3 h-3 mr-1.5" />{" "}
                            {item.tanggal
                              .toDate()
                              .toLocaleDateString("id-ID", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                              })}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        Tidak ada jadwal baru.
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center mb-2">
                    <Megaphone className="w-4 h-4 mr-2 text-rose-500" />{" "}
                    Pengumuman
                  </h4>
                  <div className="space-y-3">
                    {pengumumanTerbaru.length > 0 ? (
                      pengumumanTerbaru.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                        >
                          <p className="text-sm">{item.isi}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        Tidak ada pengumuman baru.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
