import DashboardNavbar from "../components/DashboardNavbar";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function ListItem() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    condition_now: "good",
    value_tier: "low",
    price_per_day: "0",
    max_days: "7",
    pickup_location: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.title.trim() ||
      !formData.category ||
      !formData.pickup_location.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (
      !Number.isInteger(Number(formData.max_days)) ||
      Number(formData.max_days) < 1 ||
      Number(formData.max_days) > 365
    ) {
      setError("Maximum borrowing days must be between 1 and 365.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.price_per_day)) ||
      Number(formData.price_per_day) < 0
    ) {
      setError("Please enter a valid borrowing price.");
      return;
    }

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });

    if (image) {
      data.append("image", image);
    }

    setLoading(true);

    try {
      await apiRequest("/items", {
        method: "POST",
        body: data
      });

      navigate("/marketplace");
    } catch (err) {
      setError(err.message || "Unable to list your item.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-st-border/50 rounded-lg px-4 py-3 outline-none focus:border-st-accent bg-st-surface";

  return (
    <div className="min-h-screen bg-st-background">

      <DashboardNavbar />

      <main className="max-w-3xl mx-auto px-5 py-12">

        <div className="mb-8">
          <p className="text-sm font-semibold text-emerald-300 uppercase tracking-wider">
            Share with your campus
          </p>

          <h1 className="text-3xl font-bold text-st-text mt-2">
            List an Item
          </h1>

          <p className="text-st-muted mt-2">
            Add an item that fellow KIET students can borrow.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-st-surface rounded-lg shadow-sm border border-st-border p-6 md:p-8 space-y-6"
        >

          {error && (
            <div className="bg-red-950/60 text-red-300 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Image Upload */}
          <div>
            <label className="block font-semibold mb-2">
              Item Photograph
            </label>

            <div className="border-2 border-dashed border-st-border rounded-md p-5 text-center">

              {preview && (
                <img
                  src={preview}
                  alt="Selected item preview"
                  className="w-full h-56 object-contain rounded-lg mb-4"
                />
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="w-full text-sm"
              />

              <p className="text-xs text-st-muted mt-3">
                JPG, PNG or WEBP. Maximum size: 5 MB.
              </p>

              {image && (
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  className="text-sm text-red-300 mt-3"
                >
                  Remove image
                </button>
              )}

            </div>
          </div>

          {/* Item Name */}
          <div>
            <label className="block font-semibold mb-2">
              Item Name *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Scientific Calculator"
              maxLength={150}
              required
              className={inputClass}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block font-semibold mb-2">
              Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select category</option>
              <option value="Books">Books</option>
              <option value="Electronics">Electronics</option>
              <option value="Stationery">Stationery</option>
              <option value="Sports">Sports</option>
              <option value="Accessories">Accessories</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold mb-2">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your item..."
              rows="4"
              maxLength={2000}
              className={inputClass}
            />
          </div>

          {/* Condition */}
          <div>
            <label className="block font-semibold mb-2">
              Item Condition *
            </label>

            <select
              name="condition_now"
              value={formData.condition_now}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="good">Good</option>
              <option value="minor_wear">Minor Wear</option>
              <option value="damaged">Damaged</option>
            </select>
          </div>

          {/* Value Tier */}
          <div>
            <label className="block font-semibold mb-2">
              Item Value Category *
            </label>

            <select
              name="value_tier"
              value={formData.value_tier}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Price and Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block font-semibold mb-2">
                Borrowing Price Per Day (₹)
              </label>

              <input
                type="number"
                name="price_per_day"
                value={formData.price_per_day}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Maximum Borrowing Days *
              </label>

              <input
                type="number"
                name="max_days"
                value={formData.max_days}
                onChange={handleChange}
                min="1"
                max="365"
                step="1"
                required
                className={inputClass}
              />
            </div>

          </div>

          {/* Pickup Location */}
          <div>
            <label className="block font-semibold mb-2">
              Pickup Location *
            </label>

            <input
              type="text"
              name="pickup_location"
              value={formData.pickup_location}
              onChange={handleChange}
              placeholder="e.g. KIET Campus"
              maxLength={255}
              required
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-st-accent text-black font-bold py-4 rounded-lg hover:bg-[#ff855a] transition disabled:opacity-60"
          >
            {loading ? "Publishing..." : "Publish Item"}
          </button>

        </form>
      </main>
    </div>
  );
}

export default ListItem;