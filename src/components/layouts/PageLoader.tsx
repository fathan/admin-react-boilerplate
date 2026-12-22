import AppLoadingPage from "@/components/shared/organisms/AppLoadingPage";

/** Tampil saat aplikasi pertama kali dibuka, selama kode halamannya diunduh. */
const PageLoader = () => <AppLoadingPage variant="logo" slowAfter={10_000} onRetry={() => window.location.reload()} />;

export default PageLoader;
