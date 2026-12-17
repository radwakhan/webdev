import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  ArrowUpRight,
  Plus,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Package,
  ArrowDownLeft,
  ArrowUpRight as IncomingIcon
} from "lucide-react";

import { logoutStudent } from "../services/authService";

function DashboardNavbar() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const handleLogout = () => {
    logoutStudent();
    navigate("/login");
  };

  const links = [
    { name: "Home", path: "/dashboard" },
    { name: "Explore", path: "/marketplace" },
    { name: "My Listings", path: "/my-listings" },
    { name: "My Requests", path: "/my-requests" },
    { name: "Incoming", path: "/incoming-requests" }
  ];

  const navStyle = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-st-accent"
        : "text-st-muted hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-st-border bg-st-background">

      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 lg:px-10">

        {/* Brand */}

        <Link
          to="/dashboard"
          className="flex items-center gap-2"
        >
          <div className="flex h-9 w-9 items-center justify-center bg-st-accent text-black">
            <ArrowUpRight size={25} strokeWidth={3} />
          </div>

          <span className="font-heading text-xl font-bold tracking-tight">
            SHARE<span className="text-st-accent">TANTRA.</span>
          </span>
        </Link>

        {/* Desktop navigation */}

        <nav className="hidden items-center gap-7 xl:flex">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={navStyle}
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Right section */}

        <div className="flex items-center gap-4">

          <Link
            to="/list-item"
            className="hidden items-center gap-2 rounded-md bg-st-accent px-4 py-3 text-sm font-bold text-black hover:bg-[#ff855a] sm:flex"
          >
            <Plus size={17} />
            List an item
          </Link>

          {/* Profile dropdown */}

          <div className="relative hidden xl:block">

            <button
              onClick={() => setProfileOpen(!profileOpen)}
              aria-expanded={profileOpen}
              className="flex items-center gap-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-st-border bg-st-surface font-bold text-st-accent">
                {(user.name || "S").charAt(0).toUpperCase()}
              </div>

              <ChevronDown
                size={15}
                className="text-st-muted"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-14 w-72 rounded-md border border-st-border bg-st-surface p-4 shadow-xl">

                <p className="font-semibold">
                  {user.name || "Student"}
                </p>

                <p className="mt-1 break-all text-xs text-st-muted">
                  {user.email}
                </p>

                <div className="my-4 border-t border-st-border" />

                <Link
                  to="/my-listings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 py-3 text-sm text-st-muted hover:text-white"
                >
                  <Package size={17} />
                  My Listings
                </Link>

                <Link
                  to="/my-requests"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 py-3 text-sm text-st-muted hover:text-white"
                >
                  <ArrowDownLeft size={17} />
                  My Requests
                </Link>

                <Link
                  to="/incoming-requests"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 py-3 text-sm text-st-muted hover:text-white"
                >
                  <IncomingIcon size={17} />
                  Incoming Requests
                </Link>

                <div className="my-3 border-t border-st-border" />

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 py-2 text-sm text-red-400"
                >
                  <LogOut size={17} />
                  Logout
                </button>

              </div>
            )}

          </div>

          {/* Mobile menu button */}

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            className="xl:hidden"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

        </div>
      </div>

      {/* Mobile navigation */}

      {menuOpen && (
        <nav className="space-y-5 border-t border-st-border bg-st-surface p-6 xl:hidden">

          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setMenuOpen(false)}
              className={`block ${navStyle({
                isActive: window.location.pathname === link.path
              })}`}
            >
              {link.name}
            </NavLink>
          ))}

          <Link
            to="/list-item"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 text-st-accent"
          >
            <Plus size={18} />
            List an item
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>

        </nav>
      )}

    </header>
  );
}

export default DashboardNavbar;