// File: src/pages/Anggota.jsx
// Deskripsi: Komponen untuk halaman Manajemen Anggota dengan QR Code.

import React, { useState, useMemo } from "react";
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
  QrCode,
  Download,
  Search,
  Loader2,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Modal,
} from "../components/ui";

const Anggota = ({ data, showToast, onViewProfile }) => {
  // <-- Tambahkan prop onViewProfile
  const { anggota } = data;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedAnggota, setSelectedAnggota] = useState(null);
  const [formData, setFormData] = useState({
    no: 0,
    nis: "",
    nama: "",
    kelas: "",
    bidang: "",
    totalTabungan: 0,
  });
  const [editingAnggota, setEditingAnggota] = useState(null);
  const [isDeleting, setIsDeleting] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const anggotaCollectionRef = collection(db, "anggota");

  const filteredAnggota = useMemo(() => {
    const filtered = [...(anggota || [])].filter((member) => {
      const term = searchTerm.toLowerCase();
      return (
        (member.nama || "").toLowerCase().includes(term) ||
        (member.nis || "").toLowerCase().includes(term)
      );
    });
    const sorted = filtered.sort((a, b) => (a.no || 0) - (b.no || 0));
    const capas = sorted.filter((m) => m.kelas && m.kelas.startsWith("X "));
    const pasbar = sorted.filter(
      (m) =>
        m.kelas && (m.kelas.startsWith("XI ") || m.kelas.startsWith("XII "))
    );
    return { capas, pasbar };
  }, [anggota, searchTerm]);

  const handleDownloadAllQRs = async () => {
    if (anggota.length === 0)
      return showToast("Tidak ada anggota untuk diunduh.", "error");
    setIsDownloading(true);
    showToast("Mempersiapkan file ZIP...", "success");
    const zip = new JSZip();

    anggota.forEach((member) => {
      const qrValue = `${member.nis}_${member.nama}_${member.kelas}`;
      const svgString = `<?xml version="1.0" standalone="no"?><!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">${new XMLSerializer().serializeToString(
        document.getElementById(`qr-${member.nis}`)
      )}`;
      zip.file(`${member.nama}.svg`, svgString);
    });

    zip.generateAsync({ type: "blob" }).then((content) => {
      saveAs(content, "QRCode_Anggota_ArtaKita.zip");
      setIsDownloading(false);
    });
  };

  const handleOpenModal = (anggotaToEdit = null) => {
    if (anggotaToEdit) {
      setEditingAnggota(anggotaToEdit);
      setFormData({
        no: anggotaToEdit.no || 0,
        nis: anggotaToEdit.nis || "",
        nama: anggotaToEdit.nama || "",
        kelas: anggotaToEdit.kelas || "",
        bidang: anggotaToEdit.bidang || "",
        totalTabungan: anggotaToEdit.totalTabungan || 0,
      });
    } else {
      setEditingAnggota(null);
      setFormData({
        no: 0,
        nis: "",
        nama: "",
        kelas: "",
        bidang: "",
        totalTabungan: 0,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAnggota(null);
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
    if (!formData.nama || !formData.nis)
      return showToast("Nama dan NIS tidak boleh kosong!", "error");
    setIsSaving(true);

    try {
      if (editingAnggota) {
        await updateDoc(doc(db, "anggota", editingAnggota.id), formData);
        showToast("Data anggota berhasil diperbarui!");
      } else {
        await addDoc(anggotaCollectionRef, formData);
        showToast("Anggota baru berhasil ditambahkan!");
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving document: ", error);
      showToast("Gagal menyimpan data.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "anggota", id));
      showToast("Anggota berhasil dihapus.");
      setIsDeleting(null);
    } catch (error) {
      console.error("Error deleting document: ", error);
      showToast("Gagal menghapus data.", "error");
    }
  };

  const handleShowQr = (member) => {
    setSelectedAnggota(member);
    setIsQrModalOpen(true);
  };

  const AnggotaTable = ({ title, data }) => (
    <div className="mt-4">
      <h4 className="text-xl font-bold mb-4 px-4 sm:px-6">{title}</h4>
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
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      onViewProfile(item);
                    }}
                    className="hover:underline hover:text-rose-500"
                  >
                    {item.nama}
                  </a>
                </td>
                <td className="px-6 py-4">{item.kelas}</td>
                <td className="px-6 py-4">{item.bidang}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <Button
                    variant="outline"
                    className="p-2 h-auto"
                    onClick={() => handleShowQr(item)}
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 gap-4 md:hidden px-4 pb-4">
        {data.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700 flex flex-col space-y-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onViewProfile(item);
                  }}
                  className="font-bold text-lg text-gray-900 dark:text-white hover:underline hover:text-rose-500"
                >
                  {item.no}. {item.nama}
                </a>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                  {item.nis}
                </p>
              </div>
              <div className="flex space-x-1 flex-shrink-0">
                <Button
                  variant="outline"
                  className="p-2 h-auto"
                  onClick={() => handleShowQr(item)}
                >
                  <QrCode className="w-4 h-4" />
                </Button>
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
            </div>
            <div className="text-sm border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between">
              <p>
                <span className="font-semibold text-gray-600 dark:text-gray-400">
                  Kelas:
                </span>{" "}
                {item.kelas}
              </p>
              <p>
                <span className="font-semibold text-gray-600 dark:text-gray-400">
                  Bidang:
                </span>{" "}
                {item.bidang}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div style={{ height: 0, width: 0, overflow: "hidden" }}>
        {anggota.map((member) => (
          <QRCodeSVG
            key={member.nis}
            id={`qr-${member.nis}`}
            value={`${member.nis}_${member.nama}_${member.kelas}`}
            size={256}
            includeMargin={true}
          />
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex-grow">
            <CardTitle>Daftar Anggota</CardTitle>
            <div className="mt-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama atau NIS..."
                className="flex h-10 w-full sm:w-64 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto flex-shrink-0">
            <Button
              variant="outline"
              onClick={handleDownloadAllQRs}
              disabled={isDownloading}
              className="w-full"
            >
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? "Memproses..." : "Download QR"}
            </Button>
            <Button onClick={() => handleOpenModal()} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Anggota
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredAnggota.pasbar.length > 0 && (
            <AnggotaTable
              title="PASBAR (Kelas XI & XII)"
              data={filteredAnggota.pasbar}
            />
          )}
          {filteredAnggota.capas.length > 0 && (
            <AnggotaTable
              title="CAPAS (Kelas X)"
              data={filteredAnggota.capas}
            />
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingAnggota ? "Ubah Anggota" : "Tambah Anggota Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">No. Urut</label>
            <Input
              type="number"
              name="no"
              value={formData.no}
              onChange={handleChange}
              placeholder="Nomor Urut"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">NIS</label>
            <Input
              name="nis"
              value={formData.nis}
              onChange={handleChange}
              placeholder="Nomor Induk Siswa"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Nama Lengkap</label>
            <Input
              name="nama"
              value={formData.nama}
              onChange={handleChange}
              placeholder="Masukkan nama"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Kelas</label>
            <Input
              name="kelas"
              value={formData.kelas}
              onChange={handleChange}
              placeholder="Contoh: XI TJKT 1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Bidang</label>
            <Input
              name="bidang"
              value={formData.bidang}
              onChange={handleChange}
              placeholder="Contoh: Adpas, Binlat"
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
            Apakah Anda yakin ingin menghapus anggota bernama{" "}
            <span className="font-bold">{isDeleting?.nama}</span>?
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

      <Modal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        title={`QR Code untuk ${selectedAnggota?.nama}`}
      >
        <div className="flex flex-col items-center justify-center">
          {selectedAnggota?.nis && (
            <QRCodeSVG
              value={`${selectedAnggota.nis}_${selectedAnggota.nama}_${selectedAnggota.kelas}`}
              size={256}
              includeMargin={true}
            />
          )}
          <p className="mt-4 font-mono text-lg">{selectedAnggota?.nis}</p>
          <p className="text-sm text-gray-500">
            Gunakan kode ini untuk absensi
          </p>
        </div>
      </Modal>
    </>
  );
};

export default Anggota;
