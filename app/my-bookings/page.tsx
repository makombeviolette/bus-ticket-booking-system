
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Booking = {
  id: number;
  booking_reference: string;
  passenger_name: string;
  passenger_email: string;
  passenger_phone: string;
  departure: string;
  destination: string;
  travel_date: string;
  seat_number: number;
  price: number;
  status: string;
};

export default function MyBookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  // Load bookings belonging to the logged-in passenger
  useEffect(() => {
    async function loadBookings() {
      try {
        const { data: { user }, error: userError } =
          await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          router.push("/login");
          return;
        }

        setUserId(user.id);

        const { data, error: bookingError } = await supabase
          .from("bookings")
          .select(
            "id, booking_reference, passenger_name, passenger_email, passenger_phone, departure, destination, travel_date, seat_number, price, status"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (bookingError) throw bookingError;

        setBookings(
          (data || []).map((booking) => ({
            ...booking,
            price: Number(booking.price),
          }))
        );
      } catch (err) {
        console.error("Error loading bookings:", err);
        setError("Unable to load your bookings. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, [router]);

  // Cancel a booking in Supabase
  async function cancelBooking(id: number) {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    setCancellingId(id);

    try {
      const { data, error } = await supabase
        .from("bookings")
        .update({ status: "Cancelled" })
        .eq("id", id)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error("Booking not found or you are not allowed to cancel it.");
      }

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === id
            ? { ...booking, status: "Cancelled" }
            : booking
        )
      );

      alert("Booking cancelled successfully!");
    } catch (err) {
      console.error("Cancellation error:", err);
      alert("Unable to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return (
      <p className="p-10 text-center">
        Loading your bookings...
      </p>
    );
  }

  if (error) {
    return (
      <main className="p-10 text-center">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-blue-900 text-white px-6 py-3 rounded-lg"
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-10">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-bold text-blue-900 mb-3">
          My Bookings
        </h1>

        <p className="text-gray-600 mb-8">
          View and manage your bus ticket bookings.
        </p>

        {bookings.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            You have no bookings yet.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">

            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-xl shadow p-6"
              >

                <div className="flex justify-between items-center mb-5 gap-2">
                  <h2 className="text-lg font-bold text-blue-900">
                    Ticket {booking.booking_reference}
                  </h2>

                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold ${
                      booking.status === "Confirmed"
                        ? "bg-green-100 text-green-700"
                        : booking.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="space-y-3 text-gray-700">

                  <p>
                    <strong>Passenger:</strong>{" "}
                    {booking.passenger_name}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {booking.passenger_email}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {booking.passenger_phone}
                  </p>

                  <p>
                    <strong>From:</strong>{" "}
                    {booking.departure}
                  </p>

                  <p>
                    <strong>To:</strong>{" "}
                    {booking.destination}
                  </p>

                  <p>
                    <strong>Travel Date:</strong>{" "}
                    {booking.travel_date}
                  </p>

                  <p>
                    <strong>Seat Number:</strong>{" "}
                    {booking.seat_number}
                  </p>

                  <p>
                    <strong>Ticket Price:</strong>{" "}
                    {booking.price.toLocaleString()} RWF
                  </p>

                </div>

                {booking.status !== "Cancelled" && (
                  <button
                    onClick={() => cancelBooking(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="mt-6 bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400"
                  >
                    {cancellingId === booking.id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}

              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}
