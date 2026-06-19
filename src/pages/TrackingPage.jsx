import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";
import toast from "react-hot-toast";

// Components
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StatusTracker from "../components/StatusTracker";

// Assets
import PlateBG from "../assets/BG.jpg";

const TrackingPage = () => {
  const { referenceNumber } = useParams();

  const navigate = useNavigate();

  //Toast
  const location = useLocation();
  const hasShownToast = useRef(false);

  const [mvFile, setMvFile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);


  const lastRequestTime = useRef(0);
  const MIN_INTERVAL = 2000;

  // =========================
  // AUTO LOAD IF FROM BOOKING
  // =========================

  useEffect(() => {
    const fetchByReference = async () => {
      if (!referenceNumber) return;

      setLoading(true);

      const { data, error } = await supabase
        .from("bookings")
        .select(
          `
  *,
  offices!bookings_office_fk (
    id,
    name
  )
`,
        )
        .eq("reference_number", referenceNumber)
        .limit(1)
        .single();
      setLoading(false);

      if (error || !data) {
        setError("Booking not found.");
        return;
      }

      setBooking(data);
    };

    fetchByReference();
  }, [referenceNumber]);

  // Success Toast
  useEffect(() => {
    if (location.state?.bookingSuccess && !hasShownToast.current) {
      hasShownToast.current = true;

      toast.success(
        "Your booking request has been received and is now awaiting approval.",
      );
    }
  }, [location.state]);

  // =========================
  // INPUT HANDLER
  // =========================
  const handleInput = (e) => {
    let value = e.target.value;
    value = value.replace(/[^0-9]/g, "");

    if (value.length > 15) value = value.slice(0, 15);

    setMvFile(value);
  };

  // =========================
  // SEARCH BY MV FILE
  // =========================
  const handleSearch = async () => {
    const now = Date.now();

    if (now - lastRequestTime.current < MIN_INTERVAL) {
      setError("You're searching too fast. Please wait.");
      return;
    }

    lastRequestTime.current = now;

    if (!mvFile) {
      setError("Please enter MV File Number.");
      return;
    }

    setLoading(true);
    setError("");
    setBooking(null);

    const { data, error } = await supabase
      .from("bookings")
      .select(
        `
  *,
  offices!bookings_office_fk (
    id,
    name
  )
`,
      )
      .eq("mv_file_number", mvFile)
      .maybeSingle();

    setLoading(false);

    if (error || !data) {
      setError("No booking found.");
      return;
    }

    setBooking(data);
  };

  // =========================
  // ANIMATIONS
  // =========================
  const textVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: "easeOut", delay: 0.5 },
    },
  };

  const titleVariants = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: "easeOut", delay: 1 },
    },
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: `url(${PlateBG})` }}
    >
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(0, 68, 184, 0.78)" }}
      />

      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-white pt-20">
          <motion.h1
            variants={titleVariants}
            initial="hidden"
            animate="show"
            className="text-center text-4xl sm:text-5xl md:text-7xl font-bold mt-6"
          >
            TRACK PLATE STATUS
          </motion.h1>

          <motion.p
            variants={textVariants}
            initial="hidden"
            animate="show"
            className="text-center text-sm sm:text-sm md:text-2xl max-w-4xl px-10 py-1"
          >
            Stay updated with the real-time progress of your plate from booking
            to release.
          </motion.p>

          {/* ========================= */}
          {/* SEARCH BOX (ONLY IF NO DATA) */}
          {/* ========================= */}
          {!referenceNumber && !booking && (
            <div className="mt-12 w-full max-w-xl bg-white border-3 border-[#0044b8] p-8 shadow-lg mb-9 md:mb-5">
              <h2 className="text-center text-xl text-[#0044b8] mb-2">
                ENTER YOUR MV FILE NUMBER
              </h2>

              <p className="text-center text-gray-600 text-sm mb-6">
                Enter your complete MV File Number indicated in your Certificate
                of Registration (CR).
              </p>

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                MV FILE NO.
              </label>

              <input
                value={mvFile}
                onChange={handleInput}
                maxLength={15}
                inputMode="numeric"
                placeholder="111200000274243"
                className="w-full px-4 py-4 border border-gray-300 text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
              />

              <button
                onClick={handleSearch}
                disabled={loading}
                className="w-full mt-4 bg-[#0044b8] text-white font-semibold py-4 hover:opacity-90 transition"
              >
                {loading ? "SEARCHING..." : "TRACK STATUS"}
              </button>

              {error && (
                <p className="text-red-500 text-center mt-4">{error}</p>
              )}
            </div>
          )}

          {/* ========================= */}
          {/* STATUS DISPLAY */}
          {/* ========================= */}
          {booking && (
            <div className="w-full max-w-xl mt-10">
              <StatusTracker booking={booking} />
            </div>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default TrackingPage;
