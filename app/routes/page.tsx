
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type BusRoute = {
  id: number;
  departure: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  price: number;
  total_seats: number;
};

export default function RoutesPage() {
  const router = useRouter();

  const [busRoutes, setBusRoutes] = useState<BusRoute[]>([]);
  const [travelDate, setTravelDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBusRoutes() {
      const { data, error } = await supabase
        .from("bus_routes")
        .select(
          "id, departure, destination, departure_time, arrival_time, price, total_seats"
        )
        .order("id", { ascending: true });

      if (error) {
        setError(error.message);
      } else {
        setBusRoutes(data ?? []);
      }

      setLoading(false);
    }

    fetchBusRoutes();
  }, []);

  function handleBookNow(bus: BusRoute) {
    if (!travelDate) {
      alert("Please select your travel date.");
      return;
    }

    const selectedTrip = {
      busId: bus.id,
      departure: bus.departure,
      destination: bus.destination,
      departureTime: bus.departure_time,
      arrivalTime: bus.arrival_time,
      price: bus.price,
      totalSeats: bus.total_seats,
      date: travelDate,
    };

    localStorage.setItem(
      "selectedTrip",
      JSON.stringify(selectedTrip)
    );

    router.push("/seats");
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <nav className="bg-blue-900 text-white px-8 py-5">
        <h1 className="text-2xl font-bold">
          Rwanda Bus Booking
        </h1>
      </nav>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <h2 className="text-3xl font-bold text-blue-900 mb-3">
          Available Bus Routes
        </h2>

        <p className="text-gray-600 mb-8">
          Choose your preferred destination and travel date.
        </p>

        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <label className="block font-bold text-gray-800 mb-3">
            Select Travel Date
          </label>

          <input
            type="date"
            required
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className="w-full md:w-1/2 border rounded-lg p-3"
          />

          <p className="text-sm text-gray-500 mt-2">
            Choose the date you want to travel.
          </p>
        </div>

        {loading && (
          <p className="text-blue-900 font-semibold">
            Loading bus routes...
          </p>
        )}

        {error && (
          <p className="text-red-600 bg-white p-4 rounded-lg">
            Failed to load bus routes: {error}
          </p>
        )}

        {!loading && !error && busRoutes.length === 0 && (
          <p className="text-gray-600">
            No bus routes are currently available.
          </p>
        )}

        {!loading && !error && (
          <div className="grid md:grid-cols-2 gap-6">
            {busRoutes.map((bus) => (
              <div
                key={bus.id}
                className="bg-white rounded-xl shadow p-6"
              >
                <h3 className="text-xl font-bold text-blue-900 mb-4">
                  {bus.departure} → {bus.destination}
                </h3>

                <div className="space-y-2 text-gray-700">
                  <p>
                    Departure: {bus.departure_time}
                  </p>

                  <p>
                    Arrival: {bus.arrival_time}
                  </p>

                  <p>
                    Ticket Price: {Number(bus.price).toLocaleString()} RWF
                  </p>

                  <p>
                    Total Seats: {bus.total_seats}
                  </p>
                </div>

                <button
                  onClick={() => handleBookNow(bus)}
                  disabled={!travelDate}
                  className="mt-5 bg-blue-700 text-white px-6 py-2 rounded-lg hover:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
