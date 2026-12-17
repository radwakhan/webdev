import { Package } from "lucide-react";
import DashboardNavbar from "../components/DashboardNavbar";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Calculate inclusive borrowing duration without timezone issues
function calculateDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;

  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);

  const start = Date.UTC(sy, sm - 1, sd);
  const end = Date.UTC(ey, em - 1, ed);

  return Math.round((end - start) / 86400000) + 1;
}

function ItemDetails() {
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Borrowing form states
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState("");
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(`/items/${id}`);
        setItem(data.item);

      } catch (err) {
        setError(err.message || "Unable to load item details.");
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  // Calculate borrowing duration and price
  const borrowingDays = calculateDays(startDate, endDate);

  const totalPrice =
    borrowingDays > 0 && item
      ? borrowingDays * Number(item.price_per_day)
      : 0;

  // Validate dates and submit borrowing request
  const handleBorrowRequest = async (e) => {
    e.preventDefault();

    setRequestError("");
    setRequestSuccess("");

    if (!startDate || !endDate) {
      setRequestError("Please select both borrowing dates.");
      return;
    }

    if (startDate < getLocalDate()) {
      setRequestError("Start date cannot be in the past.");
      return;
    }

    if (endDate < startDate) {
      setRequestError("End date cannot be before the start date.");
      return;
    }

    if (borrowingDays > Number(item.max_days)) {
      setRequestError(
        `You can borrow this item for a maximum of ${item.max_days} days.`
      );
      return;
    }

    if (message.trim().length > 500) {
      setRequestError("Message cannot exceed 500 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const data = await apiRequest("/requests", {
        method: "POST",
        body: JSON.stringify({
          item_id: item.id,
          start_date: startDate,
          end_date: endDate,
          message: message.trim()
        })
      });

      setRequestSuccess(
        data.message || "Borrow request submitted successfully!"
      );

      setStartDate("");
      setEndDate("");
      setMessage("");

    } catch (err) {
      setRequestError(
        err.message || "Unable to submit borrowing request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-st-background">
        Loading item details...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-st-background flex flex-col items-center justify-center px-5">
        <h2 className="text-2xl font-bold text-st-text">
          Item unavailable
        </h2>

        <p className="text-st-muted mt-2">
          {error || "This item could not be found."}
        </p>

        <Link
          to="/marketplace"
          className="mt-6 bg-st-accent px-6 py-3 rounded-lg font-semibold text-black"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-st-background">

      {/* Navigation */}
      <DashboardNavbar />

      <main className="max-w-6xl mx-auto px-5 py-12">

        {/* Breadcrumb */}
        <div className="text-sm text-st-muted mb-8">
          <Link to="/marketplace" className="hover:text-emerald-300">
            Marketplace
          </Link>
          {" / "}
          {item.title}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-st-surface rounded-lg shadow-sm border border-st-border p-6 md:p-10">

          {/* Item Image */}
          <div className="bg-st-surface rounded-md min-h-80 flex items-center justify-center overflow-hidden">

            {item.image_url ? (
              <img
                src={`http://localhost:5000${item.image_url}`}
                alt={item.title}
                className="w-full h-full min-h-80 object-contain"
              />
            ) : (
              <span className="text-7xl"><Package className="inline-block text-st-accent" size={24} /></span>
            )}

          </div>

          {/* Item Information */}
          <div>

            <div className="flex justify-between items-center mb-5">

              <span className="bg-st-accent/20 text-st-text px-4 py-2 rounded-full text-sm font-semibold">
                {item.category}
              </span>

              <span className="text-sm text-st-muted capitalize">
                {item.condition_now?.replace("_", " ")}
              </span>

            </div>

            <h1 className="text-3xl font-bold text-st-text">
              {item.title}
            </h1>

            <p className="text-st-muted mt-5 leading-relaxed whitespace-pre-wrap">
              {item.description || "No description provided."}
            </p>

            {/* Item Details */}
            <div className="border-t border-st-border mt-8 pt-6">

              <p className="text-sm text-st-muted">
                Borrowing price
              </p>

              <p className="text-3xl font-bold text-emerald-300 mt-1">
                ₹{Number(item.price_per_day).toFixed(2)}
                <span className="text-base font-normal text-st-muted">
                  /day
                </span>
              </p>

              <div className="mt-6 space-y-4 text-sm">

                <div className="flex justify-between">
                  <span className="text-st-muted">
                    Maximum duration
                  </span>

                  <span className="font-semibold">
                    {item.max_days} days
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-st-muted">
                    Pickup location
                  </span>

                  <span className="font-semibold">
                    {item.pickup_location}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-st-muted">
                    Shared by
                  </span>

                  <span className="font-semibold">
                    {item.owner_name}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-st-muted">
                    Department
                  </span>

                  <span className="font-semibold">
                    {item.owner_department || "Not specified"}
                  </span>
                </div>

              </div>
            </div>

            {/* Borrow Request Form */}
            <div className="border-t border-st-border mt-8 pt-7">

              <h2 className="text-xl font-bold text-st-text">
                Request to Borrow
              </h2>

              <p className="text-sm text-st-muted mt-2">
                Select the dates for which you need this item.
              </p>

              {/* Success Message */}
              {requestSuccess && (
                <div className="bg-green-950/60 border border-green-200 text-green-300 p-4 rounded-lg mt-5">
                  <p className="font-semibold">
                    {requestSuccess}
                  </p>

                  <Link
                    to="/my-requests"
                    className="inline-block mt-2 underline font-semibold"
                  >
                    View My Requests
                  </Link>
                </div>
              )}

              {/* Error Message */}
              {requestError && (
                <div className="bg-red-950/60 border border-red-200 text-red-300 p-3 rounded-lg mt-5 text-sm">
                  {requestError}
                </div>
              )}

              <form
                onSubmit={handleBorrowRequest}
                className="mt-5 space-y-5"
              >

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <div>
                    <label className="block text-sm font-medium text-st-text mb-2">
                      Start Date
                    </label>

                    <input
                      type="date"
                      value={startDate}
                      min={getLocalDate()}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        setRequestError("");
                      }}
                      required
                      className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-st-text mb-2">
                      End Date
                    </label>

                    <input
                      type="date"
                      value={endDate}
                      min={startDate || getLocalDate()}
                      onChange={(e) => {
                        setEndDate(e.target.value);
                        setRequestError("");
                      }}
                      required
                      className="w-full border border-st-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-st-accent"
                    />
                  </div>

                </div>

                {/* Duration and Price */}
                {borrowingDays > 0 && (
                  <div className="bg-st-background border border-st-border rounded-lg p-4 space-y-3">

                    <div className="flex justify-between text-sm">
                      <span className="text-st-muted">
                        Borrowing duration
                      </span>

                      <span className="font-semibold">
                        {borrowingDays} days
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-st-muted">
                        Price per day
                      </span>

                      <span className="font-semibold">
                        ₹{Number(item.price_per_day).toFixed(2)}
                      </span>
                    </div>

                    <div className="border-t border-st-border pt-3 flex justify-between items-center">
                      <span className="font-semibold text-st-text">
                        Estimated Total
                      </span>

                      <span className="text-xl font-bold text-emerald-300">
                        ₹{totalPrice.toFixed(2)}
                      </span>
                    </div>

                    {borrowingDays > Number(item.max_days) && (
                      <p className="text-sm text-red-300">
                        Maximum allowed duration is {item.max_days} days.
                      </p>
                    )}

                  </div>
                )}

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-st-text mb-2">
                    Message to Owner (Optional)
                  </label>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    maxLength={500}
                    placeholder="Introduce yourself or explain why you need this item..."
                    className="w-full border border-st-border rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-st-accent"
                  />

                  <p className="text-xs text-st-muted text-right mt-1">
                    {message.length}/500
                  </p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !startDate ||
                    !endDate ||
                    borrowingDays < 1 ||
                    borrowingDays > Number(item.max_days)
                  }
                  className="w-full bg-st-accent hover:bg-[#ff855a] text-black py-4 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? "Submitting Request..." : "Send Borrow Request"}
                </button>

                <p className="text-xs text-st-muted text-center">
                  Your request will be sent to the owner for approval.
                  No payment is collected through ShareTantra.
                </p>

              </form>

            </div>

            {/* Back */}
            <div className="mt-6">
              <Link
                to="/marketplace"
                className="block text-center border border-st-border text-st-text py-3 rounded-lg font-semibold hover:bg-st-surface hover:text-white transition"
              >
                Back to Marketplace
              </Link>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}

export default ItemDetails;
