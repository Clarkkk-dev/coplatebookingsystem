import { useState, useRef } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

//Components
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

//Assets
import PlateBG from "../assets/BG.jpg";
import LTOlogo from "../assets/LTO-logo.png";

export default function SearchPage() {
  const [mvFile, setMvFile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const lastRequestTime = useRef(0);
  const MIN_INTERVAL = 2000; // 2 seconds

  // INPUT SANITIZER (NUMBERS ONLY + MAX 15)
  const handleInput = (e) => {
    let value = e.target.value;

    value = value.replace(/[^0-9]/g, ""); // only numbers

    if (value.length > 15) {
      value = value.slice(0, 15);
    }

    setMvFile(value);
  };

  const handleSearch = async () => {
    const now = Date.now();

    // RATE LIMIT CHECK
    if (now - lastRequestTime.current < MIN_INTERVAL) {
      setError("You're searching too fast. Please wait a moment.");
      return;
    }

    lastRequestTime.current = now;

    if (!mvFile) {
      setError("Please enter MV File Number.");
      return;
    }

    setLoading(true);
    setError("");

    const cleanMv = mvFile.trim();

    // 🔥 STEP 1: CHECK IF ALREADY BOOKED
    const { data: existingBooking } = await supabase
      .from("bookings")
      .select("reference_number")
      .eq("mv_file_number", cleanMv)
      .maybeSingle();

    if (existingBooking) {
      setLoading(false);
      setError("This plate is already booked. Redirecting to receipt...");

      setTimeout(() => {
        navigate(`/track/${existingBooking.reference_number}`);
      }, 1000);

      return;
    }

    // 🔥 STEP 2: CHECK PLATE DATA
    const { data, error } = await supabase
      .from("plates")
      .select("plate_number, mv_file_number, status")
      .eq("mv_file_number", cleanMv)
      .maybeSingle();

    setLoading(false);

    if (error) {
      console.log(error);
      setError("Database error occurred.");
      return;
    }

    if (!data) {
      setError("No matching MV File Number found.");
      return;
    }

    // 🔥 STEP 3: PROCEED TO BOOKING
    navigate(`/booking/${data.mv_file_number}`);
  };

  //FRAMER MOTION
  const logoVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6, ease: "easeOut" },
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

  const textVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: "easeOut", delay: 1.8 },
    },
  };



  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url(${PlateBG})`,
      }}
    >
      {/* Blue Overlay */}
      <div
        className="absolute inset-0 "
        style={{
          backgroundColor: "rgba(0, 68, 184, 0.78)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-white pt-20">
          <motion.p
            variants={textVariants}
            initial="hidden"
            animate="show"
            className="text-center text-sm sm:text-sm md:text-2xl max-w-4xl px-10 py-1"
          >
            LTO XI - CENTRAL MANUFACTURED PLATES BOOKING SYSTEM
          </motion.p>

          {/* LOGO */}
          <motion.img
            src={LTOlogo}
            alt="LTO Logo"
            className="w-70 h-70 object-contain mt-6"
            variants={logoVariants}
            initial="hidden"
            animate="show"
          />

          <motion.h1
            variants={titleVariants}
            initial="hidden"
            animate="show"
            className="text-center text-4xl sm:text-5xl md:text-7xl font-bold mt-6 whitespace-nowrap"
          >
            LTO XI - CMPBS
          </motion.h1>

          {/* SUBTITLE */}
          <motion.p
            variants={textVariants}
            initial="hidden"
            animate="show"
            className="text-center text-sm sm:text-sm md:text-2xl max-w-4xl px-6 py-1"
          >
            This system serves as the official booking and tracking platform for
            all Central Manufactured Plates under LTO Region XI.
          </motion.p>

          {/* MV FILE NUMBER INPUT FIELD */}
          <div className="mt-12 w-full max-w-xl bg-white border-3 border-[#0044b8] p-8 shadow-lg mb-9 md:mb-5">
            <h2 className="text-center text-xl text-[#0044b8] mb-2">
              ENTER YOUR MV FILE NUMBER
            </h2>

            <p className="text-center text-gray-600 text-sm mb-6">
              Enter your complete MV File Number indicated in your Certificate
              of Regisration (CR).
            </p>

            <label
              htmlFor="mvFile"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              MV FILE NO.
            </label>

            <input
              placeholder="111200000274243"
              value={mvFile}
              onChange={handleInput}
              maxLength={15}
              inputMode="numeric"
              className="w-full px-4 py-4 border border-gray-300 text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
            />

            <button
              onClick={handleSearch}
              disabled={loading}
              className="w-full mt-4 bg-[#0044b8] text-white font-semibold py-4 hover:opacity-90 transition"
            >
              {loading ? "SEARCHING..." : "SEARCH RECORD"}
            </button>

            {error && <p className="text-red-500 text-center mt-4">{error}</p>}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
