
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      // 1. Authenticate the user
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      console.log("LOGIN SESSION:", {
  sessionExists: !!data.session,
  userId: data.user?.id,
  error: error?.message,
});

      if (error) {
        setMessage(error.message);
        return;
      }

      if (!data.user) {
        setMessage("Unable to retrieve your account information.");
        return;
      }

      // 2. Retrieve the user's role from Supabase
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setMessage("Your account profile was not found. Please contact the administrator.");
        return;
      }

      // 3. Redirect according to the user's role
      if (profile.role === "agent") {
        router.replace("/agent");
      } else if (profile.role === "passenger") {
        router.replace("/passenger");
      } else {
        await supabase.auth.signOut();
        setMessage("Your account role is not recognized.");
      }

      router.refresh();

    } catch (error) {
      console.error("Login error:", error);
      setMessage("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-blue-900 text-center mb-3">
          Welcome Back
        </h1>

        <p className="text-gray-600 text-center mb-8">
          Login to your Bus Booking Account
        </p>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="block font-semibold mb-2">
              Email Address
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Password
            </label>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-blue-800 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {message && (
          <p className="mt-5 p-3 bg-blue-50 text-blue-900 rounded-lg">
            {message}
          </p>
        )}

        <p className="text-center text-gray-600 mt-6">
          Don't have an account?{" "}
          <a href="/register" className="text-blue-700 font-bold">
            Register here
          </a>
        </p>

      </div>
    </main>
  );
}
