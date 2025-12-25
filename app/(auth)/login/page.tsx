"use client";
import { useState } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const [form, setForm] = useState({
    clubname: "",
    password: "",
  });
  const { login, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(form.clubname, form.password);
    if (!success) {
      alert("Login failed");
    } else {
      router.replace("/");
    }
  };

  return (
    <>
      <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">
        Club Login
      </h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          name="clubname"
          value={form.clubname}
          onChange={handleChange}
          placeholder="Club Name"
          required
          className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
        />
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Password"
          required
          className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-all"
        >
          Login
        </button>
      </form>
    </>
  );
}
