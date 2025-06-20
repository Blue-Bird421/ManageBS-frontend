import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button";
import { LogOut } from "lucide-react";
import { supabase } from "../config/supabase";
import { useAuth } from "../hooks/useAuth";

export default function Header() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // useEffect(() => {
  //   supabase.auth.getUser().then(({ data }) => setUser(data.user));
  //   const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
  //     setUser(session?.user ?? null);
  //   });
  //   return () => { listener?.subscription.unsubscribe(); };
  // }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    // setUser(null);
    navigate("/");
  };

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          <Link to="/">ManageBS</Link>
        </h1>
        {!loading && (
          <div className="flex items-center gap-4">
            {!user && (<>
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button>Open an account</Button>
              </Link>
            </>)}
            {user && (
              <Button
              variant="ghost"
              onClick={handleLogout}
              className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}