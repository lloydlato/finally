import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user profile from "users" table with role
  const fetchUserProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select(`
          *,
          roles(name)
        `)
        .eq("id", userId)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        return null;
      }

      if (data) {
        setProfile(data);
        return data;
      }
    } catch (error) {
      console.error("Error in fetchUserProfile:", error);
    }
    return null;
  };

  // Sign out function
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setSession(null);
      setProfile(null);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Update profile function
  const updateProfile = async (updates) => {
    if (!profile) return;
    
    try {
      const { error } = await supabase
        .from("users")
        .update(updates)
        .eq("id", profile.id);

      if (error) throw error;
      
      // Refresh profile
      await fetchUserProfile(profile.id);
      return true;
    } catch (error) {
      console.error("Error updating profile:", error);
      return false;
    }
  };

  // Load session on refresh
  useEffect(() => {
    const loadSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        setSession(data.session || null);

        if (data.session?.user) {
          await fetchUserProfile(data.session.user.id);
        }
      } catch (error) {
        console.error("Error loading session:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadSession();

    // Auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session || null);

        if (event === 'SIGNED_IN' && session?.user) {
          try {
            const profileData = await fetchUserProfile(session.user.id);
            if (!profileData) {
              // Create profile if it doesn't exist
              const { error } = await supabase
                .from("users")
                .insert({
                  id: session.user.id,
                  full_name: session.user.email?.split('@')[0] || 'User',
                  email: session.user.email,
                  role_id: 2 // Default to Driver
                });
              
              if (!error) {
                await fetchUserProfile(session.user.id);
              }
            }
          } catch (error) {
            console.error("Error handling SIGNED_IN:", error);
          }
        } else if (event === 'SIGNED_OUT') {
          setProfile(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        loading,
        signOut,
        updateProfile,
        refreshProfile: () => session?.user && fetchUserProfile(session.user.id),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};