// File: src/pages/LoginPage.jsx
// Deskripsi: Halaman untuk login pengguna.

import React, { useState } from "react";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { BarChart2 } from "lucide-react";

// PERBAIKAN: Input field lebih terang untuk visibilitas
const Input = (props) => (
  <input
    {...props}
    className="flex h-12 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-4 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-rose-500 placeholder:text-gray-400"
  />
);
const Button = ({ children, onClick, className = "", ...props }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-rose-600 text-white hover:bg-rose-700 h-12 px-6 w-full shadow-lg shadow-rose-500/30 ${className}`}
    {...props}
  >
    {children}
  </button>
);

const LoginIllustration = () => (
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 400 400"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop
          offset="0%"
          style={{ stopColor: "rgb(244, 63, 94)", stopOpacity: 0.1 }}
        />
        <stop
          offset="100%"
          style={{ stopColor: "rgb(159, 18, 57)", stopOpacity: 0.1 }}
        />
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#grad1)" />
    <g transform="translate(50 50) scale(0.75)">
      <rect x="20" y="280" width="360" height="15" rx="5" fill="#9ca3af" />
      <rect x="60" y="295" width="15" height="80" fill="#9ca3af" />
      <rect x="325" y="295" width="15" height="80" fill="#9ca3af" />
      <rect x="100" y="200" width="200" height="80" rx="10" fill="#4b5563" />
      <rect x="110" y="210" width="180" height="60" fill="#1f2937" />
      <rect x="90" y="280" width="220" height="5" rx="2" fill="#374151" />
      <rect x="230" y="230" width="15" height="30" fill="#f43f5e" />
      <rect x="250" y="220" width="15" height="40" fill="#e11d48" />
      <rect x="270" y="240" width="15" height="20" fill="#be123c" />
      <circle cx="80" cy="150" r="20" fill="#e11d48" opacity="0.8" />
      <rect
        x="280"
        y="120"
        width="60"
        height="40"
        rx="8"
        fill="#4b5563"
        opacity="0.9"
      />
      <rect x="290" y="130" width="15" height="15" fill="#f43f5e" />
      <rect x="315" y="135" width="15" height="5" fill="#9ca3af" />
    </g>
  </svg>
);

const LoginPage = ({ showToast }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = getAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Notifikasi sukses akan ditangani oleh App.jsx setelah user state berubah
    } catch (error) {
      console.error("Login failed:", error.code);
      // PERBAIKAN: Pesan error lebih spesifik
      let errorMessage = "Gagal untuk login.";
      if (error.code === "auth/user-not-found") {
        errorMessage = "Email yang Anda masukkan tidak terdaftar.";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Password yang Anda masukkan salah.";
      } else if (error.code === "auth/invalid-credential") {
        errorMessage = "Email atau password salah.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Format email tidak valid.";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Terlalu banyak percobaan. Coba lagi nanti.";
      }
      showToast(errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="lg:grid lg:grid-cols-2 lg:gap-4">
        <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
          <div className="w-full max-w-md space-y-8">
            <div>
              <div className="flex items-center text-2xl font-bold text-gray-900 dark:text-white">
                <BarChart2 className="w-8 h-8 text-rose-600 mr-2" />
                <span>ArtaKita v4.0</span>
              </div>
              <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Selamat Datang Kembali
              </h2>
            </div>
            <div className="relative mt-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-600" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white dark:bg-gray-900 px-2 text-gray-500 dark:text-gray-400">
                  Login dengan Email
                </span>
              </div>
            </div>
            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label className="text-sm font-medium">Alamat Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@anda.com"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <div className="pt-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Memproses..." : "Login"}
                </Button>
              </div>
            </form>
          </div>
        </div>
        <div className="hidden lg:flex items-center justify-center bg-gray-50 dark:bg-gray-800/50 min-h-screen">
          <div className="w-full h-full">
            <LoginIllustration />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
