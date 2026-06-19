export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      
      {/* BLACK OVERLAY */}
      <div className="absolute inset-0 bg-black/70" />

      {/* CONTENT */}
      <div className="relative text-center text-white flex flex-col items-center">

        {/* Spinner */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full bg-white/10 animate-ping"></div>
          <div className="relative w-16 h-16 rounded-full border-4 border-white border-t-transparent animate-spin" />
        </div>

        {/* Text */}
        <p className="text-xs opacity-70 mt-5">
          Please wait while we process your booking.
        </p>

      </div>
    </div>
  );
}