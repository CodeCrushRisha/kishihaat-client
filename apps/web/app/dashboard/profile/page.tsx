import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile-form";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Profile — KrishiHaat" };

export default async function ProfilePage() {
  const user = await requireUser("/dashboard/profile");

  return (
    <>
      <PageHeader
        title="Profile"
        description="Keep your contact details up to date — changes show in the navbar and top bar right after saving."
      />
      <ProfileForm user={user} />
    </>
  );
}
