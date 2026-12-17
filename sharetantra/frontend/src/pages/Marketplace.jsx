import { Package, MapPin } from "lucide-react";
import DashboardNavbar from "../components/DashboardNavbar";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function Marketplace() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const data = await apiRequest("/items");
        setItems(data.items || []);
      } catch (err) {
        setError(err.message || "Unable to load marketplace.");
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  const categories = [
    "All",
    ...new Set(items.map((item) => item.category))
  ];

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-st-background">

      {/* Navigation */}
      <DashboardNavbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Hero */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">

          <div>
            <p className="text-st-accent uppercase tracking-widest text-xs font-bold mb-3">
              The KIET student community
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-st-text leading-tight">
              Explore the <span className="text-st-accent">marketplace.</span>
            </h1>

            <p className="text-st-muted mt-4 max-w-xl leading-relaxed">
              Discover useful items shared by fellow KIET students.
              Find what you need without buying everything yourself.
            </p>
          </div>

          <div className="bg-st-surface border border-st-border rounded-md px-6 py-4">
            <p className="text-st-muted text-sm">Listed items</p>
            <p className="text-3xl font-bold text-st-text">
              {items.length}
            </p>
          </div>

        </section>

        {/* Search and Filter */}
        <section className="bg-st-surface rounded-lg p-4 md:p-5 shadow-sm border border-st-border mb-6">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="flex-1">
              <input
                type="text"
                placeholder="Search for calculators, books, electronics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-st-background border border-st-border rounded-md px-5 py-4 outline-none focus:border-st-accent"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-st-background border border-st-border rounded-md px-5 py-4 outline-none focus:border-st-accent md:w-56"
            >
              {categories.map((itemCategory) => (
                <option key={itemCategory} value={itemCategory}>
                  {itemCategory}
                </option>
              ))}
            </select>

          </div>
        </section>

        {/* Items Heading */}
        <section className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-st-text">
              Explore items
            </h2>
            <p className="text-st-muted text-sm mt-1">
              Items shared by your campus community
            </p>
          </div>

          <p className="text-sm text-st-muted">
            {filteredItems.length} results
          </p>
        </section>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center text-st-muted">
            Loading marketplace...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-950/60 text-red-300 p-5 rounded-md">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="bg-st-surface rounded-lg border border-st-border p-12 text-center">
            <div className="text-5xl mb-5"><Package className="inline-block text-st-accent" size={24} /></div>

            <h3 className="text-xl font-bold text-st-text">
              {items.length === 0
                ? "Nothing listed yet"
                : "No matching items found"}
            </h3>

            <p className="text-st-muted mt-2">
              {items.length === 0
                ? "Be the first to share something with your campus."
                : "Try another search or category."}
            </p>
          </div>
        )}

        {/* Item Cards */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {filteredItems.map((item) => (
              <Link
  key={item.id}
  to={`/items/${item.id}`}
  className="block"
>
  <article
    className="bg-st-surface rounded-lg overflow-hidden border border-st-border shadow-sm hover:shadow-none hover:-translate-y-1 transition duration-200"
  >

                {/* Image */}
                <div className="h-52 bg-st-surface flex items-center justify-center overflow-hidden">

                  {item.image_url ? (
                    <img
                      src={`http://localhost:5000${item.image_url}`}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-6xl"><Package className="inline-block text-st-accent" size={24} /></div>
                  )}

                </div>

                {/* Details */}
                <div className="p-5">

                  <div className="flex justify-between items-center mb-4">
                    <span className="bg-st-accent/20 text-st-text text-xs font-semibold px-3 py-1.5 rounded-full">
                      {item.category}
                    </span>

                    <span className="text-xs text-st-muted capitalize">
                      {item.condition_now.replace("_", " ")}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-st-text truncate">
                    {item.title}
                  </h3>

                  <p className="text-sm text-st-muted mt-2 line-clamp-2 min-h-10">
                    {item.description || "No description provided."}
                  </p>

                  <div className="border-t border-st-border mt-5 pt-4">

                    <div className="flex justify-between items-end">

                      <div>
                        <p className="text-xs text-st-muted">
                          Borrowing price
                        </p>

                        <p className="text-xl font-bold text-st-accent">
                          ₹{Number(item.price_per_day).toFixed(0)}
                          <span className="text-xs font-normal text-st-muted">
                            /day
                          </span>
                        </p>
                      </div>

                      <p className="text-xs text-st-muted">
                        Max {item.max_days} days
                      </p>

                    </div>

                    <div className="mt-4 text-xs text-st-muted space-y-2">
                      <p><MapPin className="inline-block text-st-accent" size={24} /> {item.pickup_location}</p>
                      <p>Shared by {item.owner_name}</p>
                    </div>

                  </div>

                </div>
              </article>
              </Link>
            ))}

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-st-border mt-16">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row justify-between gap-3 text-sm text-st-muted">
          <p>© 2026 ShareTantra</p>
          <p>Made for the KIET student community.</p>
        </div>
      </footer>

    </div>
  );
}

export default Marketplace;