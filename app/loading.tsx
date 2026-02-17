import { Loader2 } from "lucide-react";

export default function Loading() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-slate-900" />
                <p className="text-slate-500 text-sm font-medium animate-pulse">Loading GiGi Market...</p>
            </div>
        </div>
    );
}
