// File: src/pages/Tabungan.jsx
// Deskripsi: Komponen untuk halaman Manajemen Tabungan.

import React, { useState, useMemo } from "react";
import { db } from "../firebaseConfig";
import { collection, addDoc, doc, runTransaction } from "firebase/firestore";
import { Plus, X } from "lucide-react";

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
    className={`p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 ${className}`}
  >
    {children}
  </div>
);
const CardTitle = ({ children }) => (
  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
    {children}
  </h3>
);
const CardDescription = ({ children }) => (
  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{children}</p>
);
const CardContent = ({ children, className }) => (
  <div className={`p-0 ${className}`}>{children}</div>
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
    success: "bg-green-600 text-white hover:bg-green-700",
    outline:
      "border border-gray-300 dark:border-gray-600 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800",
    ghost: "hover:bg-gray-100 dark:hover:bg-gray-800",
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
const Input = (props) => (
  <input
    {...props}
    className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
  />
);
const Select = ({ children, ...props }) => (
  <select
    {...props}
    className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none"
  >
    {children}
  </select>
);
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <Button variant="ghost" className="p-1 h-auto" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </CardHeader>
          <div className="p-6">{children}</div>
        </Card>
      </div>
    </div>
  );
};

const formatRupiah = (number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number || 0);

const Tabungan = ({ data, showToast }) => {
  const { anggota } = data;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnggota, setSelectedAnggota] = useState(null);
  const [formData, setFormData] = useState({ jenis: "Setoran", jumlah: 0 });

  const totalTabungan = useMemo(
    () =>
      (anggota || []).reduce(
        (acc, member) => acc + (member.totalTabungan || 0),
        0
      ),
    [anggota]
  );

  const sortedAnggota = useMemo(() => {
    const sorted = [...(anggota || [])].sort(
      (a, b) => (a.no || 0) - (b.no || 0)
    );
    const capas = sorted.filter((m) => m.kelas && m.kelas.startsWith("X "));
    const pasbar = sorted.filter(
      (m) =>
        m.kelas && (m.kelas.startsWith("XI ") || m.kelas.startsWith("XII "))
    );
    return { capas, pasbar };
  }, [anggota]);

  const handleOpenModal = (member) => {
    setSelectedAnggota(member);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAnggota(null);
    setFormData({ jenis: "Setoran", jumlah: 0 });
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAnggota || formData.jumlah <= 0)
      return showToast("Jumlah harus lebih dari 0.", "error");

    const logTabunganRef = collection(db, "log_tabungan");
    const anggotaDocRef = doc(db, "anggota", selectedAnggota.id);

    try {
      await runTransaction(db, async (transaction) => {
        const anggotaDoc = await transaction.get(anggotaDocRef);
        if (!anggotaDoc.exists()) throw "Dokumen anggota tidak ditemukan!";

        const currentTabungan = anggotaDoc.data().totalTabungan || 0;
        let newTotalTabungan;

        if (formData.jenis === "Setoran") {
          newTotalTabungan = currentTabungan + formData.jumlah;
        } else {
          if (currentTabungan < formData.jumlah) throw "Saldo tidak mencukupi.";
          newTotalTabungan = currentTabungan - formData.jumlah;
        }

        transaction.update(anggotaDocRef, { totalTabungan: newTotalTabungan });
        transaction.set(doc(logTabunganRef), {
          waktu: new Date(),
          nis: selectedAnggota.nis,
          nama: selectedAnggota.nama,
          jenis: formData.jenis,
          jumlah: formData.jumlah,
        });
      });

      handleCloseModal();
      showToast("Transaksi tabungan berhasil!");
    } catch (error) {
      console.error("Error saving transaction: ", error);
      showToast(`Gagal: ${error}`, "error");
    }
  };

  const AnggotaDisplay = ({ title, data }) => (
    <div className="mt-4">
      <h4 className="text-xl font-bold mb-4 px-4 sm:px-6">{title}</h4>
      {/* Tampilan Tabel untuk Desktop */}
      <div className="overflow-x-auto hidden md:block">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">
                No
              </th>
              <th scope="col" className="px-6 py-3">
                NIS
              </th>
              <th scope="col" className="px-6 py-3">
                Nama
              </th>
              <th scope="col" className="px-6 py-3">
                Kelas
              </th>
              <th scope="col" className="px-6 py-3">
                Bidang
              </th>
              <th scope="col" className="px-6 py-3">
                Total Tabungan
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr
                key={item.id}
                className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                <td className="px-6 py-4">{item.no}</td>
                <td className="px-6 py-4">{item.nis}</td>
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                  {item.nama}
                </td>
                <td className="px-6 py-4">{item.kelas}</td>
                <td className="px-6 py-4">{item.bidang}</td>
                <td className="px-6 py-4">
                  {formatRupiah(item.totalTabungan)}
                </td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="success"
                    onClick={() => handleOpenModal(item)}
                  >
                    Transaksi
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Tampilan Kartu untuk Mobile */}
      <div className="grid grid-cols-1 gap-4 md:hidden px-4 pb-4">
        {data.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700 flex flex-col space-y-3"
          >
            <div>
              <p className="font-bold text-lg text-gray-900 dark:text-white">
                {item.no}. {item.nama}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                {item.nis}
              </p>
            </div>
            <div className="text-sm border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-center">
              <div>
                <p>
                  <span className="font-semibold text-gray-600 dark:text-gray-400">
                    Total Saldo:
                  </span>
                </p>
                <p className="font-bold text-lg">
                  {formatRupiah(item.totalTabungan)}
                </p>
              </div>
              <Button variant="success" onClick={() => handleOpenModal(item)}>
                Transaksi
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex-1">
            <CardTitle>Tabungan Siswa</CardTitle>
            <CardDescription>
              Total tabungan seluruh anggota:{" "}
              <span className="font-bold">{formatRupiah(totalTabungan)}</span>
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {sortedAnggota.pasbar.length > 0 && (
            <AnggotaDisplay title="PASBAR" data={sortedAnggota.pasbar} />
          )}
          {sortedAnggota.capas.length > 0 && (
            <AnggotaDisplay title="CAPAS" data={sortedAnggota.capas} />
          )}
        </CardContent>
      </Card>

      {selectedAnggota && (
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={`Transaksi untuk ${selectedAnggota.nama}`}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p>
                Saldo Saat Ini:{" "}
                <span className="font-bold">
                  {formatRupiah(selectedAnggota.totalTabungan)}
                </span>
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Jenis Transaksi</label>
              <Select
                name="jenis"
                value={formData.jenis}
                onChange={handleChange}
                required
              >
                <option value="Setoran">Setoran</option>
                <option value="Penarikan">Penarikan</option>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Jumlah (Rp)</label>
              <Input
                type="number"
                name="jumlah"
                value={formData.jumlah}
                onChange={handleChange}
                placeholder="0"
                required
              />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
              >
                Batal
              </Button>
              <Button type="submit">Simpan Transaksi</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default Tabungan;
