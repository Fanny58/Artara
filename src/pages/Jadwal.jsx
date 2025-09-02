// File: src/pages/Jadwal.jsx
// Deskripsi: Komponen untuk halaman Manajemen Jadwal.

import React, { useState } from "react";
import { db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  Clock,
  MapPin,
  Shirt,
  Archive,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Modal,
} from "../components/ui";

const formatDate = (timestamp) => {
  if (!timestamp || !timestamp.toDate)
    return { day: "00", month: "N/A", full: "N/A" };
  const date = timestamp.toDate();
  return {
    day: date.toLocaleDateString("id-ID", { day: "2-digit" }),
    month: date.toLocaleDateString("id-ID", { month: "short" }),
    full: date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
  };
};

const Jadwal = ({ data, showToast, user }) => {
  const { jadwal } = data;
  const [isModalOpen, setIsModalOpen] = useState(false);
  // PERUBAHAN: Menambahkan field pakaian dan perlengkapan
  const [formData, setFormData] = useState({
    namaKegiatan: "",
    lokasi: "",
    tanggal: "",
    waktuMulai: "",
    waktuSelesai: "",
    keterangan: "",
    pakaian: "",
    perlengkapan: "",
  });
  const [editingJadwal, setEditingJadwal] = useState(null);
  const [isDeleting, setIsDeleting] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const isAdmin = user?.role === "owner" || user?.role === "admin";
  const jadwalCollectionRef = collection(db, "jadwal");

  const handleOpenModal = (jadwalToEdit = null) => {
    if (jadwalToEdit) {
      setEditingJadwal(jadwalToEdit);
      const tanggalForInput =
        jadwalToEdit.tanggal && jadwalToEdit.tanggal.toDate
          ? jadwalToEdit.tanggal.toDate().toISOString().split("T")[0]
          : "";
      setFormData({
        namaKegiatan: jadwalToEdit.namaKegiatan || "",
        lokasi: jadwalToEdit.lokasi || "",
        tanggal: tanggalForInput,
        waktuMulai: jadwalToEdit.waktuMulai || "",
        waktuSelesai: jadwalToEdit.waktuSelesai || "",
        keterangan: jadwalToEdit.keterangan || "",
        // PERUBAHAN: Mengisi data pakaian dan perlengkapan saat edit
        pakaian: jadwalToEdit.pakaian || "",
        perlengkapan: jadwalToEdit.perlengkapan || "",
      });
    } else {
      setEditingJadwal(null);
      setFormData({
        namaKegiatan: "",
        lokasi: "",
        tanggal: "",
        waktuMulai: "",
        waktuSelesai: "",
        keterangan: "",
        pakaian: "",
        perlengkapan: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingJadwal(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.namaKegiatan || !formData.tanggal)
      return showToast("Kegiatan dan Tanggal tidak boleh kosong!", "error");
    setIsSaving(true);

    try {
      const dataToSave = { ...formData, tanggal: new Date(formData.tanggal) };
      if (editingJadwal) {
        await updateDoc(doc(db, "jadwal", editingJadwal.id), dataToSave);
        showToast("Jadwal berhasil diperbarui!");
      } else {
        await addDoc(jadwalCollectionRef, dataToSave);
        showToast("Jadwal baru berhasil ditambahkan!");
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving schedule: ", error);
      showToast("Gagal menyimpan jadwal.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "jadwal", id));
      showToast("Jadwal berhasil dihapus.");
      setIsDeleting(null);
    } catch (error) {
      console.error("Error deleting schedule: ", error);
      showToast("Gagal menghapus jadwal.", "error");
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Daftar Jadwal Kegiatan</CardTitle>
          {isAdmin && (
            <Button onClick={() => handleOpenModal()}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Jadwal
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jadwal.map((item) => {
              const { day, month, full } = formatDate(item.tanggal);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700 flex space-x-4"
                >
                  <div className="flex flex-col items-center justify-center bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 rounded-lg p-2 h-20 w-20 flex-shrink-0">
                    <span className="text-3xl font-bold">{day}</span>
                    <span className="text-sm font-semibold uppercase">
                      {month}
                    </span>
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {item.namaKegiatan}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {full}
                      </p>
                      <div className="text-sm text-gray-600 dark:text-gray-300 mt-2 space-y-1">
                        <p className="flex items-center">
                          <Clock className="w-3 h-3 mr-2 flex-shrink-0" />{" "}
                          {item.waktuMulai || "N/A"} -{" "}
                          {item.waktuSelesai || "N/A"}
                        </p>
                        <p className="flex items-center">
                          <MapPin className="w-3 h-3 mr-2 flex-shrink-0" />{" "}
                          {item.lokasi || "N/A"}
                        </p>
                        {/* PERUBAHAN: Menampilkan pakaian dan perlengkapan */}
                        <p className="flex items-center">
                          <Shirt className="w-3 h-3 mr-2 flex-shrink-0" />{" "}
                          {item.pakaian || "N/A"}
                        </p>
                        <p className="flex items-center">
                          <Archive className="w-3 h-3 mr-2 flex-shrink-0" />{" "}
                          {item.perlengkapan || "N/A"}
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex space-x-2 mt-3 self-end">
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
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingJadwal ? "Ubah Jadwal" : "Tambah Jadwal Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Tanggal Kegiatan</label>
            <Input
              type="date"
              name="tanggal"
              value={formData.tanggal}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Nama Kegiatan</label>
            <Input
              name="namaKegiatan"
              value={formData.namaKegiatan}
              onChange={handleChange}
              placeholder="Contoh: Latihan Rutin"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Waktu Mulai</label>
              <Input
                type="time"
                name="waktuMulai"
                value={formData.waktuMulai}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Waktu Selesai</label>
              <Input
                type="time"
                name="waktuSelesai"
                value={formData.waktuSelesai}
                onChange={handleChange}
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Lokasi</label>
            <Input
              name="lokasi"
              value={formData.lokasi}
              onChange={handleChange}
              placeholder="Contoh: Lapangan Merdeka"
            />
          </div>
          {/* PERUBAHAN: Menambahkan input untuk pakaian dan perlengkapan */}
          <div>
            <label className="text-sm font-medium">
              Pakaian yang Digunakan
            </label>
            <Input
              name="pakaian"
              value={formData.pakaian}
              onChange={handleChange}
              placeholder="Contoh: Pakaian PDL"
            />
          </div>
          <div>
            <label className="text-sm font-medium">
              Perlengkapan yang Dibawa
            </label>
            <Input
              name="perlengkapan"
              value={formData.perlengkapan}
              onChange={handleChange}
              placeholder="Contoh: Topi, Sarung Tangan"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Keterangan</label>
            <Input
              name="keterangan"
              value={formData.keterangan}
              onChange={handleChange}
              placeholder="Opsional"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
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
            Apakah Anda yakin ingin menghapus jadwal{" "}
            <span className="font-bold">"{isDeleting?.namaKegiatan}"</span>?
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

export default Jadwal;
