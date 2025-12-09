import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { supabase } from "../lib/supabaseClient";

export default function Profile() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      toast.error("Failed to load user.");
      return;
    }

    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error) {
      toast.error("No profile found.");
      return;
    }

    setProfile(data);
  }

  return (
    <div>
      <h1>Your Profile</h1>
      {profile ? (
        <div>
          <p><b>Name:</b> {profile.name}</p>
          <p><b>Address:</b> {profile.address}</p>
          <p><b>License:</b> {profile.license_number}</p>
        </div>
      ) : (
        <p>Loading profile...</p>
      )}
    </div>
  );
}
