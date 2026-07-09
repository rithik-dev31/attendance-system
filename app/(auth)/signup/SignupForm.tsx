"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";


export default function SignupForm() {

    const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");

    const handleSignup = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    alert(error.message);
    return;
  }

  if (!data.user) {
    alert("Signup failed");
    return;
  }

  const { error: insertError } = await supabase
    .from("users")
    .insert({
      id: data.user.id,
      name: name,
      email: email,
      role: role,
    });

  if (insertError) {
    alert(insertError.message);
    return;
  }

  if (data.user) {
  const { error: profileError } = await supabase
    .from("users")
    .insert({
      id: data.user.id,
      name: name,
      email: email,
      role: role,
    });

  if (profileError) {
    alert(profileError.message);
    return;
  }
}

alert("Signup Successful");
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-center text-3xl font-bold">
          Student Attendance System
        </h1>

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border p-3"
          />

          <input
            type="email"
            placeholder="College Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border p-3"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border p-3"
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded border p-3"
          >
            <option value="">Select Role</option>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
          </select>

          <button
            type="submit"
            className="w-full rounded bg-blue-600 p-3 text-white"
          >
            Create Account
          </button>
        </form>
      </div>
    </div>
  );
}