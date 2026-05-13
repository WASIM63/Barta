import React from "react";
import useAuthUser from "../hooks/useAuthUser";
import { Link, useLocation } from "react-router-dom";
import { BellIcon, HomeIcon, ShipWheel, UsersIcon } from "lucide-react";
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

const Sidebar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const currentPath = location.pathname;

  return (
		<aside className="w-[220px] bg-base-200 border-r border-base-300 hidden lg:flex flex-col h-screen sticky top-0 shadow-md">
			{/* Logo */}
			<div className="p-5 border-b border-base-300">
				<Link to="/" className="flex items-center gap-2.5 group">
					<ShipWheel className="size-9 text-primary transition-transform duration-300 group-hover:rotate-12 " />
					<span className="text-3xl font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
						Barta
					</span>
				</Link>
			</div>

			{/* Navigation */}
			<nav className="flex-1 p-4 space-y-1">
				<Link
					to="/"
					className={`btn btn-ghost justify-start w-full gap-3 px-3 normal-case transition-all ${
						currentPath === "/"
							? "bg-primary text-primary-content shadow-sm"
							: ""
					}`}
				>
					<HomeIcon className="size-5 text-base-content opacity-70 group-hover:opacity-100 transition-opacity" />
					<span>Home</span>
				</Link>

				<Link
					to="/friends"
					className={`btn btn-ghost justify-start w-full gap-3 px-3 normal-case transition-all ${
						currentPath === "/friends"
							? "bg-primary text-primary-content shadow-sm"
							: ""
					}`}
				>
					<UsersIcon className="size-5 text-base-content opacity-70 group-hover:opacity-100 transition-opacity" />
					<span>Friends</span>
				</Link>

				<Link
					to="/notifications"
					className={`btn btn-ghost justify-start w-full gap-3 px-3 normal-case transition-all ${
						currentPath === "/notifications"
							? "bg-primary text-primary-content shadow-sm"
							: ""
					}`}
				>
					<BellIcon className="size-5 text-base-content opacity-70 group-hover:opacity-100 transition-opacity" />
					<span>Notifications</span>
				</Link>
			</nav>

			{/* User Profile */}
			<Link
				to="/onboarding?edit=1"
				className="p-4 border-t border-base-300 bg-base-100 block hover:bg-base-200 transition"
				aria-label="Edit profile"
			>
				<div className="flex items-center gap-3">
					<div className="avatar">
						<div className="w-10 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
							<img
								src={getProfileImageSrc(authUser?.profilePicture)}
								alt={authUser?.fullName}
								className="w-10 h-10 rounded-full object-cover"
							/>
						</div>
					</div>
					<div className="flex flex-col">
						<p className="font-semibold text-sm truncate">
							{authUser?.fullName}
						</p>
						<p className="text-xs text-success flex items-center gap-1">
							<span className="size-2 rounded-full bg-success inline-block"></span>
							Online
						</p>
					</div>
				</div>
			</Link>
		</aside>
  );
};

export default Sidebar;
