import { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ role }) => {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  return (
    <div
      className={`h-screen bg-[#0044b8] text-white p-4 transition-all duration-300 flex flex-col ${
        open ? "w-64" : "w-16"
      }`}
    >
      {/* TOP BAR */}
      <div className="flex items-center justify-between mb-6">
        {open && <h2 className="text-xl font-bold">ADMIN</h2>}

        <button onClick={() => setOpen(!open)} className="text-white text-lg">
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* DASHBOARD */}
      <div className="space-y-3">
        <button
          onClick={() => navigate("/admin/property")}
          className="w-full text-left font-semibold hover:opacity-80"
        >
          {open ? "Dashboard" : "🏠"}
        </button>
      </div>

      {/* PROPERTY ADMIN MENU */}
      {role === "PROPERTY_ADMIN" && (
        <div className="mt-6 space-y-3">
          {open && <p className="font-semibold">Property Section</p>}

          <button
            onClick={() => navigate("/admin/property/bookings")}
            className="w-full text-left hover:opacity-80"
          >
            {open ? "Bookings" : "B"}
          </button>

          <button
            onClick={() => navigate("/admin/property/offices")}
            className="w-full text-left hover:opacity-80"
          >
            {open ? "Offices" : "O"}
          </button>

          <button
            onClick={() => navigate("/admin/property/reports")}
            className="w-full text-left hover:opacity-80"
          >
            {open ? "Reports" : "R"}
          </button>
        </div>
      )}

      {/* OFFICE ADMIN MENU */}
      {role === "OFFICE_ADMIN" && (
        <div className="mt-6 space-y-3">
          {open && <p className="font-semibold">Office Section</p>}

          <button
            onClick={() => navigate("/admin/office/bookings")}
            className="w-full text-left hover:opacity-80"
          >
            {open ? "Assigned Bookings" : "A"}
          </button>

          <button
            onClick={() => navigate("/admin/office/claiming")}
            className="w-full text-left hover:opacity-80"
          >
            {open ? "For Claiming" : "C"}
          </button>
        </div>
      )}

      {/* PUSH LOGOUT TO BOTTOM */}
      <div className="mt-auto pt-6 border-t border-white/20">
        <button
          onClick={handleLogout}
          className="w-full text-left font-semibold hover:opacity-80"
        >
          {open ? "Logout" : "⎋"}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;