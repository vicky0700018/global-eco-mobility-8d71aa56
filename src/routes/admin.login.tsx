import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND, seo } from "@/lib/seo";

export const Route = createFileRoute("/admin/login")({
  head: () => seo(`Admin Login | ${BRAND}`, "Admin area of the Global Eco Mobility demo website."),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-night px-4">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-lift">
        <h1 className="text-2xl font-bold text-navy">Admin panel coming soon</h1>
        <p className="mt-3 text-sm text-muted-foreground">The admin login and dashboard have not been built yet.</p>
        <Link to="/" className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
          Back to website
        </Link>
      </div>
    </div>
  );
}
