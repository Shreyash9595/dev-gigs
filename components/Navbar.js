"use client";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();
  return (
    <nav className="bg-gray-800 text-white flex justify-between items-center px-4 h-16">
      <div className="font-bold text-lg">DevGigs</div>
      <div>
        {session ? (
          <>
            <span>Welcome, {session.user.name}</span>
            <button onClick={() => signOut()} className="bg-red-500 text-white px-4 py-2 rounded-md ml-4">
              Logout
            </button>
          </>
        ) : (
          <button onClick={() => signIn("github")} className="bg-blue-500 text-white px-4 py-2 rounded-md">
            Login with GitHub
          </button>
        )}
      </div>
    </nav>
  );
}