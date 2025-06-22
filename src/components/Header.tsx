import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button";
import { LogOut, Sun, Moon } from "lucide-react";
import { supabase } from "../config/supabase";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "./ThemeProvider";

export default function Header() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { theme, setTheme } = useTheme();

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

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky-header">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          <Link to="/">ManageBS</Link>
        </h1>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-full"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          {!user && !loading && (<>
            <Link to="/login">
              <Button variant="ghost" className="btn-outline">Login</Button>
            </Link>
            <Link to="/register">
              <Button>Open an account</Button>
            </Link>
          </>)}
          {user && !loading && (
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="flex items-center gap-2 btn-outline"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}