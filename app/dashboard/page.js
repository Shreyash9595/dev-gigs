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

  // Effect for authentication check
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push('/api/auth/signin');
    }
  }, [status, router]);

  // Effect for data fetching, runs only when authenticated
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
  }, [status]); // Dependency array includes status

  if (status === "loading") {
    return <p className="text-center p-10">Loading...</p>;
  }

  if (status === "authenticated") {
    return (
      <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
        <h2 className="text-xl mb-4">Welcome, {session.user.name}!</h2>
        <div>
          <h3 className="text-lg font-semibold mb-4">Your Gigs:</h3>
          {loadingGigs ? (
            <p>Loading your gigs...</p>
          ) : gigs.length > 0 ? (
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
          ) : (
            <p>You have not posted any gigs yet.</p>
          )}
        </div>
      </div>
    );
  }

  return null;
}