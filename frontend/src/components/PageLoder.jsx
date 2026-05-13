import { Loader2 } from "lucide-react";
const STATIC_THEME = "forest";
export default function LoadingPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-base-200 text-base-content"
      data-theme={STATIC_THEME}
    >
      <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
      <h1 className="text-2xl font-bold mb-2">Loading...</h1>
      <p className="opacity-70 text-sm">Please wait while we set things up</p>
    </div>
  );
}
