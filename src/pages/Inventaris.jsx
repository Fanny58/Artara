// File: src/pages/Inventaris.jsx
// Deskripsi: Komponen untuk halaman Manajemen Inventaris.

import React, { useState, useMemo, useEffect } from "react";
import { db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { Plus, Edit, Trash2, X, Loader2, Search } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Modal,
  Select,
} from "../components/ui";

const Inventaris = ({ data, showToast, user }) => {
  const { inventaris, anggota } = data;
  const [isModalOpen, setIsModalOpen] = useState(false);
  // PERUBAHAN: Struktur data peminjam diubah menjadi array of objects
  const [formData, setFormData] = useState({
    namaBarang: "",
    jumlah: 0,
    kondisi: { baik: 0, kurangBaik: 0, buruk: 0 },
    peminjam: [], // Format baru: [{ nis: '123', jumlah: 1 }, { nis: '456', jumlah: 2 }]
  });
  const [editingItem, setEditingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const isAdmin = user?.role === "owner" || user?.role === "admin";
  const inventarisCollectionRef = collection(db, "inventaris");

  useEffect(() => {
    const { baik, kurangBaik, buruk } = formData.kondisi;
    const total =
      (Number(baik) || 0) + (Number(kurangBaik) || 0) + (Number(buruk) || 0);
    setFormData((prev) => ({ ...prev, jumlah: total }));
  }, [formData.kondisi]);

  const filteredInventaris = useMemo(() => {
    return [...(inventaris || [])].filter((item) =>
      (item.namaBarang || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [inventaris, searchTerm]);

  const handleOpenModal = (itemToEdit = null) => {
    if (itemToEdit) {
      setEditingItem(itemToEdit);
      setFormData({
        namaBarang: itemToEdit.namaBarang || "",
        jumlah: itemToEdit.jumlah || 0,
        kondisi: itemToEdit.kondisi || { baik: 0, kurangBaik: 0, buruk: 0 },
        peminjam: itemToEdit.peminjam || [],
      });
    } else {
      setEditingItem(null);
      setFormData({
        namaBarang: "",
        jumlah: 0,
        kondisi: { baik: 0, kurangBaik: 0, buruk: 0 },
        peminjam: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleKondisiChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      kondisi: { ...prev.kondisi, [name]: Number(value) },
    }));
  };

  // Fungsi baru untuk mengelola daftar peminjam
  const handlePeminjamChange = (index, field, value) => {
    const newPeminjam = [...formData.peminjam];
    newPeminjam[index][field] = field === "jumlah" ? Number(value) : value;
    setFormData((prev) => ({ ...prev, peminjam: newPeminjam }));
  };

  const addPeminjam = () => {
    setFormData((prev) => ({
      ...prev,
      peminjam: [...prev.peminjam, { nis: "", jumlah: 1 }],
    }));
  };

  const removePeminjam = (index) => {
    const newPeminjam = formData.peminjam.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, peminjam: newPeminjam }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.namaBarang)
      return showToast("Nama barang tidak boleh kosong!", "error");
    if (formData.jumlah <= 0)
      return showToast("Jumlah total barang harus lebih dari 0.", "error");

    const totalDipinjam = formData.peminjam.reduce(
      (sum, p) => sum + p.jumlah,
      0
    );
    if (totalDipinjam > formData.jumlah) {
      return showToast(
        "Jumlah barang yang dipinjam tidak boleh melebihi total jumlah.",
        "error"
      );
    }

    setIsSaving(true);

    try {
      if (editingItem) {
        await updateDoc(doc(db, "inventaris", editingItem.id), formData);
        showToast("Data barang berhasil diperbarui!");
      } else {
        await addDoc(inventarisCollectionRef, formData);
        showToast("Barang baru berhasil ditambahkan!");
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving item: ", error);
      showToast("Gagal menyimpan data inventaris.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "inventaris", id));
      showToast("Barang berhasil dihapus.");
      setIsDeleting(null);
    } catch (error) {
      console.error("Error deleting item: ", error);
      showToast("Gagal menghapus data inventaris.", "error");
    }
  };

  const KondisiDisplay = ({ kondisi }) => (
    <div className="flex flex-col text-xs">
      {kondisi.baik > 0 && (
        <span className="text-green-600 dark:text-green-400">
          {kondisi.baik} Baik
        </span>
      )}
      {kondisi.kurangBaik > 0 && (
        <span className="text-yellow-600 dark:text-yellow-400">
          {kondisi.kurangBaik} Kurang Baik
        </span>
      )}
      {kondisi.buruk > 0 && (
        <span className="text-red-600 dark:text-red-400">
          {kondisi.buruk} Buruk
        </span>
      )}
    </div>
  );

  const PeminjamDisplay = ({ peminjamList }) => {
    if (!peminjamList || peminjamList.length === 0) return "-";
    return (
      <div className="flex flex-col text-xs">
        {peminjamList.map((p, index) => {
          const member = anggota.find((a) => a.nis === p.nis);
          return (
            <span key={index}>
              {member ? member.nama : "Tidak Dikenal"} ({p.jumlah})
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex-grow">
            <CardTitle>Daftar Inventaris</CardTitle>
            <div className="mt-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama barang..."
                className="flex h-10 w-full sm:w-64 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          {isAdmin && (
            <Button
              onClick={() => handleOpenModal()}
              className="w-full sm:w-auto mt-4 sm:mt-0"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Barang
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Nama Barang
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Total Jumlah
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Rincian Kondisi
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Peminjam
                  </th>
                  {isAdmin && (
                    <th scope="col" className="px-6 py-3 text-right">
                      Aksi
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredInventaris.map((item) => (
                  <tr
                    key={item.id}
                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                      {item.namaBarang}
                    </td>
                    <td className="px-6 py-4 font-bold">{item.jumlah}</td>
                    <td className="px-6 py-4">
                      <KondisiDisplay kondisi={item.kondisi} />
                    </td>
                    <td className="px-6 py-4">
                      <PeminjamDisplay peminjamList={item.peminjam} />
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button
                          variant="outline"
                          className="p-2 h-auto"
                          onClick={() => handleOpenModal(item)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          className="p-2 h-auto"
                          onClick={() => setIsDeleting(item)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingItem ? "Ubah Barang" : "Tambah Barang Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Nama Barang</label>
            <Input
              name="namaBarang"
              value={formData.namaBarang}
              onChange={handleChange}
              placeholder="Contoh: Bendera Merah Putih"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Rincian Kondisi</label>
            <div className="grid grid-cols-3 gap-2 mt-1 p-3 border dark:border-gray-700 rounded-md">
              <div>
                <label className="text-xs">Baik</label>
                <Input
                  type="number"
                  name="baik"
                  value={formData.kondisi.baik}
                  onChange={handleKondisiChange}
                  min="0"
                />
              </div>
              <div>
                <label className="text-xs">Kurang Baik</label>
                <Input
                  type="number"
                  name="kurangBaik"
                  value={formData.kondisi.kurangBaik}
                  onChange={handleKondisiChange}
                  min="0"
                />
              </div>
              <div>
                <label className="text-xs">Buruk</label>
                <Input
                  type="number"
                  name="buruk"
                  value={formData.kondisi.buruk}
                  onChange={handleKondisiChange}
                  min="0"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Total Jumlah</label>
            <Input
              type="number"
              name="jumlah"
              value={formData.jumlah}
              readOnly
              disabled
              className="bg-gray-100 dark:bg-gray-700"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Peminjam</label>
            <div className="space-y-2 mt-1">
              {formData.peminjam.map((p, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Select
                    className="flex-grow"
                    value={p.nis}
                    onChange={(e) =>
                      handlePeminjamChange(index, "nis", e.target.value)
                    }
                  >
                    <option value="">Pilih Anggota</option>
                    {anggota.map((a) => (
                      <option key={a.id} value={a.nis}>
                        {a.nama}
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="number"
                    value={p.jumlah}
                    onChange={(e) =>
                      handlePeminjamChange(index, "jumlah", e.target.value)
                    }
                    className="w-20"
                    min="1"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    className="p-2 h-10"
                    onClick={() => removePeminjam(index)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={addPeminjam}
              >
                + Tambah Peminjam
              </Button>
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="buttona"
              variant="outline"
              onClick={handleCloseModal}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Menyimpan...
                </>
              ) : (
                "Simpan"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!isDeleting}
        onClose={() => setIsDeleting(null)}
        title="Konfirmasi Hapus"
      >
        <div>
          <p>
            Apakah Anda yakin ingin menghapus barang{" "}
            <span className="font-bold">{isDeleting?.namaBarang}</span>?
          </p>
          <div className="flex justify-end space-x-2 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleting(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => handleDelete(isDeleting.id)}
            >
              Ya, Hapus
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Inventaris;
