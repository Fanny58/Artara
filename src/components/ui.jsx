// File: src/components/ui.jsx
// Deskripsi: Kumpulan komponen UI yang dapat digunakan kembali di seluruh aplikasi.

import React from "react";
import { X } from "lucide-react";

export const Card = ({ children, className }) => (
  <div
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm ${className}`}
  >
    {children}
  </div>
);
export const CardHeader = ({ children, className }) => (
  <div
    className={`p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${className}`}
  >
    {children}
  </div>
);
export const CardTitle = ({ children }) => (
  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
    {children}
  </h3>
);
export const CardDescription = ({ children }) => (
  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{children}</p>
);
export const CardContent = ({ children, className }) => (
  <div className={`p-4 sm:p-6 ${className}`}>{children}</div>
);

export const Button = ({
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
    destructive: "bg-red-600 text-white hover:bg-red-700",
    outline:
      "border border-gray-300 dark:border-gray-600 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800",
    ghost: "hover:bg-gray-100 dark:hover:bg-gray-800",
    success: "bg-green-600 text-white hover:bg-green-700",
  };
  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} px-4 py-2 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input = (props) => (
  <input
    {...props}
    className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
  />
);

export const Select = ({ children, ...props }) => (
  <select
    {...props}
    className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none"
  >
    {children}
  </select>
);

export const Modal = ({ isOpen, onClose, title, children }) => {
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
