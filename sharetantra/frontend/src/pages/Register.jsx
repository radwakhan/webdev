import { Handshake, BookOpen } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerStudent } from "../services/authService";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    roll_no: "",
    department: "",
    academic_year: "",
    password: "",
    confirmPassword: ""
  });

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

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const { confirmPassword, ...studentData } = formData;

      await registerStudent({
        ...studentData,
        academic_year: Number(studentData.academic_year)
      });

      sessionStorage.setItem(
        "pendingEmail",
        formData.email.trim().toLowerCase()
      );

      navigate("/verify-otp");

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

        {/* LEFT BRAND SECTION */}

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
              Made for the KIET community
            </div>

            <h1 className="max-w-lg text-5xl font-bold leading-tight tracking-tight">
              Good things are better when they're <span className="text-st-accent">shared.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-white/65">
              Borrow what you need. Lend what you don't. Connect with fellow students and make campus life easier.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-4">

              <div className="rounded-lg border border-white/10 bg-white/5 p-5">
                <span className="text-3xl"><BookOpen className="inline-block text-st-accent" size={24} /></span>
                <p className="mt-3 font-semibold">Share resources</p>
                <p className="mt-1 text-xs text-white/50">
                  Books, notes and more.
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 p-5">
                <span className="text-3xl"><Handshake className="inline-block text-st-accent" size={24} /></span>
                <p className="mt-3 font-semibold">Help each other</p>
                <p className="mt-1 text-xs text-white/50">
                  Built around students.
                </p>
              </div>

            </div>

          </div>

          <div className="relative z-10 text-xs text-white/40">
            © 2026 ShareTantra · KIET Group of Institutions
          </div>

        </section>


        {/* RIGHT FORM SECTION */}

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">

          <div className="w-full max-w-xl">

            <div className="mb-8 flex items-center justify-between">

              <Link to="/" className="text-2xl font-black text-st-text lg:hidden">
                Share<span className="text-st-accent">Tantra.</span>
              </Link>

              <Link to="/" className="text-sm font-medium text-st-muted hover:text-st-text">
                ← Back to home
              </Link>

            </div>

            <div className="mb-8">

              <div className="mb-4 inline-flex rounded-full bg-st-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-st-muted">
                Student Registration
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-st-text sm:text-4xl">
                Become a part of the community.
              </h2>

              <p className="mt-3 text-sm leading-6 text-st-muted">
                Create your account using your official KIET student details.
              </p>

            </div>


            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid gap-5 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    className={inputClass}
                    placeholder="Your full name"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>College Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="yourname@kiet.edu"
                  />
                  <p className="mt-2 text-xs text-st-muted">
                    Use your registered KIET college email.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Roll Number</label>
                  <input
                    type="text"
                    name="roll_no"
                    value={formData.roll_no}
                    onChange={handleChange}
                    required
                    maxLength={50}
                    className={inputClass}
                    placeholder="Enter your roll number"
                  />
                </div>

                <div>
                  <label className={labelClass}>Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Civil">Civil</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Academic Year</label>
                  <select
                    name="academic_year"
                    value={formData.academic_year}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select year</option>
                    <option value="1">First Year</option>
                    <option value="2">Second Year</option>
                    <option value="3">Third Year</option>
                    <option value="4">Fourth Year</option>
                    <option value="5">Fifth Year</option>
                    <option value="6">Sixth Year</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className={inputClass}
                    placeholder="Minimum 8 characters"
                  />
                </div>

                <div>
                  <label className={labelClass}>Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Enter password again"
                  />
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
                {loading ? "Creating your account..." : "Create My Account →"}
              </button>

              <p className="text-center text-xs leading-6 text-st-muted">
                By creating an account, you agree to use ShareTantra responsibly within the KIET community.
              </p>

            </form>


            <div className="mt-8 border-t border-st-border pt-6 text-center">

              <p className="text-sm text-st-muted">
                Already part of ShareTantra?{" "}
                <Link to="/login" className="font-bold text-st-text underline decoration-st-accent decoration-2 underline-offset-4">
                  Sign in
                </Link>
              </p>

            </div>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Register;