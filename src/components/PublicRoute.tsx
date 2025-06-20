import React from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"
import { LoadingPage } from "./LoadingPage"

interface PublicRouteProps {
  children: React.ReactNode;
}

export function PublicRoute({ children }: PublicRouteProps) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingPage />;
  }

  return !user ? <>{children}</> : <Navigate to="/dashboard" />;
}