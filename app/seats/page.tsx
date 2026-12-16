
"use client";

import { useEffect, useState } from "react";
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

// Type returned by the get_booked_seats Supabase function
type BookedSeat = {
  seat_number: number;
};

export default function SeatsPage() {
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [bookedSeats, setBookedSeats] = useState<number[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSeats() {
      try {
        const savedTrip = localStorage.getItem("selectedTrip");

        if (!savedTrip) {
          setLoading(false);
          return;
        }

        const selectedTrip: Trip = JSON.parse(savedTrip);

        setTrip(selectedTrip);

        const { data, error } = await supabase.rpc(
          "get_booked_seats",
          {
            p_departure: selectedTrip.departure,
            p_destination: selectedTrip.destination,
            p_travel_date: selectedTrip.date,
          }
        );

        if (error) {
          throw error;
        }

        const bookings: BookedSeat[] = (data || []) as BookedSeat[];

        setBookedSeats(
          bookings.map((booking) => booking.seat_number)
        );

      } catch (err) {
        console.error("Error loading seats:", err);
        setError("Unable to load booked seats. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadSeats();
  }, []);

  const seats = trip
    ? Array.from(
        { length: trip.totalSeats },
        (_, index) => index + 1
      )
    : [];

  function handleSeatClick(seatNumber: number) {
    if (bookedSeats.includes(seatNumber)) {
      return;
    }

    setSelectedSeat((currentSeat) =>
      currentSeat === seatNumber ? null : seatNumber
    );
  }

  function continueBooking() {
    if (!trip || selectedSeat === null) {
      return;
    }

    localStorage.setItem(
      "selectedSeat",
      JSON.stringify(selectedSeat)
    );

    router.push("/booking");
  }

  if (loading) {
    return (
      <p className="p-10 text-center">
        Loading seats...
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

  if (!trip) {
    return (
      <main className="min-h-screen bg-gray-100 p-10 text-center">
        <h1 className="text-2xl font-bold text-blue-900 mb-4">
          No Trip Selected
        </h1>

        <p className="text-gray-600 mb-6">
          Please select a bus route and travel date first.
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
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-8">

        <h1 className="text-3xl font-bold text-blue-900 text-center mb-3">
          Select Your Bus Seat
        </h1>

        <p className="text-center text-gray-600 mb-6">
          Choose an available seat for your journey.
        </p>

        <div className="bg-blue-50 rounded-lg p-4 mb-8">
          <h2 className="font-bold text-blue-900 mb-2">
            Your Selected Trip
          </h2>

          <p>
            Route: {trip.departure} → {trip.destination}
          </p>

          <p>Travel Date: {trip.date}</p>

          <p>Departure Time: {trip.departureTime}</p>

          <p>
            Ticket Price: {trip.price.toLocaleString()} RWF
          </p>
        </div>

        <div className="text-center bg-gray-200 rounded-lg py-3 mb-8 font-bold">
          DRIVER
        </div>

        <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
          {seats.map((seat) => {
            const isBooked = bookedSeats.includes(seat);
            const isSelected = selectedSeat === seat;

            return (
              <button
                key={seat}
                disabled={isBooked}
                onClick={() => handleSeatClick(seat)}
                className={`p-4 rounded-lg font-bold ${
                  isBooked
                    ? "bg-red-500 text-white cursor-not-allowed"
                    : isSelected
                    ? "bg-blue-700 text-white"
                    : "bg-green-500 text-white hover:bg-green-600"
                }`}
              >
                {seat}
              </button>
            );
          })}
        </div>

        <div className="flex justify-center gap-6 mt-8 flex-wrap">
          <p>
            <span className="inline-block w-4 h-4 bg-green-500 rounded mr-2"></span>
            Available
          </p>

          <p>
            <span className="inline-block w-4 h-4 bg-blue-700 rounded mr-2"></span>
            Selected
          </p>

          <p>
            <span className="inline-block w-4 h-4 bg-red-500 rounded mr-2"></span>
            Booked
          </p>
        </div>

        <div className="mt-8 text-center">
          <p className="text-lg font-bold mb-4">
            Selected Seat: {selectedSeat ?? "None"}
          </p>

          <button
            onClick={continueBooking}
            disabled={selectedSeat === null}
            className="bg-blue-900 text-white px-8 py-3 rounded-lg disabled:bg-gray-400"
          >
            Continue Booking
          </button>
        </div>

      </div>
    </main>
  );
}
