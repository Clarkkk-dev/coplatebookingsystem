import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"

export default function ReceiptPage() {
  const { referenceNumber } = useParams()
  const navigate = useNavigate()

  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchBooking = async () => {
      setLoading(true)
      setError("")

      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("reference_number", referenceNumber)
        .maybeSingle()

      setLoading(false)

      if (error) {
        console.log(error)
        setError("Failed to load receipt.")
        return
      }

      if (!data) {
        setError("Receipt not found.")
        return
      }

      setBooking(data)
    }

    fetchBooking()
  }, [referenceNumber])

  const formatDate = (date) => {
    return new Date(date).toLocaleString()
  }

  if (loading) {
    return <div style={{ padding: 20 }}>Loading receipt...</div>
  }

  if (error) {
    return (
      <div style={{ padding: 20 }}>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={() => navigate("/")}>
          Go Home
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: "0 auto" }}>
      <h2>📄 Booking Receipt</h2>

      <div
        style={{
          border: "1px solid #ddd",
          padding: 20,
          borderRadius: 10,
          background: "#f9f9f9",
        }}
      >
        <h3>✔ Transaction Successful</h3>

        <p><b>Reference Number:</b> {booking.reference_number}</p>
        <p><b>Plate Number:</b> {booking.plate_number}</p>
        <p><b>MV File Number:</b> {booking.mv_file_number}</p>

        <hr />

        <p><b>First Name:</b> {booking.first_name}</p>
        <p><b>Last Name:</b> {booking.last_name}</p>
        <p><b>Contact Number:</b> {booking.contact_number}</p>
        <p><b>Office:</b> {booking.office}</p>

        <hr />

        <p>
          <b>Date of Booking:</b>{" "}
          {formatDate(booking.created_at)}
        </p>
      </div>

      <button
        onClick={() => navigate("/")}
        style={{
          marginTop: 20,
          padding: 10,
          width: "100%",
        }}
      >
        Back to Home
      </button>
    </div>
  )
}