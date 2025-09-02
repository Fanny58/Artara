// File: src/pages/Pengumuman.jsx
// Deskripsi: Komponen untuk halaman Manajemen Pengumuman.

import React, { useState, useMemo } from "react";
import { db } from "../firebaseConfig";
import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Plus, Trash2, X, Loader2, Megaphone } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Modal,
} from "../components/ui";

// Komponen Textarea terpisah untuk styling
const Textarea = (props) => (
  <textarea
    {...props}
    className="flex min-h-[120px] w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
  />
);

const formatDate = (timestamp) => {
  if (!timestamp || !timestamp.toDate) return "N/A";
  return timestamp
    .toDate()
    .toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
};

const Pengumuman = ({ data, showToast, user }) => {
  const { pengumuman } = data;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isiPengumuman, setIsiPengumuman] = useState("");
  const [isDeleting, setIsDeleting] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const isAdmin = user?.role === "owner" || user?.role === "admin";
  const pengumumanCollectionRef = collection(db, "pengumuman");

  const sortedPengumuman = useMemo(() => {
    return [...(pengumuman || [])].sort(
      (a, b) => b.waktu.toDate() - a.waktu.toDate()
    );
  }, [pengumuman]);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsiPengumuman("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isiPengumuman.trim())
      return showToast("Isi pengumuman tidak boleh kosong.", "error");
    setIsSaving(true);

    try {
      await addDoc(pengumumanCollectionRef, {
        isi: isiPengumuman,
        waktu: new Date(),
      });
      handleCloseModal();
      showToast("Pengumuman berhasil dipublikasikan!");
    } catch (error) {
      console.error("Error adding announcement: ", error);
      showToast("Gagal menambahkan pengumuman.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "pengumuman", id));
      showToast("Pengumuman berhasil dihapus.");
      setIsDeleting(null);
    } catch (error) {
      console.error("Error deleting announcement: ", error);
      showToast("Gagal menghapus pengumuman.", "error");
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Papan Pengumuman</CardTitle>
          {isAdmin && (
            <Button onClick={handleOpenModal}>
              <Plus className="w-4 h-4 mr-2" />
              Buat Pengumuman
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedPengumuman.length > 0 ? (
              sortedPengumuman.map((item) => (
                <div
                  key={item.id}
                  className="p-4 border rounded-lg dark:border-gray-700 flex justify-between items-start gap-4 bg-white dark:bg-gray-800"
                >
                  <div className="flex-shrink-0 pt-1">
                    <Megaphone className="w-5 h-5 text-rose-500" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                      {item.isi}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {formatDate(item.waktu)}
                    </p>
                  </div>
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      className="p-2 h-auto text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 flex-shrink-0"
                      onClick={() => setIsDeleting(item)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center py-8 text-gray-500">
                Belum ada pengumuman.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Buat Pengumuman Baru"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Isi Pengumuman</label>
            <Textarea
              value={isiPengumuman}
              onChange={(e) => setIsiPengumuman(e.target.value)}
              required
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
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                  Mempublikasikan...
                </>
              ) : (
                "Publikasikan"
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
          <p>Apakah Anda yakin ingin menghapus pengumuman ini?</p>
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

export default Pengumuman;
