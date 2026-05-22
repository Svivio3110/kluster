import { AuthGate } from "@/components/shell/auth-gate";
import { MobileShell } from "@/components/mobile/mobile-shell";
import { Toaster } from "@/components/ui/toast";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <MobileShell>{children}</MobileShell>
      <Toaster />
    </AuthGate>
  );
}
