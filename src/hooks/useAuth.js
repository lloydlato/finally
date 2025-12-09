// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load session on refresh
  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session || null);

      if (data.session?.user) {
        await fetchUserProfile(data.session.user.id);
      }

      setLoading(false);
    };
    loadSession();

    // Auth state change listener
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);

        if (session?.user) {
          await fetchUserProfile(session.user.id);
        } else {
          setProfile(null);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // Fetch user profile from "users" table
  const fetchUserProfile = async (uid) => {
    const { data, error } = await supabase
      .from("users")
      .select("*, roles(name)")
      .eq("id", uid)
      .single();

    if (!error && data) {
      setProfile(data);
      localStorage.setItem("userRole", data.roles?.name);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        loading,
        refreshProfile: fetchUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
