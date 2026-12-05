import type { ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface AppLayoutProps {
    children: ReactNode;
}

export default function AppLayout({
    children,
}: AppLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900">
            <Header />
            <div className="flex flex-1 flex-col md:flex-row">
                <Sidebar />

                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>

            <footer className="border-t border-slate-200 bg-white px-6 py-3 text-center text-xs text-slate-500">
                ShiftTrack - Personal Scheduling Application
            </footer>
        </div>
    );
}