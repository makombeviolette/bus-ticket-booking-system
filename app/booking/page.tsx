
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Trip = {
  busId: number;
  departure: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  totalSeats: number;
  date: string;
};

export default function BookingPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [trip, setTrip] = useState<Trip | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load selected trip and seat
  useEffect(() => {
    const savedTrip = localStorage.getItem("selectedTrip");
    const savedSeat = localStorage.getItem("selectedSeat");

    if (savedTrip && savedSeat) {
      setTrip(JSON.parse(savedTrip));
      setSelectedSeat(JSON.parse(savedSeat));
    }

    setLoading(false);
  }, []);

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { data: sessionData, error: sessionError } =
  await supabase.auth.getSession();

console.log("BOOKING PAGE SESSION TEST:", {
  sessionExists: !!sessionData.session,
  userId: sessionData.session?.user.id,
  error: sessionError?.message,
});

    if (!trip || selectedSeat === null) {
      alert("Please select a trip and seat first.");
      return;
    }

    setSaving(true);

    try {
      // Get the currently logged-in passenger
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        alert("Please log in before making a booking.");
        router.push("/login");
        return;
      }

      // Check whether the selected seat is already booked
      const { data: existingBooking, error: checkError } =
        await supabase
          .from("bookings")
          .select("id")
          .eq("bus_id", trip.busId)
          .eq("travel_date", trip.date)
          .eq("seat_number", selectedSeat)
          .neq("status", "Cancelled")
          .limit(1);

      if (checkError) {
        throw checkError;
      }

      if (existingBooking && existingBooking.length > 0) {
        alert(
          "Sorry! This seat has already been booked. Please select another seat."
        );

        router.push("/seats");
        return;
      }

      // Generate a unique booking reference
      const bookingReference = "BT" + Date.now().toString();

      // Save booking in Supabase with Pending status
      const { error } = await supabase
        .from("bookings")
        .insert([
          {
            booking_reference: bookingReference,
            user_id: user.id,
            passenger_name: fullName,
            passenger_email: email,
            passenger_phone: phone,
            bus_id: trip.busId,
            departure: trip.departure,
            destination: trip.destination,
            travel_date: trip.date,
            seat_number: selectedSeat,
            price: trip.price,
            status: "Pending",
          },
        ]);

      if (error) {
        throw error;
      }

      alert(
        "Booking submitted successfully! Your booking is Pending. Please wait for the Agent to confirm it. Your reference is " +
          bookingReference
      );

      // Clear selected seat after successful booking
      localStorage.removeItem("selectedSeat");

      router.push("/my-bookings");

    } catch (error: any) {
      console.error("Booking error:", error);

      if (error.code === "23505") {
        alert(
          "Sorry! This seat has just been booked by another passenger. Please select another seat."
        );

        localStorage.removeItem("selectedSeat");
        router.push("/seats");
        return;
      }

      alert(
        "Booking failed. Please try again. Check the console for details."
      );

    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="p-10 text-center">
        Loading booking form...
      </p>
    );
  }

  if (!trip || selectedSeat === null) {
    return (
      <main className="min-h-screen bg-gray-100 p-10 text-center">
        <h1 className="text-2xl font-bold text-blue-900 mb-4">
          No Trip or Seat Selected
        </h1>

        <p className="text-gray-600 mb-6">
          Please select your bus route and seat first.
        </p>

        <button
          onClick={() => router.push("/routes")}
          className="bg-blue-900 text-white px-6 py-3 rounded-lg"
        >
          Choose a Bus Route
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-10">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow p-8">

        <h1 className="text-3xl font-bold text-blue-900 text-center mb-3">
          Passenger Booking Form
        </h1>

        <p className="text-gray-600 text-center mb-8">
          Confirm your journey and enter your personal details.
        </p>

        {/* Selected trip information */}
        <div className="bg-blue-50 rounded-lg p-4 mb-8">
          <h2 className="font-bold text-blue-900 mb-3">
            Your Journey Details
          </h2>

          <p>Departure: {trip.departure}</p>
          <p>Destination: {trip.destination}</p>
          <p>Travel Date: {trip.date}</p>
          <p>Departure Time: {trip.departureTime}</p>
          <p>Selected Seat: {selectedSeat}</p>

          <p className="font-bold mt-2">
            Ticket Price: {trip.price.toLocaleString()} RWF
          </p>
        </div>

        <form onSubmit={handleBooking} className="space-y-5">

          <div>
            <label className="block font-semibold mb-2">
              Passenger Full Name
            </label>

            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Passenger Email
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Phone Number
            </label>

            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="font-semibold text-yellow-800">
              Your booking will first be submitted as Pending.
              The Agent must confirm it before it becomes Confirmed.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-blue-800 disabled:bg-gray-400"
          >
            {saving ? "Submitting Booking..." : "Submit Booking"}
          </button>

        </form>
      </div>
    </main>
  );
}
