"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import {
  ArrowRight,
  Check,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signUp, fetchStatus } = useSignUp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");

  const [isVerifying, setIsVerifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isLoading = loading || fetchStatus === "fetching";

  function getSafeRedirectPath(): string {
    const destination =
      searchParams.get("redirect") || searchParams.get("callbackUrl");

    if (
      destination &&
      destination.startsWith("/") &&
      !destination.startsWith("//") &&
      !destination.includes("\\") &&
      !/[\r\n]/.test(destination)
    ) {
      return destination;
    }

    return "/dashboard";
  }

  function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    return "Something went wrong. Please try again.";
  }

  // STEP 1: Create Clerk account and send verification code
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const nameParts = name.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");

      const { error: signUpError } = await signUp.password({
        emailAddress: email.trim().toLowerCase(),
        password,
        firstName,
        ...(lastName ? { lastName } : {}),
      });

      if (signUpError) {
        throw signUpError;
      }

      const { error: verificationError } =
        await signUp.verifications.sendEmailCode();

      if (verificationError) {
        throw verificationError;
      }

      setIsVerifying(true);
      setSuccess("A verification code has been sent to your email.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: Verify email OTP and activate Clerk session
  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { error: verificationError } =
        await signUp.verifications.verifyEmailCode({
          code: verificationCode.trim(),
        });

      if (verificationError) {
        throw verificationError;
      }

      if (signUp.status !== "complete") {
        throw new Error(
          "Your signup is not complete yet. Please contact support if this continues.",
        );
      }

      // Activate the newly created Clerk session
      const { error: finalizeError } = await signUp.finalize();

      if (finalizeError) {
        throw finalizeError;
      }

      // Redirect after successful authentication
      router.replace(getSafeRedirectPath());
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // STEP 3: Resend verification code
  async function handleResendCode() {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { error: resendError } = await signUp.verifications.sendEmailCode();

      if (resendError) {
        throw resendError;
      }

      setSuccess("A new verification code has been sent.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* =========================================
          EMAIL VERIFICATION SCREEN
      ========================================= */}
      {isVerifying ? (
        <>
          <div className="mb-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#719681]/25 bg-[#719681]/10 text-[#315E50]">
              <ShieldCheck className="h-7 w-7" />
            </div>

            <h3 className="mt-5 text-xl font-black text-[#263B33]">
              Verify your email
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
              We've sent a verification code to
              <span className="block font-semibold text-[#315E50]">
                {email}
              </span>
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label
                htmlFor="verificationCode"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#858A83]"
              >
                Verification code
              </label>

              <input
                id="verificationCode"
                name="verificationCode"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={verificationCode}
                onChange={(event) => setVerificationCode(event.target.value)}
                placeholder="Enter your verification code"
                required
                disabled={isLoading}
                className="h-12 w-full rounded-2xl border border-[#E7E5DC] bg-white/75 px-4 text-center text-lg font-bold tracking-[0.3em] text-[#263B33] outline-none transition-all placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#A5A79F] focus:border-[#719681] focus:ring-4 focus:ring-[#719681]/10 disabled:opacity-50"
              />
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <p className="text-xs leading-5 text-rose-600">{error}</p>
                </div>
              </div>
            )}

            {/* Success */}
            {success && (
              <p role="status" className="text-center text-xs text-[#315E50]">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || !verificationCode.trim()}
              className="group relative flex h-[52px] w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#315E50] via-[#416F5D] to-[#719681] text-sm font-bold text-white shadow-[0_8px_24px_rgba(49,94,80,0.20)] transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify email
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="text-center">
              <p className="text-xs text-[#858A83]">Didn't receive the code?</p>

              <button
                type="button"
                onClick={handleResendCode}
                disabled={isLoading}
                className="mt-2 text-xs font-bold text-[#315E50] hover:text-[#719681] hover:underline disabled:opacity-50"
              >
                Resend verification code
              </button>
            </div>
          </form>
        </>
      ) : (
        /* =========================================
            REGISTRATION SCREEN
        ========================================= */
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#858A83]"
            >
              Full name
            </label>

            <div className="group relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858A83] transition-colors group-focus-within:text-[#315E50]" />

              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Alex Rivera"
                required
                disabled={isLoading}
                autoComplete="name"
                className="h-12 w-full rounded-2xl border border-[#E7E5DC] bg-white/75 pl-11 pr-4 text-sm text-[#263B33] outline-none transition-all placeholder:text-[#A5A79F] hover:border-[#719681]/40 focus:border-[#719681] focus:bg-white focus:ring-4 focus:ring-[#719681]/10 disabled:opacity-50"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#858A83]"
            >
              Work or personal email
            </label>

            <div className="group relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858A83] transition-colors group-focus-within:text-[#315E50]" />

              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="alex@company.com"
                required
                disabled={isLoading}
                autoComplete="email"
                className="h-12 w-full rounded-2xl border border-[#E7E5DC] bg-white/75 pl-11 pr-4 text-sm text-[#263B33] outline-none transition-all placeholder:text-[#A5A79F] hover:border-[#719681]/40 focus:border-[#719681] focus:bg-white focus:ring-4 focus:ring-[#719681]/10 disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#858A83]"
            >
              Password
            </label>

            <div className="group relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858A83] transition-colors group-focus-within:text-[#315E50]" />

              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                disabled={isLoading}
                autoComplete="new-password"
                className="h-12 w-full rounded-2xl border border-[#E7E5DC] bg-white/75 pl-11 pr-4 text-sm text-[#263B33] outline-none transition-all placeholder:text-[#A5A79F] hover:border-[#719681]/40 focus:border-[#719681] focus:bg-white focus:ring-4 focus:ring-[#719681]/10 disabled:opacity-50"
              />
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#858A83]">
              <Check className="h-3 w-3 text-[#719681]" />
              <span>Must be at least 8 characters</span>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />

                <div>
                  <p className="text-xs font-bold text-rose-700">
                    Account creation failed
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-rose-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="group relative flex h-[52px] w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#315E50]/20 bg-gradient-to-r from-[#315E50] via-[#416F5D] to-[#719681] text-sm font-bold text-white shadow-[0_8px_24px_rgba(49,94,80,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(49,94,80,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

            <span className="relative flex items-center gap-2">
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  Creating account...
                </>
              ) : (
                <>
                  Create free account
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </>
              )}
            </span>
          </button>

          {/* Bottom note */}
          <div className="flex items-center justify-center gap-2 pt-1 text-xs text-[#858A83]">
            <div className="flex h-5 w-5 items-center justify-center rounded-lg border border-[#719681]/25 bg-[#719681]/10 text-[#315E50]">
              <Sparkles className="h-3 w-3" />
            </div>

            <span>Includes 5 free AI STAR rewrites &bull; No CC required</span>
          </div>
        </form>
      )}
    </div>
  );
}
