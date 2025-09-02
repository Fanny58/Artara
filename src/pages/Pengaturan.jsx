// File: src/pages/Pengaturan.jsx
// Deskripsi: Halaman khusus untuk Owner melakukan aksi administratif.

import React, { useState } from "react";
import { db } from "../firebaseConfig";
import { collection, getDocs, writeBatch } from "firebase/firestore";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  Button,
  Modal,
} from "../components/ui";

const Pengaturan = ({ showToast, user }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [collectionToDelete, setCollectionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Hanya owner yang bisa melihat halaman ini
  if (user.role !== "owner") {
    return (
      <Card>
        <CardContent className="text-center">
          <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
          <h3 className="text-xl font-bold">Akses Ditolak</h3>
          <p className="text-gray-500">
            Anda tidak memiliki izin untuk mengakses halaman ini.
          </p>
        </CardContent>
      </Card>
    );
  }

  const collections = [
    { name: "Log Absensi", id: "log_absensi" },
    { name: "Log Tabungan", id: "log_tabungan" },
    { name: "Transaksi Kas", id: "transaksi_kas" },
  ];

  const openConfirmationModal = (collectionInfo) => {
    setCollectionToDelete(collectionInfo);
    setIsModalOpen(true);
  };

  const handleClearCollection = async () => {
    if (!collectionToDelete) return;
    setIsDeleting(true);

    try {
      const collectionRef = collection(db, collectionToDelete.id);
      const querySnapshot = await getDocs(collectionRef);

      if (querySnapshot.empty) {
        showToast(
          `Tidak ada data untuk dihapus di ${collectionToDelete.name}.`,
          "success"
        );
        setIsDeleting(false);
        setIsModalOpen(false);
        return;
      }

      // Gunakan batch write untuk menghapus hingga 500 dokumen sekaligus
      const batch = writeBatch(db);
      querySnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();

      showToast(
        `Semua data di ${collectionToDelete.name} berhasil dihapus!`,
        "success"
      );
    } catch (error) {
      console.error(`Gagal menghapus koleksi ${collectionToDelete.id}:`, error);
      showToast(`Gagal menghapus data: ${error.message}`, "error");
    } finally {
      setIsDeleting(false);
      setIsModalOpen(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Pengaturan Aplikasi</CardTitle>
          <CardDescription>
            Kelola pengaturan dan data aplikasi di sini. Harap berhati-hati.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 border-2 border-red-500/50 rounded-lg">
            <h4 className="text-lg font-bold text-red-500 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Zona Berbahaya
            </h4>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              Aksi di bawah ini bersifat permanen dan tidak dapat diurungkan.
              Pastikan Anda tahu apa yang Anda lakukan.
            </p>
            <div className="space-y-3">
              {collections.map((col) => (
                <div
                  key={col.id}
                  className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-md"
                >
                  <div>
                    <p className="font-semibold">Hapus Semua {col.name}</p>
                    <p className="text-xs text-gray-500">
                      Ini akan menghapus semua riwayat data di koleksi ini.
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => openConfirmationModal(col)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Hapus
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Konfirmasi Hapus"
      >
        <div>
          <p>
            Apakah Anda benar-benar yakin ingin menghapus **semua** data di{" "}
            <span className="font-bold">{collectionToDelete?.name}</span>?
          </p>
          <p className="text-sm text-red-500 mt-2">
            Aksi ini tidak dapat diurungkan.
          </p>
          <div className="flex justify-end space-x-2 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isDeleting}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleClearCollection}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Menghapus...
                </>
              ) : (
                "Ya, Hapus Semua"
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Pengaturan;
