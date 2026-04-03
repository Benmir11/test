import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Leaf, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export function SignupPage() {
  const { signUp } = useAuth();
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    const { error: err } = await signUp(email.trim(), password);
    setLoading(false);

    if (err) {
      if (err.includes("Check your email")) {
        setSuccess(true);
      } else {
        setError(friendlyError(err));
      }
    } else {
      setLocation("/preview");
    }
  }

  if (success) {
    return (
      <MobileContainer>
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <p className="text-xl font-bold text-white mb-2">Check your email</p>
            <p className="text-sm text-white/45 leading-relaxed mb-8">
              We sent a confirmation link to <span className="text-white/70 font-medium">{email}</span>. Open it to activate your account, then sign in.
            </p>
            <button
              onClick={() => setLocation("/login")}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              Go to Sign In
            </button>
          </motion.div>
        </main>
      </MobileContainer>
    );
  }

  return (
    <MobileContainer>
      <main className="flex-1 flex flex-col px-6 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col h-full"
        >
          {/* Logo */}
          <div className="flex flex-col items-center pt-14 pb-9">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/20 flex items-center justify-center mb-4">
              <Leaf className="w-7 h-7 text-primary fill-primary/30" />
            </div>
            <p className="text-2xl font-extrabold text-white tracking-tight">Create account</p>
            <p className="text-sm text-white/35 mt-1">Join Fresh Check today</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 w-full">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full pl-11 pr-4 py-3.5 bg-card border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full pl-11 pr-12 py-3.5 bg-card border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-primary/50 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Confirm password */}
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full pl-11 pr-12 py-3.5 bg-card border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-primary/50 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 px-3.5 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-[12px] text-red-300 leading-relaxed">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25 disabled:opacity-60 disabled:scale-100 mt-1"
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-white/8" />
            <p className="text-[11px] text-white/25 font-medium">or</p>
            <div className="flex-1 h-px bg-white/8" />
          </div>

          {/* Login link */}
          <p className="text-center text-[13px] text-white/40">
            Already have an account?{" "}
            <button
              onClick={() => setLocation("/login")}
              className="text-primary font-semibold hover:text-primary/80 transition-colors"
            >
              Sign in
            </button>
          </p>

          <div className="flex-1" />
          <p className="text-[10px] text-white/15 text-center pb-2">Fresh Check · Secure signup</p>
        </motion.div>
      </main>
    </MobileContainer>
  );
}

function friendlyError(msg: string): string {
  if (msg.includes("already registered") || msg.includes("already been registered")) return "An account with this email already exists. Try signing in instead.";
  if (msg.includes("password")) return "Password is too weak. Use at least 6 characters.";
  if (msg.includes("valid email")) return "Please enter a valid email address.";
  return msg;
}
