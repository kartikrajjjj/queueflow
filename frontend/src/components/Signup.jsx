
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import http from "../utils/http";

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullname: "",
    email: "",
    mobile: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      await http.post("/api/auth/signup", form);

      alert("Account created successfully. Please login.");
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-white p-8 shadow-md"
      >
        <h1 className="mb-2 text-3xl font-bold text-center">
          Create Account
        </h1>

        <p className="mb-6 text-center text-gray-500">
          Sign up to get started with QueueFlow
        </p>

        {error && (
          <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <label className="mb-1 block">Full name</label>
        <input
          name="fullname"
          value={form.fullname}
          onChange={handleChange}
          placeholder="Enter your full name"
          className="mb-4 w-full rounded border p-3"
          required
        />

        <label className="mb-1 block">Email</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter your email"
          className="mb-4 w-full rounded border p-3"
          required
        />

        <label className="mb-1 block">Mobile number</label>
        <input
          name="mobile"
          type="tel"
          value={form.mobile}
          onChange={handleChange}
          placeholder="Enter your mobile number"
          className="mb-4 w-full rounded border p-3"
          required
        />

        <label className="mb-1 block">Password</label>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 6 characters"
          className="mb-6 w-full rounded border p-3"
          minLength={6}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="mt-5 text-center text-sm">
          Already have an account?{" "}
          <Link to="/" className="font-semibold text-blue-600">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
