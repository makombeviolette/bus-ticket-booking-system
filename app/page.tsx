
export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100">
      <nav className="bg-blue-900 text-white px-8 py-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Rwanda Bus Booking
        </h1>

        <div className="space-x-6">
          <a href="/" className="hover:text-yellow-300">Home</a>
          <a href="/routes" className="hover:text-yellow-300">Bus Routes</a>
          <a href="/my-bookings" className="hover:text-yellow-300">My Bookings</a>
          <a href="/login" className="hover:text-yellow-300">Login</a>
          <a href="/register" className="hover:text-yellow-300">Register</a>
          <a href="/agent" className="hover:text-yellow-300">Agent Dashboard</a>
        </div>
      </nav>

      <section className="text-center py-24 px-6">
        <h2 className="text-4xl font-bold text-blue-900 mb-4">
          Book Your Bus Ticket Easily
        </h2>

        <p className="text-gray-600 text-lg mb-8">
          Travel safely and comfortably across Rwanda.
          Find your route and book your seat online.
        </p>

        <a
          href="/routes"
          className="inline-block bg-blue-700 text-white px-8 py-3 rounded-lg hover:bg-blue-800"
        >
          Find Bus Tickets
        </a>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h3 className="text-2xl font-bold text-center mb-8">
          Our Services
        </h3>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <h4 className="font-bold text-xl mb-3">View Bus Routes</h4>
            <p className="text-gray-600">
              Find available buses and destinations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h4 className="font-bold text-xl mb-3">Choose Your Seat</h4>
            <p className="text-gray-600">
              Select your preferred seat before booking.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h4 className="font-bold text-xl mb-3">Book Tickets</h4>
            <p className="text-gray-600">
              Make bookings and view your ticket details.
            </p>
          </div>
        </div>
      </section>

      <footer className="bg-blue-900 text-white text-center p-5">
        © 2026 Rwanda Bus Booking System. All rights reserved.
      </footer>
    </main>
  );
}
