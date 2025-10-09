"use client"
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function GigDetailPage() {
  const params = useParams();
  const { id } = params;
  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGig = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await fetch(`/api/gigs/${id}`);
        const data = await response.json();
        if (data.success) {
          setGig(data.gig);
        }
      } catch (error) {
        console.error("Failed to fetch gig:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGig();
  }, [id]); // Re-run if the id changes

  if (loading) {
    return <p className="text-center p-10">Loading...</p>;
  }

  if (!gig) {
    return <p className="text-center p-10">Gig not found.</p>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold mb-4">{gig.title}</h1>
        <p className="text-gray-500 mb-6">
          Posted by: <span className="font-semibold">{gig.postedBy?.username || 'Unknown'}</span>
        </p>
        <p className="text-lg text-gray-800 mb-6">{gig.description}</p>
        <div className="text-3xl font-bold text-indigo-600">
          ₹{gig.price}
        </div>
      </div>
    </div>
  );
}