
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function PassengerDashboard() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkPassenger() {
      const { data: { user }, error } =
        await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

      if (profileError || !profile) {
        setLoading(false);
        return;
      }

      if (profile.role !== "passenger") {
        router.replace("/agent");
        return;
      }

      setFullName(profile.full_name || "Passenger");
      setLoading(false);
    }

    checkPassenger();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading Passenger Dashboard...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">

        <div className="bg-white rounded-xl shadow p-6 mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-900">
              Passenger Dashboard
            </h1>

            <p className="text-gray-600 mt-2">
              Welcome, {fullName}!
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-5 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-3">
              Search Bus Routes
            </h2>

            <p className="text-gray-600 mb-4">
              Find available buses for your journey.
            </p>

            <button
              onClick={() => router.push("/routes")}
              className="bg-blue-900 text-white px-5 py-2 rounded-lg"
            >
              Find Buses
            </button>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-3">
              My Bookings
            </h2>

            <p className="text-gray-600 mb-4">
              View and manage your bus reservations.
            </p>

            <button
              onClick={() => router.push("/mybookings")}
              className="bg-green-700 text-white px-5 py-2 rounded-lg"
            >
              View Bookings
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}
