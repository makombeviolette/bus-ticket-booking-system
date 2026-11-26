
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type BookingStatus = "Confirmed" | "Pending" | "Cancelled";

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
  status: BookingStatus;
};

export default function AgentPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Check authentication and load bookings
  useEffect(() => {
    let active = true;

    async function initializeDashboard() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (!active) return;

        if (error || !data.user) {
          setIsAuthenticated(false);
          setIsCheckingAuth(false);
          router.replace("/login");
          return;
        }

        setUserEmail(data.user.email ?? "");
        setIsAuthenticated(true);
        setIsCheckingAuth(false);

        const { data: bookingData, error: bookingError } =
          await supabase
            .from("bookings")
            .select(
              "id, booking_reference, passenger_name, passenger_email, passenger_phone, user_id, bus_id, departure, destination, travel_date, seat_number, price, status"
            )
            .order("id", { ascending: false });

        if (!active) return;

        if (bookingError) {
          console.error("Loading bookings error:", bookingError);
          setMessage("Unable to load bookings: " + bookingError.message);
        } else {
          setBookings((bookingData ?? []) as Booking[]);
          setMessage("");
        }
      } catch (error) {
        console.error("Dashboard error:", error);

        if (active) {
          setMessage("Unable to load dashboard information.");
        }
      } finally {
        if (active) {
          setLoadingBookings(false);
        }
      }
    }

    initializeDashboard();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && active) {
        setIsAuthenticated(false);
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      alert("Unable to log out. Please try again.");
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  // Update booking status
  async function updateBookingStatus(
    id: number,
    newStatus: BookingStatus
  ) {
    setUpdatingId(id);

    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === id
            ? { ...booking, status: newStatus }
            : booking
        )
      );

      alert("Booking status updated successfully!");
    } catch (error) {
      console.error("Update booking error:", error);
      alert(
        "Unable to update booking. Please check your Supabase permissions."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function confirmBooking(id: number) {
    updateBookingStatus(id, "Confirmed");
  }

  function cancelBooking(id: number) {
    const answer = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (answer) {
      updateBookingStatus(id, "Cancelled");
    }
  }

  // Dashboard statistics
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

  const dashboardStats = [
    { title: "Total Bookings", value: totalBookings },
    { title: "Confirmed Bookings", value: confirmedBookings },
    { title: "Pending Bookings", value: pendingBookings },
    { title: "Cancelled Bookings", value: cancelledBookings },
  ];

  if (isCheckingAuth || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold text-blue-900">
          Checking login...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">

        {/* Dashboard Header */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">

          <h1 className="text-3xl font-bold text-gray-800">
            Agent Dashboard
          </h1>

          {/* Navigation Buttons */}
          <div className="flex gap-3 flex-wrap">

            <button
              onClick={() => router.push("/routes")}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              View Routes
            </button>

            <button
            onClick={() => router.push("/my-bookings")}
              className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700"
            >
              My Bookings
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
            >
              Logout
            </button>

          </div>
        </div>

        <p className="mb-2 text-gray-600">
          Welcome to the Bus Ticket Booking System.
          Manage bookings and monitor bus operations.
        </p>

        <p className="mb-8 text-sm text-blue-800">
          Logged in as: {userEmail}
        </p>

        {/* Booking Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {dashboardStats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-lg bg-white p-6 shadow"
            >
              <h2 className="text-sm text-gray-500">
                {stat.title}
              </h2>

              <p className="mt-3 text-2xl font-bold text-blue-700">
                {stat.value}
              </p>
            </div>
          ))}

        </div>

        {/* Passenger Bookings */}
        <section className="mt-10 rounded-lg bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold text-gray-800">
            Passenger Bookings
          </h2>

          {message && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
              {message}
            </p>
          )}

          {loadingBookings ? (
            <p className="text-gray-600">
              Loading bookings from Supabase...
            </p>
          ) : bookings.length === 0 ? (
            <p className="text-gray-600">
              No bookings available.
            </p>
          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b bg-gray-50 text-gray-600">
                    <th className="p-3">Booking Reference</th>
                    <th className="p-3">Passenger</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Route</th>
                    <th className="p-3">Travel Date</th>
                    <th className="p-3">Seat</th>
                    <th className="p-3">Price (RWF)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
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
                        {booking.departure} - {booking.destination}
                      </td>

                      <td className="p-3">
                        {booking.travel_date}
                      </td>

                      <td className="p-3">
                        {booking.seat_number}
                      </td>

                      <td className="p-3">
                        {Number(booking.price).toLocaleString()}
                      </td>

                      <td className="p-3">
                        <span
                          className={
                            booking.status === "Confirmed"
                              ? "rounded bg-green-100 px-3 py-1 text-green-700"
                              : booking.status === "Pending"
                              ? "rounded bg-yellow-100 px-3 py-1 text-yellow-700"
                              : "rounded bg-red-100 px-3 py-1 text-red-700"
                          }
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className="p-3">

                        {booking.status === "Pending" && (
                          <button
                            disabled={updatingId === booking.id}
                            onClick={() => confirmBooking(booking.id)}
                            className="mb-2 mr-2 rounded bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            Confirm
                          </button>
                        )}

                        {booking.status !== "Cancelled" && (
                          <button
                            disabled={updatingId === booking.id}
                            onClick={() => cancelBooking(booking.id)}
                            className="rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}

                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>

        <p className="mt-6 text-center text-sm text-gray-500">
          Bus Ticket Booking System - Agent Dashboard
        </p>

      </div>
    </main>
  );
}
