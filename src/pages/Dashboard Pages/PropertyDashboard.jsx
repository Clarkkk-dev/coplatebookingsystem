import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { supabase } from "../../lib/supabase";

import {
  IoMdCar,
  IoMdCheckmarkCircle,
  IoMdTime,
  IoMdCube,
  IoMdAlert,
} from "react-icons/io";

import { HiTrendingUp, HiTrendingDown } from "react-icons/hi";

const Card = ({
  icon,
  value,
  title,
  description,
  percent,
  trend,
  color,
}) => {
  return (
    <div className="relative bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between hover:shadow-md transition">

      {/* LEFT SIDE */}
      <div className="flex flex-col">

        {/* ICON */}
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
          style={{ backgroundColor: `${color}20` }}
        >
          {icon}
        </div>

        {/* VALUE */}
        <h2 className="text-3xl font-bold" style={{ color }}>
          {value ?? 0}
        </h2>

        {/* TITLE */}
        <p className="text-sm font-semibold text-gray-700 mt-1">
          {title}
        </p>

        {/* DESCRIPTION */}
        <p className="text-xs text-gray-400 mt-1 leading-snug max-w-[220px]">
          {description}
        </p>
      </div>

      {/* RIGHT SIDE (GRAPH ICON + PERCENTAGE) */}
      <div className="flex flex-col items-end">

        <div
          className={`flex items-center gap-1 text-sm font-semibold ${
            trend === "up" ? "text-green-600" : "text-red-500"
          }`}
        >
          {trend === "up" ? (
            <HiTrendingUp size={18} />
          ) : (
            <HiTrendingDown size={18} />
          )}

          {percent}%
        </div>

        <p className="text-[11px] text-gray-400 mt-1">
          vs last update
        </p>
      </div>
    </div>
  );
};

const PropertyDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const [stats, setStats] = useState({
    totalPlates: 0,
    availablePlates: 0,
    totalBookings: 0,
    pending: 0,
    delivery: 0,
    claiming: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);

      const { count: totalPlates } = await supabase
        .from("plates")
        .select("*", { count: "exact", head: true });

      const { count: availablePlates } = await supabase
        .from("plates")
        .select("*", { count: "exact", head: true })
        .eq("status", "AVAILABLE");

      const { count: totalBookings } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true });

      const { count: pending } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "PENDING");

      const { count: delivery } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "FOR DELIVERY");

      const { count: claiming } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "READY FOR CLAIMING");

      setStats({
        totalPlates: totalPlates || 0,
        availablePlates: availablePlates || 0,
        totalBookings: totalBookings || 0,
        pending: pending || 0,
        delivery: delivery || 0,
        claiming: claiming || 0,
      });

      setLoading(false);
    };

    fetchStats();
  }, []);

  const totalUsed = stats.totalPlates - stats.availablePlates;

  return (
    <Layout role={user?.role}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0044b8]">
          SYSTEM OVERVIEW
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Real-time dashboard monitoring of plates and bookings.
        </p>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading dashboard...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          <Card
            icon={<IoMdCar size={24} color="#0044b8" />}
            value={stats.totalPlates}
            title="Total Plates"
            description="All registered plates in the system"
            percent={5.2}
            trend="up"
            color="#0044b8"
          />

          <Card
            icon={<IoMdCheckmarkCircle size={24} color="#16a34a" />}
            value={stats.availablePlates}
            title="Available Plates"
            description="Plates ready for booking"
            percent={2.1}
            trend="up"
            color="#16a34a"
          />

          <Card
            icon={<IoMdCube size={24} color="#f59e0b" />}
            value={totalUsed}
            title="Used Plates"
            description="Plates already assigned or booked"
            percent={1.3}
            trend="down"
            color="#f59e0b"
          />

          <Card
            icon={<IoMdTime size={24} color="#f97316" />}
            value={stats.pending}
            title="Pending Bookings"
            description="Awaiting approval from admin"
            percent={3.8}
            trend="up"
            color="#f97316"
          />

          <Card
            icon={<IoMdAlert size={24} color="#3b82f6" />}
            value={stats.delivery}
            title="For Delivery"
            description="Plates currently being processed"
            percent={1.1}
            trend="up"
            color="#3b82f6"
          />

          <Card
            icon={<IoMdCheckmarkCircle size={24} color="#22c55e" />}
            value={stats.claiming}
            title="Ready for Claiming"
            description="Available for pickup at offices"
            percent={4.0}
            trend="up"
            color="#22c55e"
          />

        </div>
      )}
    </Layout>
  );
};

export default PropertyDashboard;