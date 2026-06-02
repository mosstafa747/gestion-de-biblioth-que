export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-50 dark:bg-slate-950 z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 spinner" />
        <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">Loading...</p>
      </div>
    </div>
  );
}
