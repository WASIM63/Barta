import useAuthUser from "../hooks/useAuthUser";
import { useLocation, Link } from "react-router-dom";
import { ShipWheel, BellIcon, LogOutIcon } from "lucide-react";
import useLogOut from "../hooks/useLogOut";
import { axiosInstance } from "../lib/axios";

const getProfileImageSrc = (profilePicture) => {
  if (!profilePicture) return "/default-avatar.jpg";
  if (profilePicture.startsWith("http")) return profilePicture;
  if (profilePicture.startsWith("/uploads")) {
    const baseUrl =
      axiosInstance.defaults.baseURL?.replace(/\/api\/?$/, "") || "";
    return `${baseUrl}${profilePicture}`;
  }
  return profilePicture;
};

const Navbar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const isChatPage = location.pathname.startsWith("/chat");
  const { logoutMutation } = useLogOut();

  return (
    <nav className="bg-base-100 shadow-md border-b border-base-300 sticky top-0 z-50 h-16 flex items-center">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-full">
          
          {/* Left Side - Logo (only on chat page) */}
          {isChatPage ? (
            <Link to="/" className="flex items-center gap-2 group">
              <ShipWheel className="size-9 text-primary transition-transform duration-300 group-hover:rotate-12" />
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                Barta
              </span>
            </Link>
          ) : (
            <div /> // keeps spacing consistent if logo is hidden
          )}

          {/* Right Side */}
          <div className="flex items-center gap-4">

            {/* Avatar */}
            <Link
              to="/onboarding?edit=1"
              className="avatar hover:scale-105 transition"
              aria-label="Edit profile"
            >
              <div className="w-9 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                <img
                  src={getProfileImageSrc(authUser?.profilePicture)}
                  alt="User Avatar"
                  className="object-cover"
                />
              </div>
            </Link>

            {/* Logout */}
            <button
              className="btn btn-ghost btn-circle hover:bg-error/10 hover:scale-110 transition"
              onClick={logoutMutation}
            >
              <LogOutIcon className="size-6 text-base-content opacity-70 hover:opacity-100 transition" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
