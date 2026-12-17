import DashboardNavbar from "../components/DashboardNavbar";
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function MyListings() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingItem, setEditingItem] = useState(null);
    const [saving, setSaving] = useState(false);
    const [processingId, setProcessingId] = useState(null);

    const editFormRef = useRef(null);

    // Fetch student's listings
    const fetchMyItems = async () => {
        try {
            setError("");

            const data = await apiRequest("/items/mine");

            setItems(data.items || []);

        } catch (err) {
            setError(err.message || "Unable to load your listings.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyItems();
    }, []);

    // Automatically scroll to edit form
    useEffect(() => {
        if (editingItem && editFormRef.current) {
            editFormRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }, [editingItem]);

    // Open edit form
    const handleEdit = (item) => {
        setEditingItem({
            id: item.id,
            title: item.title || "",
            category: item.category || "",
            description: item.description || "",
            condition_now: item.condition_now || "good",
            value_tier: item.value_tier || "low",
            price_per_day: item.price_per_day ?? 0,
            max_days: item.max_days || 1,
            pickup_location: item.pickup_location || ""
        });

        setError("");
        setSuccess("");
    };

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setEditingItem((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Update listing
    const handleUpdate = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const data = await apiRequest(
                `/items/${editingItem.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        title: editingItem.title,
                        category: editingItem.category,
                        description: editingItem.description,
                        condition_now: editingItem.condition_now,
                        value_tier: editingItem.value_tier,
                        price_per_day: Number(editingItem.price_per_day),
                        max_days: Number(editingItem.max_days),
                        pickup_location: editingItem.pickup_location
                    })
                }
            );

            setSuccess(data.message || "Listing updated successfully.");
            setEditingItem(null);

            await fetchMyItems();

        } catch (err) {
            setError(err.message || "Unable to update listing.");
        } finally {
            setSaving(false);
        }
    };

    // Deactivate listing
    const handleDeactivate = async (itemId) => {
        const confirmed = window.confirm(
            "Are you sure you want to remove this item from the marketplace?"
        );

        if (!confirmed) return;

        setProcessingId(itemId);
        setError("");
        setSuccess("");

        try {
            const data = await apiRequest(
                `/items/${itemId}/deactivate`,
                {
                    method: "PATCH"
                }
            );

            setSuccess(data.message || "Listing deactivated successfully.");

            await fetchMyItems();

        } catch (err) {
            setError(err.message || "Unable to deactivate listing.");
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-st-background">

            {/* Navbar */}
            <DashboardNavbar />

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-5 py-10">

                {/* Page Heading */}
                <div className="flex justify-between items-center flex-wrap gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-st-text">
                            My Listings
                        </h1>

                        <p className="text-st-muted mt-2">
                            Manage the items you have listed.
                        </p>
                    </div>

                    <Link
                        to="/list-item"
                        className="bg-st-accent text-black px-5 py-3 rounded-lg font-semibold hover:bg-[#ff855a] transition"
                    >
                        + List New Item
                    </Link>

                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-950/60 text-red-300 p-4 rounded-lg mb-5">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="bg-green-950/60 text-green-300 p-4 rounded-lg mb-5">
                        {success}
                    </div>
                )}

                {/* Edit Form */}
                {editingItem && (
                    <div
                        ref={editFormRef}
                        className="bg-st-surface rounded-md shadow-none p-6 mb-8 border-2 border-st-accent ring-4 ring-st-accent/15 transition-all duration-300"
                    >

                        {/* Edit Form Heading */}
                        <div className="flex justify-between items-center mb-6 gap-3">

                            <div>
                                <h2 className="text-xl font-bold text-st-text">
                                    Editing Listing
                                </h2>

                                <p className="text-sm text-st-muted mt-1">
                                    Update the details of {editingItem.title}.
                                </p>
                            </div>

                            <span className="bg-st-accent/20 text-st-text px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap">
                                EDIT MODE
                            </span>

                        </div>

                        <form onSubmit={handleUpdate} className="space-y-4">

                            {/* Title */}
                            <div>
                                <label className="block font-medium mb-1">
                                    Item Title
                                </label>

                                <input
                                    name="title"
                                    value={editingItem.title}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                                />
                            </div>

                            {/* Category */}
                            <div>
                                <label className="block font-medium mb-1">
                                    Category
                                </label>

                                <input
                                    name="category"
                                    value={editingItem.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block font-medium mb-1">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={editingItem.description}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full border border-st-border rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-st-accent"
                                />
                            </div>

                            {/* Condition and Value Tier */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                <div>
                                    <label className="block font-medium mb-1">
                                        Condition
                                    </label>

                                    <select
                                        name="condition_now"
                                        value={editingItem.condition_now}
                                        onChange={handleChange}
                                        className="w-full border border-st-border rounded-lg p-3 bg-st-surface focus:outline-none focus:ring-2 focus:ring-st-accent"
                                    >
                                        <option value="good">Good</option>
                                        <option value="minor_wear">Minor Wear</option>
                                        <option value="damaged">Damaged</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-medium mb-1">
                                        Value Tier
                                    </label>

                                    <select
                                        name="value_tier"
                                        value={editingItem.value_tier}
                                        onChange={handleChange}
                                        className="w-full border border-st-border rounded-lg p-3 bg-st-surface focus:outline-none focus:ring-2 focus:ring-st-accent"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>

                                {/* Price */}
                                <div>
                                    <label className="block font-medium mb-1">
                                        Price Per Day (₹)
                                    </label>

                                    <input
                                        type="number"
                                        name="price_per_day"
                                        min="0"
                                        step="0.01"
                                        value={editingItem.price_per_day}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                                    />
                                </div>

                                {/* Maximum Days */}
                                <div>
                                    <label className="block font-medium mb-1">
                                        Maximum Borrowing Days
                                    </label>

                                    <input
                                        type="number"
                                        name="max_days"
                                        min="1"
                                        max="365"
                                        value={editingItem.max_days}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                                    />
                                </div>

                            </div>

                            {/* Pickup Location */}
                            <div>
                                <label className="block font-medium mb-1">
                                    Pickup Location
                                </label>

                                <input
                                    name="pickup_location"
                                    value={editingItem.pickup_location}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                                />
                            </div>

                            {/* Form Buttons */}
                            <div className="flex gap-3 pt-3">

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-st-surface text-white px-7 py-3 rounded-lg font-semibold hover:bg-st-surface transition disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                    className="bg-[#292929] text-st-muted px-7 py-3 rounded-lg font-semibold hover:bg-[#292929] transition"
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <p className="text-st-muted">
                        Loading your listings...
                    </p>
                )}

                {/* Empty State */}
                {!loading && items.length === 0 && (
                    <div className="bg-st-surface rounded-md p-10 text-center shadow-sm">

                        <h2 className="text-xl font-bold text-st-text">
                            You haven't listed any items yet.
                        </h2>

                        <p className="text-st-muted mt-2">
                            Start sharing items with other KIET students.
                        </p>

                        <Link
                            to="/list-item"
                            className="inline-block mt-5 bg-st-accent text-black px-6 py-3 rounded-lg font-semibold"
                        >
                            List Your First Item
                        </Link>

                    </div>
                )}

                {/* Item Cards */}
                {!loading && items.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {items.map((item) => (
                            <div
                                key={item.id}
                                className={`bg-st-surface rounded-md overflow-hidden shadow-sm border transition-all duration-200 ${
                                    editingItem?.id === item.id
                                        ? "border-2 border-st-accent shadow-none"
                                        : "border-st-border hover:shadow-md"
                                }`}
                            >

                                {/* Image */}
                                {item.image_url ? (
                                    <img
                                        src={`http://localhost:5000${item.image_url}`}
                                        alt={item.title}
                                        className="w-full h-48 object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-48 bg-st-surface flex items-center justify-center text-st-muted">
                                        No Image Available
                                    </div>
                                )}

                                <div className="p-5">

                                    {/* Title and Status */}
                                    <div className="flex justify-between items-start gap-3">

                                        <h2 className="text-xl font-bold text-st-text">
                                            {item.title}
                                        </h2>

                                        <span
                                            className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                                item.is_active
                                                    ? "bg-green-950/60 text-green-300"
                                                    : "bg-[#292929] text-st-muted"
                                            }`}
                                        >
                                            {item.is_active ? "Active" : "Inactive"}
                                        </span>

                                    </div>

                                    <p className="text-sm text-st-muted mt-2">
                                        {item.category}
                                    </p>

                                    <p className="text-st-muted text-sm mt-3 line-clamp-2">
                                        {item.description || "No description provided."}
                                    </p>

                                    {/* Item Details */}
                                    <div className="mt-4 space-y-2 text-sm">

                                        <p>
                                            <span className="text-st-muted">
                                                Condition:
                                            </span>{" "}
                                            {item.condition_now?.replace("_", " ")}
                                        </p>

                                        <p>
                                            <span className="text-st-muted">
                                                Price:
                                            </span>{" "}
                                            ₹{Number(item.price_per_day).toFixed(2)} / day
                                        </p>

                                        <p>
                                            <span className="text-st-muted">
                                                Pickup:
                                            </span>{" "}
                                            {item.pickup_location}
                                        </p>

                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 mt-5">

                                        <button
                                            onClick={() => handleEdit(item)}
                                            className={`flex-1 py-2.5 rounded-lg font-semibold transition-all duration-200 ${
                                                editingItem?.id === item.id
                                                    ? "bg-st-accent text-black ring-2 ring-st-accent ring-offset-2"
                                                    : "bg-st-surface text-white hover:bg-st-surface hover:shadow-md"
                                            }`}
                                        >
                                            {editingItem?.id === item.id
                                                ? "Editing ✓"
                                                : "Edit"}
                                        </button>

                                        {Boolean(item.is_active) && (
                                            <button
                                                onClick={() => handleDeactivate(item.id)}
                                                disabled={processingId === item.id}
                                                className="flex-1 bg-red-950/60 text-red-300 py-2.5 rounded-lg font-semibold hover:bg-red-950/60 transition disabled:opacity-50"
                                            >
                                                {processingId === item.id
                                                    ? "Removing..."
                                                    : "Deactivate"}
                                            </button>
                                        )}

                                    </div>

                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </main>
        </div>
    );
}

export default MyListings;