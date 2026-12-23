import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { useAuthStore } from "@/stores/authStore";

import AvatarField from "./components/AvatarField";
import PasswordForm from "./components/PasswordForm";
import ProfileForm from "./components/ProfileForm";
import ProfileSection from "./components/ProfileSection";

const CmsProfile = () => {
  usePageTitle("My Profile");

  const user = useAuthStore((state) => state.user);
  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <ProfileSection title="Personal information" description="Your name and photo are shown to other users.">
        <AvatarField user={user} />
        <ProfileForm user={user} />
      </ProfileSection>
      <ProfileSection title="Password" description="Use a password you do not use anywhere else.">
        <PasswordForm email={user.email} />
      </ProfileSection>
    </div>
  );
};

export default CmsProfile;
