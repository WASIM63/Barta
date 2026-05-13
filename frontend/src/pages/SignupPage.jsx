import { useState } from "react";
import { Link } from "react-router-dom";
import { ShipWheelIcon, UserIcon, MailIcon, LockIcon } from "lucide-react";
import useSignUp from "../hooks/useSignUp.js";

export default function SignupPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const { signUpMutation, isPending, error } = useSignUp();

  const handleSubmit = (e) => {
    e.preventDefault();
    signUpMutation(formData);
    console.log("Form Data:", formData);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-base-200 p-4"
      data-theme="forest"
    >
      <div className="card w-full max-w-md shadow-2xl bg-base-100">
        <div className="card-body">
          {/* Brand Header */}
          <div className="flex items-center gap-2 mb-4">
            <ShipWheelIcon className="size-9 text-primary" />
            <span className="text-3xl font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              Streamify
            </span>
          </div>
          <h2 className="card-title">Create an Account</h2>
          <p className="text-sm opacity-70 mb-4">
            Join Streamify and start your language learning adventure!
          </p>
          {/* error message */}
          {error && (
            <div className="alert alert-error shadow-lg mb-4">
              <div className="flex-1">
                <label>
                  Error: {error?.response?.data?.message || error.message}
                </label>
              </div>
            </div>
          )}
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Full Name</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 focus-within:ring-2 focus-within:ring-primary rounded-xl">
                <UserIcon className="w-5 h-5 opacity-70" />
                <input
                  type="text"
                  name="fullname"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="John Doe"
                  className="grow"
                  required
                />
              </label>
            </div>
            {/* Email */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Email</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 focus-within:ring-2 focus-within:ring-primary rounded-xl">
                <MailIcon className="w-5 h-5 opacity-70" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="you@example.com"
                  className="grow"
                  required
                />
              </label>
            </div>
            {/* Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Password</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 focus-within:ring-2 focus-within:ring-primary rounded-xl">
                <LockIcon className="w-5 h-5 opacity-70" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="********"
                  className="grow"
                  required
                />
              </label>
              <span className="text-xs opacity-70 mt-1">
                Your password must be at least 6 characters long.
              </span>
            </div>
            {/* Terms */}
            <div className="form-control">
              <label className="label cursor-pointer">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary"
                  required
                />
                <span className="label-text ml-2">
                  I agree to the terms and conditions
                </span>
              </label>
            </div>
            {/* Submit */}
            <button type="submit" className="btn btn-primary w-full">
              {isPending ? "Signing up..." : "Create Account"}
            </button>
          </form>
          {/* Footer */}
          <p className="mt-4 text-sm text-center text-base-content/70">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
