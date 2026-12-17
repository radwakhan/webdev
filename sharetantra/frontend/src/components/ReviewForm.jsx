import { useState } from "react";
import { apiRequest } from "../services/api";

function ReviewForm({ requestId, status, onReviewSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Reviews are allowed only after return
  if (status !== "returned" || submitted) {
    return null;
  }

  const submitReview = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await apiRequest("/reviews", {
        method: "POST",
        body: JSON.stringify({
          request_id: requestId,
          rating,
          comment
        })
      });

      setMessage(data.message || "Review submitted successfully.");
      setSubmitted(true);

      if (onReviewSubmitted) {
        onReviewSubmitted();
      }

    } catch (err) {
      setError(err.message || "Unable to submit review.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-5 border-t pt-5">
      <h3 className="text-lg font-semibold text-st-text">
        Leave a Review
      </h3>

      <form onSubmit={submitReview} className="mt-3 space-y-4">

        {/* Rating */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Rating
          </label>

          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full border border-st-border rounded-lg p-3 bg-st-surface"
          >
            <option value={5}>5 - Excellent</option>
            <option value={4}>4 - Very Good</option>
            <option value={3}>3 - Good</option>
            <option value={2}>2 - Fair</option>
            <option value={1}>1 - Poor</option>
          </select>
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Comment (Optional)
          </label>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Share your experience..."
            className="w-full border border-st-border rounded-lg p-3 resize-none"
          />

          <p className="text-xs text-st-muted text-right">
            {comment.length}/500
          </p>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-red-300">
            {error}
          </p>
        )}

        {/* Success */}
        {message && (
          <p className="text-sm text-green-300">
            {message}
          </p>
        )}

        {/* Submit */}
        {!submitted && (
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-st-accent text-black py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        )}

      </form>
    </div>
  );
}

export default ReviewForm;