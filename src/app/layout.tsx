import type { Metadata } from "next";
import type { ReactNode } from "react";
import AppLayout from "@/components/layout/AppLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShiftTrack",
  description: "A personal scheduling application for managing work shfits, scheduled hours, and personal events.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppLayout>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}