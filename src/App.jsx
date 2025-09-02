// File: src/App.jsx
// Deskripsi: Ini adalah komponen utama yang mengatur layout dan halaman.

import React, { useState, useEffect } from "react";
import { db, auth } from "./firebaseConfig";
import { collection, onSnapshot, query, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  BarChart2,
  LayoutDashboard,
  Users,
  DollarSign,
  Calendar,
  Archive,
  Bell,
  FileText,
  Menu,
  Sun,
  Moon,
  Wallet,
  UserCheck,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";

// Impor halaman-halaman
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import Laporan from "./pages/Laporan";
import Anggota from "./pages/Anggota";
import Kas from "./pages/Kas";
import Jadwal from "./pages/Jadwal";
import Tabungan from "./pages/Tabungan";
import Absensi from "./pages/Absensi";
import Inventaris from "./pages/Inventaris";
import Pengumuman from "./pages/Pengumuman";
import ProfilAnggota from "./pages/ProfilAnggota";
import Pengaturan from "./pages/Pengaturan"; // <-- Impor halaman baru

const NotificationModal = ({ message, type, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const isSuccess = type === "success";
  const title = isSuccess ? "Berhasil!" : "Terjadi Kesalahan";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <style>{`
                .checkmark__circle { stroke-dasharray: 166; stroke-dashoffset: 166; stroke-width: 2; stroke-miterlimit: 10; stroke: #4caf50; fill: none; animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards; }
                .checkmark__check { transform-origin: 50% 50%; stroke-dasharray: 48; stroke-dashoffset: 48; stroke-width: 2; stroke: #4caf50; fill: none; animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards; }
                .cross__circle { stroke-dasharray: 166; stroke-dashoffset: 166; stroke-width: 2; stroke-miterlimit: 10; stroke: #f44336; fill: none; animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards; }
                .cross__path { transform-origin: 50% 50%; stroke-dasharray: 48; stroke-dashoffset: 48; stroke-width: 2; stroke: #f44336; fill: none; animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards; }
                @keyframes stroke { 100% { stroke-dashoffset: 0; } }
            `}</style>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center transform animate-scale-in">
        <div className="mx-auto flex h-24 w-24 items-center justify-center">
          {isSuccess ? (
            <svg
              className="checkmark"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 52 52"
            >
              <circle
                className="checkmark__circle"
                cx="26"
                cy="26"
                r="25"
                fill="none"
              />
              <path
                className="checkmark__check"
                fill="none"
                d="M14.1 27.2l7.1 7.2 16.7-16.8"
              />
            </svg>
          ) : (
            <svg
              className="cross"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 52 52"
            >
              <circle
                className="cross__circle"
                cx="26"
                cy="26"
                r="25"
                fill="none"
              />
              <path
                className="cross__path"
                fill="none"
                d="M16 16 36 36 M36 16 16 36"
              />
            </svg>
          )}
        </div>
        <h3 className="mt-5 text-2xl font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        <p className="mt-2 text-md text-gray-600 dark:text-gray-300">
          {message}
        </p>
      </div>
    </div>
  );
};

const LoadingScreen = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
    <style>{`
            .dot { animation: bounce 1.5s infinite ease-in-out; }
            .dot-1 { animation-delay: -0.3s; }
            .dot-2 { animation-delay: -0.15s; }
            @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1.0); } }
        `}</style>
    <div className="flex items-center text-3xl font-bold text-gray-900 dark:text-white">
      <BarChart2 className="w-10 h-10 text-rose-600 mr-3" />
      <span>ArtaKita v4.0</span>
    </div>
    <div className="flex space-x-2 mt-4">
      <div className="w-3 h-3 bg-rose-500 rounded-full dot dot-1"></div>
      <div className="w-3 h-3 bg-rose-500 rounded-full dot dot-2"></div>
      <div className="w-3 h-3 bg-rose-500 rounded-full dot dot-3"></div>
    </div>
  </div>
);

const App = () => {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);
  const [viewingProfile, setViewingProfile] = useState(null);

  const [data, setData] = useState({
    anggota: [],
    transaksi_kas: [],
    log_absensi: [],
    log_tabungan: [],
    jadwal: [],
    inventaris: [],
    pengumuman: [],
  });

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    const audioUrl =
      type === "success"
        ? "https://cdn.pixabay.com/audio/2022/03/15/audio_2b23531b67.mp3"
        : "https://cdn.pixabay.com/audio/2021/08/04/audio_a7db0f2a44.mp3";
    const audio = new Audio(audioUrl);
    audio.play().catch((e) => console.error("Audio playback failed:", e));
  };

  useEffect(() => {
    const root = window.document.documentElement;
    isDarkMode ? root.classList.add("dark") : root.classList.remove("dark");
  }, [isDarkMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setNotification(null);
      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            ...userDoc.data(),
          });
        } else {
          signOut(auth);
        }
      } else {
        setUser(null);
      }
      setTimeout(() => setIsLoading(false), 1500);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const collections = {
      anggota: "anggota",
      transaksi_kas: "transaksi_kas",
      log_absensi: "log_absensi",
      log_tabungan: "log_tabungan",
      jadwal: "jadwal",
      inventaris: "inventaris",
      pengumuman: "pengumuman",
    };

    const unsubscribes = Object.entries(collections).map(
      ([key, collectionName]) => {
        const q = query(collection(db, collectionName));
        return onSnapshot(
          q,
          (querySnapshot) => {
            const items = querySnapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setData((prevData) => ({ ...prevData, [key]: items }));
          },
          console.error
        );
      }
    );

    return () => unsubscribes.forEach((unsub) => unsub());
  }, [user]);

  const handleViewProfile = (member) => {
    setViewingProfile(member);
    setCurrentPage("profil");
  };

  const handleLogout = async () => {
    await signOut(auth);
    showNotification("Anda telah logout.");
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginPage showToast={showNotification} />;
  }

  const MainApp = () => {
    const pageProps = {
      data,
      showToast: showNotification,
      user,
      onViewProfile: handleViewProfile,
    };
    const renderPage = () => {
      if (currentPage === "profil" && viewingProfile) {
        return (
          <ProfilAnggota
            anggota={viewingProfile}
            data={data}
            onBack={() => setCurrentPage("anggota")}
          />
        );
      }

      switch (currentPage) {
        case "dashboard":
          return <Dashboard {...pageProps} setCurrentPage={setCurrentPage} />;
        case "laporan":
          return <Laporan {...pageProps} />;
        case "anggota":
          return <Anggota {...pageProps} />;
        case "absensi":
          return <Absensi {...pageProps} />;
        case "kas":
          return <Kas {...pageProps} />;
        case "tabungan":
          return <Tabungan {...pageProps} />;
        case "jadwal":
          return <Jadwal {...pageProps} />;
        case "inventaris":
          return <Inventaris {...pageProps} />;
        case "pengumuman":
          return <Pengumuman {...pageProps} />;
        case "pengaturan":
          return <Pengaturan {...pageProps} />; // <-- Tambahkan case baru
        default:
          return <h1>Page Not Found</h1>;
      }
    };

    const NavLink = ({ icon: Icon, label, page }) => (
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          setCurrentPage(page);
          setIsMobileMenuOpen(false);
        }}
        className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
          currentPage === page
            ? "bg-rose-600 text-white"
            : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
        }`}
      >
        <Icon className="w-5 h-5 mr-3" />
        <span>{label}</span>
      </a>
    );

    const Sidebar = () => (
      <aside
        className={`no-print fixed top-0 left-0 z-50 w-64 h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="h-full flex flex-col px-3 py-4">
          <div className="flex items-center pl-2.5 mb-5">
            <BarChart2 className="w-8 h-8 text-rose-600 mr-2" />
            <span className="self-center text-xl font-semibold whitespace-nowrap dark:text-white">
              ArtaKita v4.0
            </span>
          </div>
          <ul className="space-y-2 flex-1">
            <li>
              <NavLink
                icon={LayoutDashboard}
                label="Dashboard"
                page="dashboard"
              />
            </li>
            <li>
              <NavLink icon={Users} label="Anggota" page="anggota" />
            </li>
            <li>
              <NavLink icon={UserCheck} label="Absensi" page="absensi" />
            </li>
            <li>
              <NavLink icon={DollarSign} label="Kas" page="kas" />
            </li>
            <li>
              <NavLink icon={Wallet} label="Tabungan" page="tabungan" />
            </li>
            <li>
              <NavLink icon={Calendar} label="Jadwal" page="jadwal" />
            </li>
            <li>
              <NavLink icon={Archive} label="Inventaris" page="inventaris" />
            </li>
            <li>
              <NavLink icon={Bell} label="Pengumuman" page="pengumuman" />
            </li>
            <li>
              <NavLink icon={FileText} label="Laporan" page="laporan" />
            </li>
            {/* PERUBAHAN: Tautan Pengaturan hanya untuk owner */}
            {user.role === "owner" && (
              <li>
                <NavLink
                  icon={SlidersHorizontal}
                  label="Pengaturan"
                  page="pengaturan"
                />
              </li>
            )}
          </ul>
          <div className="mt-auto">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2.5 text-sm font-medium rounded-lg text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50"
            >
              <LogOut className="w-5 h-5 mr-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    );

    const Header = () => (
      <header className="no-print fixed top-0 right-0 z-40 w-full md:w-[calc(100%-16rem)] bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden mr-3 p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold capitalize">
              {currentPage.replace("_", " ")}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm hidden sm:block">
              {user.email} (
              <span className="font-semibold capitalize">{user.role}</span>)
            </span>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>
    );

    return (
      <div className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}
        <Sidebar />
        <div
          className={`transition-all duration-300 ease-in-out md:ml-64 ${
            isMobileMenuOpen
              ? "md:ml-64 scale-[0.98] brightness-75 translate-x-10 rounded-2xl"
              : ""
          }`}
        >
          <Header />
          <main className="p-4 md:p-6 mt-16">{renderPage()}</main>
        </div>
      </div>
    );
  };

  return (
    <>
      {notification && (
        <NotificationModal
          message={notification.message}
          type={notification.type}
          onDismiss={() => setNotification(null)}
        />
      )}
      {isLoading ? (
        <LoadingScreen />
      ) : user ? (
        <MainApp />
      ) : (
        <LoginPage showToast={showNotification} />
      )}
    </>
  );
};

export default App;
