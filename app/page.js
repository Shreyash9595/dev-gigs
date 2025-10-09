"use client"
import { useState, useEffect } from 'react';
import Link from 'next/link'; // Import the Link component

export default function Home() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGigs = async () => {
      try {
        const response = await fetch('/api/gigs');
        const data = await response.json();
        if (data.success) {
          setGigs(data.gigs);
        }
      } catch (error) {
        console.error("Failed to fetch gigs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGigs();
  }, []);

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Available Gigs</h1>
      {loading ? (
        <p className="text-center">Loading gigs...</p>
      ) : gigs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gigs.map((gig) => (
            // Wrap the card in a Link component
            <Link key={gig._id} href={`/gigs/${gig._id}`}>
              <div className="border rounded-lg p-6 shadow-lg bg-white h-full cursor-pointer hover:shadow-xl transition-shadow">
                <h2 className="text-2xl font-bold mb-2">{gig.title}</h2>
                <p className="text-gray-700 mb-4">{gig.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-indigo-600">₹{gig.price}</span>
                  <span className="text-sm text-gray-500">posted by: {gig.postedBy?.username || 'Unknown'}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-center">No gigs available at the moment. Why not create one?</p>
      )}
    </div>
  );
}