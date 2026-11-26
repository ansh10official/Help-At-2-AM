import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingAssistButton } from "@/components/FloatingAssistButton";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Help at 2 A.M. — LPU Campus Emergency Help & Incident Reporting",
  description:
    "Find LPU campus emergency contacts, medical support, safety guidance, and incident reporting in seconds.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  let unreadNotifications = 0;

  try {
    if (user) {
      unreadNotifications = await prisma.notification.count({
        where: { userId: user.id, isRead: false },
      });
    }
  } catch {
    // Fallback safely during static analysis
  }

  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col antialiased">
        <ThemeProvider>
          <ToastProvider>
            <Navbar
              user={
                user
                  ? {
                      id: user.id,
                      fullName: user.fullName,
                      email: user.email,
                      role: user.role,
                      verificationStatus: user.verificationStatus,
                    }
                  : null
              }
              unreadNotifications={unreadNotifications}
            />
            <div className="flex-1">{children}</div>
            <Footer />
            <FloatingAssistButton />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
