"use client";

import Navbar from "@/components/Navbar";
import AIVideo from "@/components/AIVideo";
import { usePathname } from "next/navigation";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isChatPage = pathname.startsWith("/user_chat");
  const isAuthPage =
    pathname.startsWith("/user_login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");
  const hideAIVideo = isChatPage || isAuthPage;

  return (
    <>
      {!isAuthPage && <Navbar />}
      <div className={isChatPage ? undefined : "user-content-offset"}>
        {children}
      </div>

      {!hideAIVideo && <AIVideo />}
    </>
  );
}