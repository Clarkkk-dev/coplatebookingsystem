import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { supabase } from "../../lib/supabase";

//Components
import BtnRefresh from "../../components/BtnRefresh";

//Icons
import { CiSearch } from "react-icons/ci";
import { LuRefreshCcw } from "react-icons/lu";

const AdminBookingsPage = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [offices, setOffices] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedBookings, setSelectedBookings] = useState([]);
  const [bulkStatus, setBulkStatus] = useState("");

  const isPropertyAdmin = user?.role === "PROPERTY_ADMIN";
  const isOfficeAdmin = user?.role === "OFFICE_ADMIN";

  useEffect(() => {
    fetchBookings();

    if (isPropertyAdmin) {
      fetchOffices();
    }
  }, []);

  const fetchBookings = async () => {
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

    if (isOfficeAdmin) {
      query = query.eq("office_id", user.office_id);
    }

    const { data, error } = await query;

    if (error) {
      console.log("FETCH BOOKINGS ERROR:", error);
      setBookings([]);
    } else {
      setBookings(data || []);
    }

    setLoading(false);
  };

  //Fetch Offices
  const fetchOffices = async () => {
    const { data, error } = await supabase
      .from("offices")
      .select("id, name")
      .order("name");

    if (error) {
      console.log(error);
      return;
    }

    setOffices(data || []);
  };

  const updateStatus = async (id, status) => {
    const updates = { status };

    const now = new Date().toISOString();

    if (status === "FOR DELIVERY") {
      updates.delivery_at = now;
    }

    if (status === "READY FOR CLAIMING") {
      updates.claiming_at = now;
    }

    if (status === "CLAIMED") {
      updates.claimed_at = now;
    }

    const { error } = await supabase
      .from("bookings")
      .update(updates)
      .eq("id", id);

    if (error) {
      console.log("UPDATE ERROR:", error);
      return;
    }

    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "text-orange-600";
      case "FOR DELIVERY":
        return "text-blue-600";
      case "READY FOR CLAIMING":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  //Search function
  const filteredBookings = bookings.filter((b) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      b.reference_number?.toLowerCase().includes(searchValue) ||
      b.mv_file_number?.toLowerCase().includes(searchValue) ||
      b.plate_number?.toLowerCase().includes(searchValue) ||
      `${b.first_name} ${b.last_name}`.toLowerCase().includes(searchValue);

    const matchesOffice = !selectedOffice || b.office_id === selectedOffice;

    return matchesSearch && matchesOffice;
  });

  //Bulk status function
  const bulkUpdateStatus = async (status) => {
    if (selectedBookings.length === 0) {
      alert("Please select bookings first.");
      return;
    }

    const updates = { status };

    const now = new Date().toISOString();

    if (status === "FOR DELIVERY") {
      updates.delivery_at = now;
    }

    if (status === "READY FOR CLAIMING") {
      updates.claiming_at = now;
    }

    if (status === "CLAIMED") {
      updates.claimed_at = now;
    }

    const { error } = await supabase
      .from("bookings")
      .update(updates)
      .in("id", selectedBookings);

    if (error) {
      console.log(error);
      return;
    }

    fetchBookings();
    setSelectedBookings([]);
  };

  return (
    <Layout role={user?.role}>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">BOOKINGS MANAGEMENT</h1>

        {loading ? (
          <p className="text-gray-500">Loading bookings...</p>
        ) : (
          <div className="overflow-x-auto bg-white border p-5">
            <div className="flex justify-between items-center mb-5 gap-4 flex-wrap">
              {/* LEFT SIDE */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* SEARCH */}
                <div className="relative w-72">
                  <CiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />

                  <input
                    type="text"
                    placeholder="SEARCH PLATE, MV FILE..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full border border-gray-300 pl-10 pr-4 py-2
                    focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  />
                </div>

                {/* OFFICE FILTER */}
                {isPropertyAdmin && (
                  <select
                    value={selectedOffice}
                    onChange={(e) => setSelectedOffice(e.target.value)}
                    className="border border-gray-300 px-3 py-2
                    focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  >
                    <option value="">ALL OFFICES</option>
                    {offices.map((office) => (
                      <option key={office.id} value={office.id}>
                        {office.name}
                      </option>
                    ))}
                  </select>
                )}

                {/* DATE FILTER */}
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="border border-gray-300 px-3 py-2
                    focus:outline-none focus:ring-2 focus:ring-[#0044b8]"
                  />
                </div>
              </div>

              {/* RIGHT SIDE */}
              <div className="flex items-center">
                <BtnRefresh onRefresh={fetchBookings} loading={loading} />
              </div>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm text-gray-500">
                {selectedBookings.length} rows selected
              </span>

              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
                className="border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="">BULK ACTION</option>
                <option value="PENDING">PENDING</option>
                <option value="FOR DELIVERY">FOR DELIVERY</option>
                <option value="READY FOR CLAIMING">READY FOR CLAIMING</option>
                <option value="CLAIMED">CLAIMED</option>
                <option value="REJECTED">REJECTED</option>
              </select>

              <button
                onClick={() => {
                  if (!bulkStatus) return alert("Please select a status");
                  bulkUpdateStatus(bulkStatus);
                  setBulkStatus("");
                }}
                disabled={!bulkStatus || selectedBookings.length === 0}
                className="bg-[#0044b8] text-white px-4 py-2 text-sm disabled:opacity-50"
              >
                APPLY
              </button>
            </div>

            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-3">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedBookings(
                            filteredBookings.map((b) => b.id),
                          );
                        } else {
                          setSelectedBookings([]);
                        }
                      }}
                    />
                  </th>
                  <th className="p-3">REF NO.</th>
                  <th className="p-3">MV FILE NO.</th>
                  <th className="p-3">CLIENT</th>
                  <th className="p-3">PLATE</th>
                  <th className="p-3">OFFICE</th>
                  <th className="p-3">STATUS</th>
                  <th className="p-3">ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="border-t">
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedBookings.includes(b.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedBookings((prev) => [...prev, b.id]);
                            } else {
                              setSelectedBookings((prev) =>
                                prev.filter((id) => id !== b.id),
                              );
                            }
                          }}
                        />
                      </td>
                      <td className="p-3 font-medium">{b.reference_number}</td>

                      <td className="p-3">{b.mv_file_number}</td>

                      <td className="p-3">
                        {b.first_name} {b.last_name}
                      </td>

                      <td className="p-3">{b.plate_number}</td>

                      <td className="p-3">{b.offices?.name || "N/A"}</td>

                      <td
                        className={`p-3 font-semibold ${getStatusColor(
                          b.status,
                        )}`}
                      >
                        {b.status}
                      </td>

                      <td className="p-3">
                        <select
                          value={b.status}
                          onChange={(e) => {
                            updateStatus(b.id, e.target.value);
                          }}
                          className="border border-gray-300 px-3 py-1 text-sm"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="FOR DELIVERY">FOR DELIVERY</option>
                          <option value="READY FOR CLAIMING">
                            READY FOR CLAIMING
                          </option>
                          <option value="CLAIMED">CLAIMED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-gray-500">
                      No matching bookings found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminBookingsPage;
