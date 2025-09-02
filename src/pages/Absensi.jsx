// File: src/pages/Absensi.jsx
// Deskripsi: Komponen untuk halaman Absensi dengan QR Scanner dan Manual Input.

import React, { useState, useEffect, useMemo, useRef } from "react";
import { db } from "../firebaseConfig";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { Html5Qrcode } from "html5-qrcode";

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
  <div className={`p-6 ${className}`}>{children}</div>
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
    default: "bg-blue-600 text-white hover:bg-blue-700",
    outline:
      "border border-gray-300 dark:border-gray-600 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800",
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

const Absensi = ({ data, showToast }) => {
  const { anggota } = data;
  const [manualTab, setManualTab] = useState("Hadir");
  const [absensiHariIni, setAbsensiHariIni] = useState([]);
  const absensiCollectionRef = collection(db, "log_absensi");
  const scannerRef = useRef(null);

  useEffect(() => {
    // PERBAIKAN KAMERA: Menggunakan Html5Qrcode untuk kontrol lebih baik
    const html5QrCode = new Html5Qrcode("reader");
    scannerRef.current = html5QrCode;
    let isScanning = true;

    const startScanner = () => {
      if (!isScanning || !scannerRef.current) return;
      html5QrCode
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText, decodedResult) => {
            if (isScanning) {
              isScanning = false;
              handleAbsensi(decodedText, "Hadir");
              html5QrCode.stop().then(() => {
                setTimeout(() => {
                  isScanning = true;
                  if (document.getElementById("reader")) {
                    startScanner();
                  }
                }, 3000);
              });
            }
          },
          (errorMessage) => {
            /* Abaikan error */
          }
        )
        .catch((err) => {
          console.error("Gagal memulai pemindai.", err);
        });
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current
          .stop()
          .catch((err) => console.error("Gagal menghentikan pemindai.", err));
      }
    };
  }, []);

  const fetchAbsensiHariIni = async () => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const q = query(
      absensiCollectionRef,
      where("waktu", ">=", todayStart),
      where("waktu", "<=", todayEnd)
    );
    const querySnapshot = await getDocs(q);
    const absensiList = querySnapshot.docs.map((doc) => doc.data());
    setAbsensiHariIni(absensiList);
  };

  useEffect(() => {
    fetchAbsensiHariIni();
  }, []);

  const handleAbsensi = async (qrData, keterangan) => {
    const [nis] = qrData.split("_");
    const member = anggota.find((a) => a.nis === nis);
    if (!member) {
      showToast(`Anggota dengan NIS ${nis} tidak ditemukan.`, "error");
      return;
    }

    const sudahAbsen = absensiHariIni.find((a) => a.nis === nis);
    if (sudahAbsen) {
      showToast(
        `${member.nama} sudah absen (${sudahAbsen.keterangan}).`,
        "error"
      );
      return;
    }

    const dataAbsensi = {
      waktu: new Date(),
      nis: member.nis,
      nama: member.nama,
      kelas: member.kelas,
      bidang: member.bidang,
      keterangan: keterangan,
    };

    try {
      await addDoc(absensiCollectionRef, dataAbsensi);
      showToast(`Absensi ${member.nama} (${keterangan}) berhasil!`);
      fetchAbsensiHariIni();
    } catch (error) {
      console.error("Gagal menyimpan absensi: ", error);
      showToast("Gagal menyimpan absensi.", "error");
    }
  };

  const anggotaBelumAbsen = useMemo(() => {
    const nisSudahAbsen = absensiHariIni.map((a) => a.nis);
    return anggota.filter((m) => !nisSudahAbsen.includes(m.nis));
  }, [anggota, absensiHariIni]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Pindai QR Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div id="reader" style={{ width: "100%" }}></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              Sudah Hadir Hari Ini (
              {absensiHariIni.filter((a) => a.keterangan === "Hadir").length})
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-96 overflow-y-auto">
            <ul className="divide-y dark:divide-gray-700">
              {absensiHariIni
                .filter((a) => a.keterangan === "Hadir")
                .map((absen) => (
                  <li key={absen.nis} className="py-2">
                    {absen.nama}
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Input Absensi Manual</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-b dark:border-gray-700 mb-4">
              <nav className="flex space-x-4">
                <button
                  onClick={() => setManualTab("Hadir")}
                  className={`py-2 px-4 text-sm font-medium ${
                    manualTab === "Hadir"
                      ? "border-b-2 border-blue-500 text-blue-600"
                      : "text-gray-500"
                  }`}
                >
                  Hadir
                </button>
                <button
                  onClick={() => setManualTab("Izin")}
                  className={`py-2 px-4 text-sm font-medium ${
                    manualTab === "Izin"
                      ? "border-b-2 border-blue-500 text-blue-600"
                      : "text-gray-500"
                  }`}
                >
                  Izin
                </button>
                <button
                  onClick={() => setManualTab("Sakit")}
                  className={`py-2 px-4 text-sm font-medium ${
                    manualTab === "Sakit"
                      ? "border-b-2 border-blue-500 text-blue-600"
                      : "text-gray-500"
                  }`}
                >
                  Sakit
                </button>
                <button
                  onClick={() => setManualTab("Tanpa Keterangan")}
                  className={`py-2 px-4 text-sm font-medium ${
                    manualTab === "Tanpa Keterangan"
                      ? "border-b-2 border-blue-500 text-blue-600"
                      : "text-gray-500"
                  }`}
                >
                  Alfa
                </button>
              </nav>
            </div>
            <div className="max-h-[600px] overflow-y-auto">
              {anggotaBelumAbsen.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{member.nama}</p>
                    <p className="text-sm text-gray-500">{member.kelas}</p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => handleAbsensi(member.nis, manualTab)}
                  >
                    Tandai {manualTab}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Absensi;
