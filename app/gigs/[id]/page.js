"use client"
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation'; // Import useRouter
import { useSession } from 'next-auth/react';

export default function GigDetailPage() {
  const params = useParams();
  const { id } = params;
  const router = useRouter(); // Initialize the router
  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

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
  }, [id]);

  const handleClaim = async () => {
    const response = await fetch(`/api/gigs/${id}/claim`, {
      method: 'POST',
    });
    const data = await response.json();
    if (data.success) {
      alert("Gig claimed successfully!");
      router.refresh(); // Refresh the page to show the updated status
    } else {
      alert(`Failed to claim gig: ${data.message || 'Please try again.'}`);
    }
  };

  if (loading) {
    return <p className="text-center p-10">Loading...</p>;
  }

  if (!gig) {
    return <p className="text-center p-10">Gig not found.</p>;
  }

  const canClaim = session && gig.status === 'open' && session.user.name !== gig.postedBy.username;

  return (
    <div className="container mx-auto p-8">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold mb-4">{gig.title}</h1>
        <p className="text-gray-500 mb-6">
          Posted by: <span className="font-semibold">{gig.postedBy?.username || 'Unknown'}</span>
        </p>
        <p className="text-lg text-gray-800 mb-6">{gig.description}</p>
        <div className="flex justify-between items-center">
          <span className="text-3xl font-bold text-indigo-600">
            ₹{gig.price}
          </span>
          {canClaim && (
            <button 
              onClick={handleClaim}
              className="bg-green-500 text-white font-bold py-2 px-4 rounded hover:bg-green-600"
            >
              Claim this Gig
            </button>
          )}
          {/* Show a disabled button if the gig is already claimed */}
          {gig.status === 'claimed' && (
              <button className="bg-gray-400 text-white font-bold py-2 px-4 rounded cursor-not-allowed" disabled>
                  Gig Claimed
              </button>
          )}
        </div>
      </div>
    </div>
  );
}