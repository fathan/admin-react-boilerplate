import authCover from "@/assets/images/auth-cover.svg";
import { AuthSplitLayout } from "@/pages/auth/Shared/AuthSplitLayout";
import { LoginForm } from "@/pages/auth/Shared/LoginForm";

export default function LoginSplitImage() {
  return (
    <AuthSplitLayout
      asideSide="right"
      asideClassName="bg-digital-blue-900"
      aside={
        <>
          {/* Ganti `auth-cover.svg` dengan foto sendiri. Yang tegak paling cocok. */}
          <img src={authCover} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-digital-blue-950 to-transparent p-10 pt-32 xl:p-14 xl:pt-40">
            <p className="max-w-md text-3xl font-semibold leading-tight tracking-tight text-white">
              Tenang saat menulis, siap saat terbit.
            </p>
          </div>
        </>
      }
    >
      <LoginForm />
    </AuthSplitLayout>
  );
}
