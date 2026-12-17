import { Handshake } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginStudent } from "../services/authService";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await loginStudent(
        formData.email,
        formData.password
      );

      navigate("/dashboard");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-md border border-st-border bg-st-surface px-4 py-3 text-sm text-st-text outline-none transition focus:border-st-accent focus:ring-2 focus:ring-st-accent/20 placeholder:text-st-muted";

  const labelClass =
    "mb-2 block text-sm font-semibold text-st-text";

  return (
    <div className="min-h-screen bg-st-background p-4 md:p-8">

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl overflow-hidden rounded-lg bg-st-surface border border-st-border lg:grid-cols-[0.85fr_1.15fr]">

        {/* LEFT BRANDING SECTION */}

        <section className="relative hidden overflow-hidden bg-st-surface p-12 text-white lg:flex lg:flex-col lg:justify-between">

          <div className="absolute -right-24 top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-12 top-32 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-st-accent/10" />

          <div className="relative z-10">

            <Link to="/" className="text-3xl font-black tracking-tight">
              Share<span className="text-st-accent">Tantra.</span>
            </Link>

            <p className="mt-3 text-sm text-white/60">
              Your campus. Your community. Your resources.
            </p>

          </div>

          <div className="relative z-10 my-12">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs text-white/80">
              <span className="h-2 w-2 rounded-full bg-st-accent text-black" />
              Welcome back to your campus
            </div>

            <h1 className="max-w-lg text-5xl font-bold leading-tight tracking-tight">
              A little sharing makes campus life <span className="text-st-accent">better.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-white/65">
              Sign in to discover resources, connect with fellow students and share what you have.
            </p>

            <div className="mt-10 rounded-lg border border-white/10 bg-white/5 p-6">

              <span className="text-3xl"><Handshake className="inline-block text-st-accent" size={24} /></span>

              <p className="mt-4 text-lg font-semibold">
                Your campus community awaits.
              </p>

              <p className="mt-2 text-sm leading-6 text-white/55">
                Borrow something useful today. Help someone tomorrow.
              </p>

            </div>

          </div>

          <div className="relative z-10 text-xs text-white/40">
            © 2026 ShareTantra · KIET Group of Institutions
          </div>

        </section>


        {/* LOGIN FORM */}

        <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14">

          <div className="w-full max-w-md">

            <div className="mb-10 flex items-center justify-between">

              <Link to="/" className="text-2xl font-black text-st-text lg:hidden">
                Share<span className="text-st-accent">Tantra.</span>
              </Link>

              <Link to="/" className="text-sm font-medium text-st-muted hover:text-st-text">
                ← Back to home
              </Link>

            </div>

            <div className="mb-10">

              <div className="mb-4 inline-flex rounded-full bg-st-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-st-muted">
                Student Login
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-st-text sm:text-4xl">
                Welcome back.
              </h2>

              <p className="mt-3 text-sm leading-6 text-st-muted">
                Sign in using your registered KIET student account.
              </p>

            </div>


            <form onSubmit={handleSubmit} className="space-y-6">

              <div>
                <label className={labelClass}>
                  College Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="yourname@kiet.edu"
                />
              </div>


              <div>

                <label className={labelClass}>
                  Password
                </label>

                <div className="relative">

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className={`${inputClass} pr-16`}
                    placeholder="Enter your password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-st-muted hover:text-st-text"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>

              </div>


              {error && (
                <div className="rounded-md border border-red-700/20 bg-red-800/5 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}


              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-st-accent px-6 py-4 text-sm font-bold text-black shadow-md shadow-st-accent/20 transition hover:-translate-y-0.5 hover:bg-[#ff855a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing you in..." : "Sign In →"}
              </button>

            </form>


            <div className="mt-10 border-t border-st-border pt-7 text-center">

              <p className="text-sm text-st-muted">
                New to ShareTantra?{" "}
                <Link
                  to="/register"
                  className="font-bold text-st-text underline decoration-st-accent decoration-2 underline-offset-4"
                >
                  Create an account
                </Link>
              </p>

            </div>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Login;