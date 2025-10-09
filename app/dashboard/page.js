"use client"
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [gigs, setGigs] = useState([]);
  const [loadingGigs, setLoadingGigs] = useState(true);

  // State for the payment form
  const [razorpayid, setRazorpayid] = useState("");
  const [razorpaysecret, setRazorpaysecret] = useState("");

  // Effect for authentication check
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push('/api/auth/signin');
    }
  }, [status, router]);

  // Effect for data fetching
  useEffect(() => {
    const fetchGigs = async () => {
      if (status === "authenticated") {
        try {
          setLoadingGigs(true);
          const response = await fetch('/api/dashboard');
          const data = await response.json();
          if (data.success) {
            setGigs(data.gigs);
          }
        } catch (error) {
          console.error("Failed to fetch gigs:", error);
        } finally {
          setLoadingGigs(false);
        }
      }
    };
    fetchGigs();
  }, [status]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch('/api/payment-details', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ razorpayid, razorpaysecret }),
    });
    const data = await response.json();
    if(data.success) {
      alert('Payment details saved successfully!');
    } else {
      alert('Failed to save payment details.');
    }
  };

  if (status === "loading") {
    return <p className="text-center p-10">Loading...</p>;
  }

  if (status === "authenticated") {
    return (
      <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
        <h2 className="text-xl mb-8">Welcome, {session.user.name}!</h2>

        {/* Payment Details Form */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h3 className="text-lg font-semibold mb-4">Your Payment Details</h3>
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div>
              <label htmlFor="razorpayid" className="block text-sm font-medium text-gray-700">Razorpay Key ID</label>
              <input
                type="text"
                id="razorpayid"
                value={razorpayid}
                onChange={(e) => setRazorpayid(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                placeholder="rzp_test_..."
              />
            </div>
            <div>
              <label htmlFor="razorpaysecret" className="block text-sm font-medium text-gray-700">Razorpay Key Secret</label>
              <input
                type="text"
                id="razorpaysecret"
                value={razorpaysecret}
                onChange={(e) => setRazorpaysecret(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                placeholder="Your secret key"
              />
            </div>
            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Save Payment Details
            </button>
          </form>
        </div>

        {/* Your Gigs List */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Your Gigs:</h3>
          {loadingGigs ? ( <p>Loading your gigs...</p> ) 
          : gigs.length > 0 ? (
            <div className="space-y-4">
              {gigs.map((gig) => (
                <div key={gig._id} className="border rounded-lg p-4 flex justify-between items-center">
                  <Link href={`/gigs/${gig._id}`}>
                    <span className="text-blue-600 hover:underline font-semibold">{gig.title}</span>
                  </Link>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${gig.status === 'open' ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'}`}>
                    {gig.status}
                  </span>
                </div>
              ))}
            </div>
          ) : ( <p>You have not posted any gigs yet.</p> )}
        </div>
      </div>
    );
  }

  return null;
}