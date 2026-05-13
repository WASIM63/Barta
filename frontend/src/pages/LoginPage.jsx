import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ShipWheelIcon, LockIcon, MailIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../lib/api";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    mutate: loginMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data);
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      toast.success("Login successful!");
      const isOnboarded = data?.user?.isOnboarded;
      navigate(isOnboarded ? "/" : "/onboarding");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Login failed");
    },
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation(formData);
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

          <h2 className="card-title justify-center">Login to Your Account</h2>
          <p className="text-sm opacity-70 mb-4">
            Join Streamify and start your language learning adventure!
          </p>

          {/* error message */}
          {error && (
            <div className="alert alert-error shadow-lg mb-4">
              <div className="flex-1">
                <label>Error: {error.response.data.message}</label>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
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
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="grow"
                  required
                />
              </label>
            </div>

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
                  onChange={handleChange}
                  placeholder="********"
                  className="grow"
                  required
                />
              </label>
              <span className="text-xs opacity-70 mt-1">
                Your password must be at least 6 characters long.
              </span>
            </div>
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
            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={isPending}
            >
              {isPending ? "Logging in..." : "Login"}
            </button>
          </form>
          <p className="mt-4 text-sm text-center text-base-content/70">
            Don't have an account?{" "}
            <Link to="/signup" className="link link-primary">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
