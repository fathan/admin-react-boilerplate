import { Spinner } from "@chakra-ui/react";

/** Tampil saat aplikasi pertama kali dibuka, selama kode halamannya diunduh. */
const PageLoader = () => (
  <div role="status" className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-[#12110e]">
    <Spinner color="blue.500" size="lg" />
    <span className="sr-only">Memuat halaman</span>
  </div>
);

export default PageLoader;
