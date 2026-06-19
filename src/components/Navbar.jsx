import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import LTOlogo from "../assets/LTO-logo.png";
import DOTrlogo from "../assets/DOTr-logo.png";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          scrolled ? "bg-white/10 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="flex items-center justify-between px-6 md:px-10 py-4">
          {/* LEFT SIDE */}
          <div className="flex items-center gap-3">
            <img src={DOTrlogo} className="w-10 h-10 object-contain" />
            <img src={LTOlogo} className="w-10 h-10 object-contain" />

            <h1 className="text-white text-xs md:text-base font-medium">
              LAND TRANSPORTATION OFFICE XI
            </h1>
          </div>

          {/* DESKTOP LINKS */}
          <div className="hidden md:flex items-center gap-30 text-sm text-white">
            <Link to="/">HOME</Link>
            <Link to="/track">TRACK</Link>
            <Link to="/privacy">TERMS OF USE</Link>
          </div>

          {/* BURGER */}
          <button
            className="md:hidden text-white text-3xl"
            onClick={() => setOpen(true)}
          >
            ☰
          </button>
        </div>
      </nav>

      {/* OVERLAY */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${
          open ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setOpen(false)}
      />

      {/* RIGHT SLIDE MENU */}
      <div
        className={`fixed top-0 right-0 h-full w-[70%] max-w-sm bg-[#0b2f6b] z-50
        transform transition-transform duration-300 ease-in-out
        ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex justify-between items-center p-5 border-b border-white/20">
          <h2 className="text-white font-semibold">MENU</h2>

          <button
            onClick={() => setOpen(false)}
            className="text-white text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-6 p-6 text-white text-lg">
          <Link onClick={() => setOpen(false)} to="/">
            HOME
          </Link>

          <Link onClick={() => setOpen(false)} to="/track">
            TRACK PLATE
          </Link>

          <Link onClick={() => setOpen(false)} to="/privacy">
            TERMS OF USE
          </Link>
        </div>
      </div>
    </>
  );
}