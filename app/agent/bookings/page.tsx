
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Booking = {
  id: number;
  booking_reference: string;
  passenger_name: string;
  passenger_email: string;
  passenger_phone: string;
  user_id: string;
  bus_id: number;
  departure: string;
  destination: string;
  travel_date: string;
  seat_number: number;
  price: number;
  status: string;
};

export default function AgentBookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // Check Agent login and load all passenger bookings
  useEffect(() => {
    let active = true;

    async function loadBookings() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUserEmail(user.email ?? "");

        // Retrieve all bookings, not only the logged-in user's bookings
        const { data, error: bookingError } = await supabase
          .from("bookings")
          .select(
            "id, booking_reference, passenger_name, passenger_email, passenger_phone, user_id, bus_id, departure, destination, travel_date, seat_number, price, status"
          )
          .order("id", { ascending: false });

        if (bookingError) throw bookingError;

        if (active) {
          setBookings(
            (data ?? []).map((booking) => ({
              ...booking,
              price: Number(booking.price),
            })) as Booking[]
          );
        }
      } catch (err) {
        console.error("Agent bookings error:", err);

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load passenger bookings."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, [router]);

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Unable to log out. Please try again.");
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  // Calculate statistics
  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold text-blue-900">
          Loading passenger bookings...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

          <div>
            <h1 className="text-3xl font-bold text-blue-900">
              Agent - Passenger Bookings
            </h1>

            <p className="text-gray-600 mt-2">
              View all bookings made by passengers.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() => router.push("/agent")}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
            >
              Dashboard
            </button>

            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
            >
              Logout
            </button>

          </div>
        </div>

        <p className="text-sm text-blue-800 mb-6">
          Logged in as: {userEmail}
        </p>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

          <div className="bg-white rounded-lg p-6 shadow">
            <p className="text-gray-500">Total Bookings</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {totalBookings}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <p className="text-gray-500">Confirmed</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {confirmedBookings}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <p className="text-gray-500">Pending</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">
              {pendingBookings}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <p className="text-gray-500">Cancelled</p>
            <p className="text-3xl font-bold text-red-600 mt-2">
              {cancelledBookings}
            </p>
          </div>

        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            Unable to load bookings: {error}
          </div>
        )}

        {/* Passenger Bookings Table */}
        <section className="bg-white rounded-lg shadow p-6">

          <h2 className="text-xl font-bold text-gray-800 mb-5">
            All Passenger Bookings
          </h2>

          {error ? null : bookings.length === 0 ? (
            <p className="text-gray-600">
              No passenger bookings found.
            </p>
          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="bg-gray-50 border-b text-gray-600">
                    <th className="p-3">Reference</th>
                    <th className="p-3">Passenger</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Departure</th>
                    <th className="p-3">Destination</th>
                    <th className="p-3">Travel Date</th>
                    <th className="p-3">Seat</th>
                    <th className="p-3">Price (RWF)</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-b">

                      <td className="p-3 font-medium">
                        {booking.booking_reference}
                      </td>

                      <td className="p-3">
                        {booking.passenger_name}
                      </td>

                      <td className="p-3">
                        {booking.passenger_email}
                      </td>

                      <td className="p-3">
                        {booking.passenger_phone}
                      </td>

                      <td className="p-3">
                        {booking.departure}
                      </td>

                      <td className="p-3">
                        {booking.destination}
                      </td>

                      <td className="p-3">
                        {booking.travel_date}
                      </td>

                      <td className="p-3">
                        {booking.seat_number}
                      </td>

                      <td className="p-3">
                        {booking.price.toLocaleString()}
                      </td>

                      <td className="p-3">
                        <span
                          className={
                            booking.status === "Confirmed"
                              ? "bg-green-100 text-green-700 px-3 py-1 rounded"
                              : booking.status === "Pending"
                              ? "bg-yellow-100 text-yellow-700 px-3 py-1 rounded"
                              : "bg-red-100 text-red-700 px-3 py-1 rounded"
                          }
                        >
                          {booking.status}
                        </span>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        <p className="text-center text-gray-500 text-sm mt-6">
          Bus Ticket Booking System - Agent Portal
        </p>

      </div>
    </main>
  );
}
