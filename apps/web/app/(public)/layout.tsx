import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getSessionUser } from "@/lib/session";

/** Layout for every public page: Navbar + page + Footer. */
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        user={
          user
            ? {
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role,
              }
            : null
        }
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
