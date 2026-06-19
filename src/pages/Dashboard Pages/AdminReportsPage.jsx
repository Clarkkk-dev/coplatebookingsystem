import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import Layout from "../../components/Layout";

const AdminReportsPage = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const [bookings, setBookings] = useState([]);
  const [offices, setOffices] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    delivery: 0,
    claimed: 0,
  });

  const [loading, setLoading] = useState(true);

  const [selectedOffice, setSelectedOffice] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const isPropertyAdmin = user?.role === "PROPERTY_ADMIN";
  const isOfficeAdmin = user?.role === "OFFICE_ADMIN";

  useEffect(() => {
    fetchReportData();
    fetchOffices();
  }, []);

  //Filter by office

  // Fetch Offices
  const fetchOffices = async () => {
    const { data, error } = await supabase
      .from("offices")
      .select("id, name")
      .order("name");

    if (error) {
      console.log("OFFICE ERROR:", error);
      return;
    }

    setOffices(data || []);
  };

  // Fetch Reports Data
  const fetchReportData = async () => {
    setLoading(true);

    let query = supabase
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
      .order("created_at", { ascending: false });

    // Restrict Office Admin
    if (isOfficeAdmin) {
      query = query.eq("office_id", user.office_id);
    }

    const { data, error } = await query;

    if (error) {
      console.log("REPORT ERROR:", error);
      setLoading(false);
      return;
    }

    const bookingsData = data || [];

    setBookings(bookingsData);

    setStats({
      total: bookingsData.length,
      delivery: bookingsData.filter((b) => b.status === "FOR DELIVERY").length,
      claimed: bookingsData.filter((b) => b.status === "CLAIMED").length,
    });

    setLoading(false);
  };

  //Filter by office

  const filteredBookings = bookings.filter((booking) => {
    const officeMatch = !selectedOffice || booking.office_id === selectedOffice;

    const dateMatch =
      !selectedDate || booking.created_at?.slice(0, 10) === selectedDate;

    return officeMatch && dateMatch;
  });

  // Transmittal Report export as Excel
  const exportToExcel = () => {
  if (filteredBookings.length === 0) {
    alert("No records to export.");
    return;
  }

  const officeName =
    selectedOffice
      ? offices.find((o) => o.id === selectedOffice)?.name
      : "ALL OFFICES";

  const worksheetData = [
    [`TRANSMITTAL REPORT`],
    [`OFFICE: ${officeName}`],
    [`GENERATED: ${new Date().toLocaleString()}`],
    [],
    ["MV FILE NUMBER", "PLATE NUMBER"],
  ];

  filteredBookings.forEach((booking) => {
    worksheetData.push([
      booking.mv_file_number,
      booking.plate_number,
    ]);
  });

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Column widths
  worksheet["!cols"] = [
    { wch: 25 },
    { wch: 20 },
  ];

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Transmittal"
  );

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(
    file,
    `Transmittal_${officeName}_${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`
  );
};

  return (
    <Layout role={user?.role}>
      <div className="p-6">
        {/* HEADER */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#0044b8]">
            REPORTS & TRANSMITTAL
          </h1>
          <p className="text-gray-600 text-sm">
            Generate, filter, and export booking reports in Excel format.
          </p>
        </div>

        {/* REPORT CARDS (PLACEHOLDER FOR NOW) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <p className="text-gray-500 text-sm">Total Bookings</p>
            <h2 className="text-2xl font-bold text-[#0044b8]">{stats.total}</h2>
          </div>

          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <p className="text-gray-500 text-sm">For Delivery</p>
            <h2 className="text-2xl font-bold text-blue-600">
              {stats.delivery}
            </h2>
          </div>

          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <p className="text-gray-500 text-sm">Claimed</p>
            <h2 className="text-2xl font-bold text-green-600">
              {stats.claimed}
            </h2>
          </div>
        </div>

        {/* EXPORT SECTION */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">
            Generate Transmittal Report
          </h2>

          <div className="flex flex-wrap gap-3 items-center">
            {/* DATE FILTER */}
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
            />

            {/* OFFICE FILTER (PROPERTY ONLY) */}
            {isPropertyAdmin && (
              <select
                value={selectedOffice}
                onChange={(e) => setSelectedOffice(e.target.value)}
                className="border px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
              >
                <option value="">ALL OFFICES</option>

                {offices.map((office) => (
                  <option key={office.id} value={office.id}>
                    {office.name}
                  </option>
                ))}
              </select>
            )}

            {/* EXPORT BUTTON */}
            <button
              onClick={exportToExcel}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
            >
              Export to Excel
            </button>
          </div>
        </div>

        {/* PLACEHOLDER TABLE */}
        <div className="mt-6 bg-white border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Ref No</th>
                <th className="p-3 text-left">MV File No</th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Plate</th>
                <th className="p-3 text-left">Office</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="border-t">
                  <td className="p-3">{booking.reference_number}</td>
                  <td className="p-3">{booking.mv_file_number}</td>
                  <td className="p-3">
                    {booking.first_name} {booking.last_name}
                  </td>
                  <td className="p-3">{booking.plate_number}</td>
                  <td className="p-3">{booking.offices?.name || "N/A"}</td>
                  <td className="p-3">{booking.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default AdminReportsPage;
