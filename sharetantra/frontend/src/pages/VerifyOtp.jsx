import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyOtp, resendOtp } from "../services/authService";

function VerifyOtp() {
  const navigate = useNavigate();

  const email = sessionStorage.getItem("pendingEmail");

  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      setLoading(true);

      await verifyOtp(email, otp);

      sessionStorage.removeItem("pendingEmail");

      navigate("/login");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");

    try {
      setResending(true);

      const result = await resendOtp(email);

      setMessage(result.message);

    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen bg-st-background flex items-center justify-center">
        <p>No pending registration found. Please register first.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-st-background flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-st-surface rounded-lg shadow-none p-8">

        <h1 className="text-3xl font-bold text-st-text text-center">
          Verify Your Email
        </h1>

        <p className="text-st-muted text-center mt-3 mb-6">
          Enter the six-digit OTP sent to {email}
        </p>

        <form onSubmit={handleVerify} className="space-y-5">

          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            pattern="[0-9]{6}"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            required
            placeholder="Enter 6-digit OTP"
            className="w-full border border-st-border rounded-lg p-4 text-center text-2xl tracking-widest"
          />

          {error && (
            <p className="text-red-300 text-sm text-center">
              {error}
            </p>
          )}

          {message && (
            <p className="text-emerald-300 text-sm text-center">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full bg-st-accent text-black font-bold py-3 rounded-lg disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="w-full mt-5 text-st-text font-semibold disabled:opacity-60"
        >
          {resending ? "Sending..." : "Resend OTP"}
        </button>

      </div>
    </div>
  );
}

export default VerifyOtp;