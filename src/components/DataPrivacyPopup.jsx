import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RiErrorWarningLine } from "react-icons/ri";

export default function DataPrivacyPopup() {
  const [visible, setVisible] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    setVisible(true);
    document.body.style.overflow = "hidden";
  }, []);

  const handleAccept = () => {
    if (!agreed) return;

    setVisible(false);
    document.body.style.overflow = "auto";
  };

  if (!visible) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center">
        
        {/* OVERLAY */}
        <motion.div
          className="absolute inset-0 bg-black/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* MODAL */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ duration: 0.3 }}
          className="
            relative z-10
            w-full sm:max-w-md md:max-w-lg
            bg-white text-black
            p-5 sm:p-6
            shadow-xl
            fixed bottom-0 md:static
            border-2 border-[#0044b8]
          "
        >
          {/* ICON */}
          <div className="flex justify-center mb-3">
            <RiErrorWarningLine className="w-12 h-12 text-gray-700" />
          </div>

          {/* TITLE */}
          <h2 className="text-lg sm:text-xl font-bold text-[#0044b8] text-center mb-3">
            DATA PRIVACY NOTICE
          </h2>

          {/* CONTENT */}
          <p className="text-xs sm:text-sm text-gray-700 text-center leading-relaxed">
            By using this website, you agree to the collection and processing of your personal information under the{" "}
            <span className="font-semibold">Data Privacy Act of 2012</span>.
          </p>

          <p className="text-xs sm:text-sm text-gray-700 text-center mt-3 leading-relaxed">
            Your data will only be used for plate booking, tracking, and official LTO Region XI transactions.
          </p>

          {/* INFO BOX */}
          <div className="mt-4 bg-blue-50 border border-blue-200 p-3 text-[11px] sm:text-xs text-gray-700">
            This system is strictly for government processing and does not share data with unauthorized third parties.
          </div>

          {/* CHECKBOX */}
          <div className="flex items-start gap-2 mt-4">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1"
            />
            <label className="text-[11px] sm:text-xs text-gray-600">
              I agree to the Terms of Use and Data Privacy Policy.
            </label>
          </div>

          {/* BUTTON */}
          <button
            onClick={handleAccept}
            disabled={!agreed}
            className={`
              w-full mt-5 py-3 font-semibold transition
              text-sm sm:text-base
              ${
                agreed
                  ? "bg-[#0044b8] text-white hover:opacity-90"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }
            `}
          >
            I Agree & Continue
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}