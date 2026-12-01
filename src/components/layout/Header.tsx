import Link from "next/link";

export default function Header() {
    return (
        <header className="flex items-center justify-between bg-slate-900 px-6 py-4 text-white">
            <Link href="/dashboard" className="fflex items-center gap-3">
                <div className="flex h-10 w-10 items-center jusitfy-center rounded-lg bg-blue-600 font-bold">
                    ST
                </div>
                <span className="text-xl font-bold">
                    ShiftTrack
                </span>
            </Link>

            <span className="hidden text-sm text-slate-400 sm:block">
                Personal Scheduling
            </span>
        </header>
    );
}