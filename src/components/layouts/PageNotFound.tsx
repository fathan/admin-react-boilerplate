import { Link } from "react-router-dom";

export default function PageNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-dark-page px-6">
      <div className="text-center">
        <h1 className="text-9xl font-extrabold text-gray-800 dark:text-gray-100 tracking-widest">
          404
        </h1>

        <div className="bg-primary-600 text-white px-4 py-2 text-sm rounded rotate-12 absolute mt-4">
          Page Not Found
        </div>

        <p className="text-gray-600 dark:text-gray-400 mt-8 mb-8">
          Oops! Halaman yang kamu cari tidak ditemukan.
        </p>

        <Link
          to="/"
          className="inline-block px-6 py-3 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition duration-300"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}