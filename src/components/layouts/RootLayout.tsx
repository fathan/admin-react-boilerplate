import { Outlet, useNavigation } from "react-router-dom";

/** Garis di tepi atas selama kode halaman berikutnya diunduh. */
const NavigationProgress = () => {
  const isLoading = useNavigation().state === "loading";

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-[2000] h-0.5 overflow-hidden">
      {isLoading && (
        <>
          <span className="sr-only">Memuat halaman</span>
          <div className="navigation-progress h-full w-1/3 bg-digital-blue-500" />
        </>
      )}
    </div>
  );
};

/** Pembungkus semua route. */
export default function RootLayout() {
  return (
    <>
      <NavigationProgress />
      <Outlet />
    </>
  );
}
