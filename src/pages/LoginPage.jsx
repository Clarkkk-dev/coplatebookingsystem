import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";

// Components
import AdminNavbar from "../components/AdminNavbar";
import Footer from "../components/Footer";

// Assets
import PlateBG from "../assets/BG.jpg";
import LTOLogo from "../assets/LTO-logo.png";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");

    if (!username || !password) {
      setError("Please enter your username and password.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .eq("password", password)
      .single();

    setLoading(false);

    if (error || !data) {
      setError("Invalid username or password.");
      return;
    }

    localStorage.setItem("user", JSON.stringify(data));

    if (data.role === "PROPERTY_ADMIN") {
      navigate("/admin/property");
      return;
    }

    if (data.role === "OFFICE_ADMIN") {
      navigate("/admin/office");
      return;
    }

    setError("Invalid user role.");
  };

  return (
    <div>
      <div
        className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat relative"
        style={{
          backgroundImage: `url(${PlateBG})`,
        }}
      >
        {/* Blue Overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: "rgba(0, 68, 184, 0.78)",
          }}
        />

        {/* Content */}
        <div className="relative z-10 min-h-screen flex flex-col">
          <AdminNavbar />

          {/* MAIN LAYOUT */}
          <div className="flex flex-col lg:flex-row items-center justify-center flex-1 gap-10 px-6">
            {/* LEFT SIDE */}
            <div className="flex flex-col items-center justify-center text-center">
              <img src={LTOLogo} alt="" className="w-60 h-60 object-contain" />

              <h1 className="text-center text-4xl sm:text-5xl md:text-7xl font-bold mt-6 whitespace-nowrap text-white">
                LTO XI - CMBPS
              </h1>

              <p className="text-center text-sm sm:text-sm md:text-2xl max-w-4xl px-10 py-1 text-white">
                LTO XI - CENTRAL MANUFACTURED PLATES BOOKING SYSTEM
              </p>
            </div>

            {/* RIGHT SIDE */}
            <div className="flex items-center justify-center w-full lg:w-auto">
              <div className="w-full max-w-xl bg-white border-3 border-[#0044b8] p-8 shadow-lg">
                <h2 className="text-center text-xl font-semibold text-[#0044b8] mb-2">
                  ADMIN LOGIN PAGE
                </h2>

                <p className="text-center text-gray-600 text-sm mb-6">
                  Sign in to access the Central Manufactured Plates Booking
                  System administration panel.
                </p>

                {/* USERNAME */}
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  USERNAME
                </label>

                <div className="relative">
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  />
                </div>

                {/* PASSWORD */}
                <label className="block text-sm font-semibold text-gray-700 mt-5 mb-2">
                  PASSWORD
                </label>

                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 border border-gray-300 text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                {/* LOGIN BUTTON */}
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full mt-6 bg-[#0044b8] text-white font-semibold py-4 hover:opacity-90 transition disabled:opacity-50"
                >
                  {loading ? "LOGGING IN..." : "LOGIN"}
                </button>

                {/* ERROR */}
                {error && (
                  <p className="text-red-500 text-center mt-4">{error}</p>
                )}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default LoginPage;
