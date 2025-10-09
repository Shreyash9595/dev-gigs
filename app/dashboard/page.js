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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ razorpayid, razorpaysecret }),
    });
    const data = await response.json();
    if(data.success) {
      alert('Payment details saved successfully!');
    } else {
      alert('Failed to save payment details.');
    }
  };

  const handlePay = async (gigId) => {
    // 1. Create the Order
    const response = await fetch('/api/razorpay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gigId }),
    });

    const data = await response.json();
    if (!data.success) {
      alert(`Failed to create payment order: ${data.message || 'Please try again.'}`);
      return;
    }
    const { order, key_id } = data;

    // 2. Open Razorpay Checkout
    const options = {
      key: key_id,
      amount: order.amount,
      currency: "INR",
      name: "Dev Gigs",
      description: `Payment for Gig`,
      order_id: order.id,
      handler: async function (response) {
        // 3. Verify the Payment
        const verifyResponse = await fetch('/api/razorpay', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const verifyData = await verifyResponse.json();
        if (verifyData.success) {
          alert("Payment successful and verified!");
          router.refresh(); // Refresh dashboard to show 'completed' status
        } else {
          alert("Payment verification failed.");
        }
      },
      theme: {
        color: "#3399cc"
      }
    };
    const rzp1 = new window.Razorpay(options);
    rzp1.open();
  };

  if (status === "loading") {
    return <p className="text-center p-10">Loading...</p>;
  }

  if (status === "authenticated") {
    return (
      <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
        <h2 className="text-xl mb-8">Welcome, {session.user.name}!</h2>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h3 className="text-lg font-semibold mb-4">Your Payment Details</h3>
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div>
              <label htmlFor="razorpayid" className="block text-sm font-medium text-gray-700">Razorpay Key ID</label>
              <input type="text" id="razorpayid" value={razorpayid} onChange={(e) => setRazorpayid(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" placeholder="rzp_test_..." />
            </div>
            <div>
              <label htmlFor="razorpaysecret" className="block text-sm font-medium text-gray-700">Razorpay Key Secret</label>
              <input type="text" id="razorpaysecret" value={razorpaysecret} onChange={(e) => setRazorpaysecret(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" placeholder="Your secret key" />
            </div>
            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Save Payment Details
            </button>
          </form>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Your Gigs:</h3>
          {loadingGigs ? ( <p>Loading your gigs...</p> ) 
          : gigs.length > 0 ? (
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
                    <button onClick={() => handlePay(gig._id)} className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600">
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