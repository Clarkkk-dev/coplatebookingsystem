import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { motion } from "framer-motion";

//Components
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingScreen from "../components/LoadingScreen";
import TrackingPage from "./TrackingPage";

//Assets
import PlateBG from "../assets/BG.jpg";


export default function BookingPage() {
  const navigate = useNavigate();
  const { mvFileNumber } = useParams();

  const [plate, setPlate] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [valid, setValid] = useState("");
  const [office, setOffice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  //offices query
  const [offices, setOffices] = useState([]);

  const delay = (ms) => new Promise((res) => setTimeout(res, ms));

  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    const fetchPlate = async () => {
      setPageLoading(true);

      const { data, error } = await supabase
        .from("plates")
        .select("*")
        .eq("mv_file_number", mvFileNumber)
        .single();

      if (error) {
        console.log(error);
        setError("Plate record not found.");
        setPageLoading(false);
        return;
      }

      setPlate(data);
      setPageLoading(false);
    };

    fetchPlate();
  }, [mvFileNumber]);

// fetch all offices
useEffect(() => {
  const fetchOffices = async () => {
    const { data, error } = await supabase
      .from("offices")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.log("Office fetch error:", error);
      return;
    }

    setOffices(data || []);
  };

  fetchOffices();
}, []);

  //generate reference no.
  const generateRef = () => {
    const rand = Math.floor(100000000 + Math.random() * 900000000);
    return rand.toString();
  };

  const handleSubmit = async () => {
    if (!plate) return;

    setLoading(true);
    setError("");
    setSuccess("");

    // ⏳ small UX delay so loading screen appears smoothly
    await delay(900);

    if (!firstName || !lastName || !contactNumber || !office || !agreed) {
      setLoading(false);
      setError("Please complete all fields and accept the terms of use.");
      return;
    }

    if (!contactNumber.startsWith("+")) {
      setLoading(false);
      setError("Invalid contact number format.");
      return;
    }

    const mvFile = plate?.mv_file_number;

    if (!mvFile) {
      setLoading(false);
      setError("Plate data not loaded yet.");
      return;
    }

    const { data: existingBooking, error: fetchError } = await supabase
      .from("bookings")
      .select("reference_number")
      .eq("mv_file_number", mvFile)
      .maybeSingle();

    if (fetchError) {
      console.log(fetchError);
      setLoading(false);
      setError("Error checking existing booking.");
      return;
    }

    // ⏳ delay before redirect if already booked (feels smoother)
    if (existingBooking) {
      await delay(800);
      setLoading(false);
      navigate(`/receipt/${existingBooking.reference_number}`);
      return;
    }

    const referenceNumber = generateRef();

    const { error: bookingError } = await supabase.from("bookings").insert([
      {
        reference_number: referenceNumber,
        first_name: firstName,
        last_name: lastName,
        contact_number: contactNumber,
        mv_file_number: mvFile,
        plate_number: plate?.plate_number,
        office_id: office,
        status: "PENDING",
      },
    ]);

    if (bookingError) {
      console.log(bookingError);
      setLoading(false);
      setError("Failed to create booking.");
      return;
    }

    // success feel delay
    setSuccess("Booking successful! Redirecting...");

    await delay(1200);

    setLoading(false);
    navigate(`/track/${referenceNumber}`, {
      state: {
        bookingSuccess: true,
      },
    });
  };

  const formVariant = {
    hidden: { opacity: 0, y: 30, scale: 0.98 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url(${PlateBG})`,
      }}
    >
      {loading && <LoadingScreen />}

      {/* Blue Overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "rgba(0, 68, 184, 0.78)",
        }}
      />

      {/* Main Content Layer */}
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-1 flex items-center justify-center px-6 pt-20">
          <motion.div
            className="bg-white w-full max-w-xl shadow-lg p-6 mb-5"
            variants={formVariant}
            initial="hidden"
            animate="show"
          >
            {/* FORM */}
            <h2 className="text-[20px] text-[#0044b8] mb-6 text-center">
              PLATE BOOKING INFORMATION FORM
            </h2>

            <div className="border-2 border-green-400 bg-green-50 p-5 mb-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <p className="font-semibold text-green-700 uppercase text-sm text-center">
                  Available for Booking
                </p>
              </div>

              <p className="text-sm text-green-900 font-medium mb-4 leading-relaxed text-center">
                Your plate is now available for booking. Please complete the
                required details below to proceed.
              </p>

              <div className="space-y-2 text-sm text-green-800">
                <p>
                  <span className="font-semibold">MV FILE NO.:</span>{" "}
                  {plate?.mv_file_number}
                </p>

                <p>
                  <span className="font-semibold">PLATE NO.:</span>{" "}
                  {plate?.plate_number}
                </p>
              </div>
            </div>

            {/* 1st Row */}
            <div className="flex flex-col md:flex-row gap-4 mb-5">
              {/* First Name */}
              <div className="flex-1">
                <label className="block mb-2 text-[15px]">
                  FIRST NAME <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={firstName}
                  onChange={(e) =>
                    setFirstName(
                      e.target.value
                        .replace(/[^a-zA-Z\s]/g, "") // remove numbers/symbols
                        .toUpperCase(),
                    )
                  }
                  className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  placeholder="JUAN"
                />
              </div>

              {/* Last Name */}
              <div className="flex-1">
                <label className="block mb-2 text-[15px]">
                  LAST NAME <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={lastName}
                  onChange={(e) =>
                    setLastName(
                      e.target.value.replace(/[^a-zA-Z\s]/g, "").toUpperCase(),
                    )
                  }
                  className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  placeholder="DELA CRUZ"
                />
              </div>
            </div>

            {/* Contact Number */}
            <div className="mb-5">
              <label className="block mb-2 text-[15px]">
                CONTACT NUMBER <span className="text-red-500">*</span>
              </label>
              <p className="text-[10px] mb-2 text-[#282932]">
                Please provide an active contact number. This contact number
                shall be used as the primary channel for official notifications
                on the arrival of the plate at the designated office.
              </p>

              <PhoneInput
                defaultCountry="PH"
                international
                countryCallingCodeEditable={false}
                value={contactNumber}
                onChange={(value) => {
                  if (!value) {
                    setContactNumber("");
                    return;
                  }

                  //remove invalid characters
                  let cleaned = value.replace(/[^0-9+]/g, "");

                  //enforce max 15 digits (E.164 standard)
                  const digitsOnly = cleaned.replace(/\D/g, "");

                  if (digitsOnly.length > 15) {
                    return; // block update completely
                  }

                  // STEP 3: store cleaned value
                  setContactNumber(cleaned);
                }}
                className="w-full border border-gray-300 px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
              />
            </div>

            {/* Office */}
            <div>
              <label className="block mb-2 text-[15px]">
                PREFFERED RELEASE OFFICE <span className="text-red-500">*</span>
              </label>

              <p className="text-[10px]  mb-2 text-[#282932]">
                Please select the designated office where you intend to claim
                your plate.
              </p>

              <select
  value={office}
  onChange={(e) => setOffice(e.target.value)}
  className="w-full border border-gray-300 px-4 py-3 mb-6 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
>
  <option value="">SELECT OFFICE</option>

  {offices.map((o) => (
    <option key={o.id} value={o.id}>
      {o.name}
    </option>
  ))}
</select>
            </div>

            <div className="flex items-start gap-2 mb-4">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#0044b8]"
              />

              <label className="text-[10px] text-gray-700 leading-snug">
                I hereby agree and consent to the collection, use, and
                processing of my personal information for the purpose of plate
                booking and transaction updates in accordance with the Data
                Privacy Act of 2012.
              </label>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-[#0044b8] text-white py-3 font-semibold hover:opacity-90 transition"
            >
              {loading ? "SUBMITTING..." : "BOOK PLATE"}
            </button>

            {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

            {success && (
              <p className="text-green-600 mt-4 text-center">{success}</p>
            )}
            {/* end of div */}
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
