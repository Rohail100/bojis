import Nav from "@/components/nav";
import Footer from "@/components/footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-teal-50 via-blue-50 to-indigo-50">
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
