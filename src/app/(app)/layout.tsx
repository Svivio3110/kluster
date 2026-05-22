import { Sidebar } from "@/components/shell/sidebar";
import { AuthGate } from "@/components/shell/auth-gate";
import { Toaster } from "@/components/ui/toast";
import { WelcomeTour } from "@/components/shell/welcome-tour";
import { ResponsiveRedirect } from "@/components/shell/responsive-redirect";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <ResponsiveRedirect />
      <div className="flex h-screen w-screen overflow-hidden bg-ink-50 dark:bg-ink-950">
        <Sidebar />
        <main className="flex h-full min-w-0 flex-1 flex-col">{children}</main>
      </div>
      <Toaster />
      <WelcomeTour />
    </AuthGate>
  );
}
