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

  // Effect for authentication and data fetching
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push('/api/auth/signin');
    } else if (status === "authenticated") {
      const fetchUserGigs = async () => {
        setLoadingGigs(true);
        const response = await fetch('/api/dashboard');
        const data = await response.json();
        if (data.success) {
          setGigs(data.gigs);
        }
        setLoadingGigs(false);
      };
      fetchUserGigs();
    }
  }, [status, router]);

  // This is our simulation logic
  const handleSimulatePayment = async (gigId) => {
    const response = await fetch(`/api/paypal/capture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderID: 'SIMULATED_ORDER', gigId: gigId }),
    });
    const responseData = await response.json();
    if (responseData.success) {
        alert("Payment SIMULATED successfully!");
        router.refresh(); // Refresh the page to show the 'completed' status
    } else {
        alert("Simulation failed.");
    }
  };


  if (status === "loading" || (status === "authenticated" && loadingGigs)) {
    return <p className="text-center p-10">Loading Dashboard...</p>;
  }

  if (status === "authenticated") {
    return (
      <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
        <h2 className="text-xl mb-8">Welcome, {session.user.name}!</h2>

        <div>
          <h3 className="text-lg font-semibold mb-4">Your Gigs:</h3>
          {gigs.length > 0 ? (
            <div className="space-y-4">
              {gigs.map((gig) => (
                <div key={gig._id} className="border rounded-lg p-4 flex justify-between items-center">
                  <div>
                    <Link href={`/gigs/${gig._id}`}>
                      <span className="text-blue-600 hover:underline font-semibold">{gig.title}</span>
                    </Link>
                    <span className={`ml-4 px-2 py-1 text-xs font-semibold rounded-full 
                      ${gig.status === 'open' ? 'bg-green-200 text-green-800' : ''}
                      ${gig.status === 'claimed' ? 'bg-yellow-200 text-yellow-800' : ''}
                      ${gig.status === 'completed' ? 'bg-blue-200 text-blue-800' : ''}
                    `}>
                      {gig.status}
                    </span>
                  </div>
                  {gig.status === 'claimed' && (
                    <button 
                        onClick={() => handleSimulatePayment(gig._id)}
                        className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600"
                    >
                        Complete & Pay
                    </button>
                  )}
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

