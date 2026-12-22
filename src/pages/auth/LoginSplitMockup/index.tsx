import { AuthSplitLayout } from "@/pages/auth/Shared/AuthSplitLayout";
import { LoginForm } from "@/pages/auth/Shared/LoginForm";
import DashboardMockup from "./components/DashboardMockup";

export default function LoginSplitMockup() {
  return (
    <AuthSplitLayout
      asideSide="right"
      asideClassName="bg-digital-blue-100 dark:bg-digital-blue-900"
      aside={
        <div className="flex h-full flex-col pl-10 pt-16 xl:pl-16 xl:pt-20">
          <h2 className="max-w-md pr-10 text-3xl font-semibold leading-tight tracking-tight text-digital-blue-900 dark:text-white">
            Semua yang perlu dikerjakan hari ini, di satu layar.
          </h2>
          {/* Sengaja terpotong di kanan dan bawah, seperti jendela yang lebih besar dari panelnya */}
          <div className="relative mt-12 min-h-0 flex-1">
            <DashboardMockup />
          </div>
        </div>
      }
    >
      <LoginForm />
    </AuthSplitLayout>
  );
}
