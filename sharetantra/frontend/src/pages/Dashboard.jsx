import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  Search,
  Plus,
  Package,
  BookOpen,
  Laptop,
  Dumbbell,
  Pencil,
  LayoutGrid,
  ShieldCheck,
  MapPin,
  Music,
  X
} from "lucide-react";

import DashboardNavbar from "../components/DashboardNavbar";
import { apiRequest } from "../services/api";

const IMAGE_BASE_URL = "http://localhost:5000";

const categoryIcons = {
  books: BookOpen,
  electronics: Laptop,
  sports: Dumbbell,
  stationery: Pencil,
  music: Music,
  other: Package,
  others: Package
};

const quickActions = [
  {
    title: "My Listings",
    description: "Manage your shared items",
    path: "/my-listings",
    icon: Package
  },
  {
    title: "My Requests",
    description: "Track your borrowing activity",
    path: "/my-requests",
    icon: ArrowDownLeft
  },
  {
    title: "Incoming Requests",
    description: "Manage borrowing requests",
    path: "/incoming-requests",
    icon: ArrowUpRight
  }
];

function ProductCard({ item }) {
  const [imageError, setImageError] = useState(false);

  const CategoryIcon =
    categoryIcons[item.category?.toLowerCase()] || Package;

  return (
    <Link
      to={`/items/${item.id}`}
      className="group overflow-hidden rounded-lg border border-st-border bg-st-surface transition-all duration-300 hover:-translate-y-1 hover:border-st-accent/60"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#202020]">

        {item.image_url && !imageError ? (
          <img
            src={`${IMAGE_BASE_URL}${item.image_url}`}
            alt={item.title}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3">

            <CategoryIcon
              size={48}
              strokeWidth={1}
              className="text-[#666]"
            />

            <span className="text-[10px] uppercase tracking-[0.2em] text-[#777]">
              No image uploaded
            </span>

          </div>
        )}

        <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-md bg-[#101010] text-white transition-colors group-hover:bg-[#ff855a] group-hover:text-black">

          <ArrowUpRight size={18} />

        </div>

      </div>

      <div className="p-4">

        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-st-muted">
          {item.category || "Other"}
        </p>

        <h3 className="mt-2 truncate text-lg font-semibold capitalize text-st-text">
          {item.title}
        </h3>

        <div className="mt-2 flex items-center gap-2 text-xs text-st-muted">

          <MapPin size={13} />

          <span className="truncate">
            {item.pickup_location || "KIET Campus"}
          </span>

        </div>

        <div className="mt-4 flex items-center justify-between border-t border-st-border pt-4">

          <div>
            <span className="font-heading text-xl font-bold text-st-accent">

              {Number(item.price_per_day) === 0
                ? "Free"
                : `₹${Number(item.price_per_day)}`}

            </span>

            {Number(item.price_per_day) > 0 && (
              <span className="ml-1 text-xs text-st-muted">
                / day
              </span>
            )}
          </div>

          <ArrowRight
            size={17}
            className="text-st-muted group-hover:text-st-accent"
          />

        </div>

      </div>
    </Link>
  );
}

function Dashboard() {

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All items");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchItems = async () => {

    setLoading(true);
    setError("");

    try {

      const data = await apiRequest("/items");

      setItems(data.items || []);

    } catch (err) {

      setError(err.message || "Unable to load items.");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchItems();
  }, []);

  const categories = [
    "All items",
    ...new Set(
      items
        .map((item) => item.category?.trim().toLowerCase())
        .filter(Boolean)
    )
  ];

  const filteredItems = items.filter((item) => {

    const matchesSearch = [
      item.title,
      item.description,
      item.category,
      item.pickup_location
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCategory =
      category === "All items" ||
      item.category?.trim().toLowerCase() === category;

    return matchesSearch && matchesCategory;

  });

  const displayedItems = filteredItems.slice(0, 8);

  const firstName =
    user.name?.trim().split(" ")[0] || "Student";

  return (

    <div className="min-h-screen bg-st-background text-st-text">

      <DashboardNavbar />

      <main className="mx-auto max-w-[1440px] px-5 lg:px-10">

        {/* Welcome strip */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-st-border py-3">

          <p className="text-sm text-st-muted">
            Welcome back,
            <span className="ml-1 font-semibold text-white">
              {firstName}
            </span>
          </p>

          <div className="flex items-center gap-2 text-[11px] tracking-wide text-st-muted">

            <ShieldCheck
              size={15}
              className="text-st-accent"
            />

            KIET STUDENT COMMUNITY

          </div>

        </div>

        {/* Compact hero */}

        <section className="relative overflow-hidden border-b border-st-border py-10 md:py-14">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-20 lg:block"
            style={{
              backgroundImage:
                "linear-gradient(#444 1px, transparent 1px), linear-gradient(90deg, #444 1px, transparent 1px)",
              backgroundSize: "35px 35px",
              maskImage:
                "linear-gradient(to right, transparent, black)"
            }}
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.5fr_0.5fr]">

            <div>

              <div className="mb-5 flex items-center gap-3">

                <span className="h-[2px] w-7 bg-st-accent" />

                <p className="text-[10px] font-semibold tracking-[0.22em] text-st-accent">
                  THE CAMPUS SHARING NETWORK
                </p>

              </div>

              <h1 className="font-heading text-[clamp(2.5rem,5.5vw,5rem)] font-bold leading-[0.98] tracking-[-0.06em]">

                BORROW MORE.

                <br />

                <span className="text-st-accent">
                  BUY LESS.
                </span>

              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-st-muted md:text-base">

                Access what you need without buying everything.
                Borrow, lend and share within your campus community.

              </p>

              <div className="mt-6 flex flex-wrap gap-3">

                <Link
                  to="/marketplace"
                  className="flex items-center gap-4 rounded-md bg-st-accent px-5 py-3 text-sm font-bold text-black hover:bg-[#ff855a]"
                >

                  Explore Marketplace

                  <ArrowUpRight size={18} />

                </Link>

                <Link
                  to="/list-item"
                  className="flex items-center gap-2 rounded-md border border-[#444] px-5 py-3 text-sm font-semibold hover:border-st-accent hover:text-st-accent"
                >

                  <Plus size={18} />

                  List an item

                </Link>

              </div>

            </div>

            {/* Industrial brand panel */}

            <div className="relative hidden h-[240px] items-center justify-center border border-st-border lg:flex">

              <div className="absolute inset-4 border border-st-border" />

              <div className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-st-accent" />

              <div className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-st-accent" />

              <ArrowUpRight
                size={130}
                strokeWidth={0.9}
                className="text-st-accent"
              />

              <span className="absolute right-7 top-6 font-heading text-sm text-st-muted">
                ST / 01
              </span>

              <span className="absolute bottom-6 text-[9px] tracking-[0.2em] text-st-muted">
                ACCESS OVER OWNERSHIP
              </span>

            </div>

          </div>

        </section>

        {/* Search */}

        <section className="py-7">

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="flex flex-1 items-center gap-3 rounded-md border border-st-border bg-st-surface px-4 py-3 focus-within:border-st-accent">

              <Search
                size={20}
                className="shrink-0 text-st-muted"
              />

              <input
                type="search"
                aria-label="Search items"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search books, calculators, equipment..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-st-muted focus-visible:outline-none"
              />

              {search && (
                <button
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="text-st-muted hover:text-white"
                >
                  <X size={17} />
                </button>
              )}

            </div>

            <Link
              to="/marketplace"
              className="flex items-center justify-center gap-3 rounded-md border border-st-border px-5 py-3 text-sm font-medium hover:border-st-accent hover:text-st-accent"
            >

              Browse all items

              <ArrowRight size={17} />

            </Link>

          </div>

          {/* Dynamic categories */}

          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">

            {categories.map((item) => {

              const Icon =
                item === "All items"
                  ? LayoutGrid
                  : categoryIcons[item] || Package;

              return (

                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`flex shrink-0 items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium capitalize ${
                    category === item
                      ? "border-st-accent bg-st-accent text-black"
                      : "border-st-border bg-st-surface text-st-muted hover:border-st-accent hover:text-white"
                  }`}
                >

                  <Icon size={16} />

                  {item}

                </button>

              );

            })}

          </div>

        </section>

        {/* Product discovery */}

        <section className="pb-10">

          <div className="mb-5 flex items-end justify-between gap-4">

            <div>

              <p className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-st-accent">
                01 / DISCOVER
              </p>

              <h2 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
                Fresh on campus.
              </h2>

              {!loading && !error && (
                <p className="mt-2 text-xs text-st-muted">

                  {filteredItems.length}{" "}
                  {filteredItems.length === 1
                    ? "item"
                    : "items"} found

                </p>
              )}

            </div>

            <Link
              to="/marketplace"
              className="flex shrink-0 items-center gap-2 text-sm font-medium text-st-accent hover:text-white"
            >

              View all

              <ArrowUpRight size={16} />

            </Link>

          </div>

          {/* Loading state */}

          {loading && (

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

              {[1, 2, 3, 4].map((id) => (

                <div
                  key={id}
                  className="animate-pulse overflow-hidden rounded-lg border border-st-border bg-st-surface"
                >

                  <div className="aspect-[4/3] bg-[#242424]" />

                  <div className="space-y-3 p-4">

                    <div className="h-3 w-1/3 bg-[#303030]" />

                    <div className="h-4 w-3/4 bg-[#303030]" />

                    <div className="h-4 w-1/2 bg-[#303030]" />

                  </div>

                </div>

              ))}

            </div>

          )}

          {/* Error state */}

          {error && (

            <div className="rounded-md border border-red-900 bg-red-950/30 p-5">

              <p className="text-sm text-red-400">
                {error}
              </p>

              <button
                onClick={fetchItems}
                className="mt-3 text-sm font-semibold text-st-accent"
              >
                Try again
              </button>

            </div>

          )}

          {/* Empty state */}

          {!loading && !error && displayedItems.length === 0 && (

            <div className="rounded-md border border-dashed border-st-border py-12 text-center">

              <Package
                size={35}
                strokeWidth={1.3}
                className="mx-auto mb-4 text-st-muted"
              />

              <h3 className="text-lg font-semibold">
                No items found
              </h3>

              <p className="mt-2 text-sm text-st-muted">
                Try another search or category.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All items");
                }}
                className="mt-4 text-sm font-semibold text-st-accent"
              >
                Clear filters
              </button>

            </div>

          )}

          {/* Product cards */}

          {!loading && !error && displayedItems.length > 0 && (

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

              {displayedItems.map((item) => (

                <ProductCard
                  key={item.id}
                  item={item}
                />

              ))}

            </div>

          )}

        </section>

        {/* Workspace */}

        <section className="border-t border-st-border py-8">

          <p className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-st-accent">
            02 / YOUR ACTIVITY
          </p>

          <h2 className="font-heading text-2xl font-bold">
            Your workspace.
          </h2>

          <div className="mt-5 grid gap-3 md:grid-cols-3">

            {quickActions.map((action) => {

              const Icon = action.icon;

              return (

                <Link
                  key={action.path}
                  to={action.path}
                  className="group flex items-center gap-3 rounded-md border border-st-border bg-st-surface p-4 hover:border-st-accent"
                >

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-st-border text-st-accent">

                    <Icon size={21} strokeWidth={1.6} />

                  </div>

                  <div className="min-w-0 flex-1">

                    <h3 className="text-sm font-semibold">
                      {action.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-st-muted">
                      {action.description}
                    </p>

                  </div>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-st-muted group-hover:text-st-accent"
                  />

                </Link>

              );

            })}

          </div>

        </section>

      </main>

      {/* Footer */}

      <footer className="border-t border-st-border">

        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-6 lg:px-10">

          <div>

            <p className="font-heading text-sm font-bold">

              SHARE<span className="text-st-accent">TANTRA.</span>

            </p>

            <p className="mt-1 text-xs text-st-muted">
              Built for the KIET community.
            </p>

          </div>

          <p className="text-xs text-st-muted">
            © {new Date().getFullYear()} ShareTantra
          </p>

        </div>

      </footer>

    </div>

  );

}

export default Dashboard;