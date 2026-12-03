"use client";

import { SignIn, useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const inputClassName =
  "mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#079EC4] focus:ring-2 focus:ring-[#079EC4]/20";
const buttonClassName =
  "w-full rounded-lg bg-[#079EC4] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#078aae] disabled:cursor-not-allowed disabled:opacity-60";

export default function SignInExperience() {
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function sendResetCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const { error: createError } = await signIn.create({
        identifier: emailAddress.trim(),
      });
      if (createError) {
        setErrorMessage(createError.message);
        return;
      }

      const { error } = await signIn.resetPasswordEmailCode.sendCode();
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setCodeSent(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to send the reset code. Please try again.",
      );
    }
  }

  async function verifyResetCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const { error } = await signIn.resetPasswordEmailCode.verifyCode({ code });
      if (error) {
        setErrorMessage(error.message);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to verify the reset code. Please try again.",
      );
    }
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const { error } = await signIn.resetPasswordEmailCode.submitPassword({ password });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (signIn.status === "complete") {
        const { error: finalizeError } = await signIn.finalize({
          navigate: async ({ session, decorateUrl }) => {
            if (session?.currentTask) {
              router.push(`/sign-in/tasks/${session.currentTask.key}`);
              return;
            }

            const url = decorateUrl("/portal");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url);
            }
          },
        });
        if (finalizeError) {
          setErrorMessage(finalizeError.message);
        }
      } else if (signIn.status === "needs_second_factor") {
        setErrorMessage(
          "Your password was reset, but additional verification is required. Return to sign in and use your new password.",
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to reset your password. Please try again.",
      );
    }
  }

  function returnToSignIn() {
    signIn.reset();
    setIsResettingPassword(false);
    setEmailAddress("");
    setCodeSent(false);
    setCode("");
    setPassword("");
    setErrorMessage(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(rgba(7,74,96,.58),rgba(7,158,196,.28)),url('/beach-hero-bg.jpg')] bg-cover bg-center px-6 py-16">
      <div className="flex w-full flex-col items-center">
        <p className="mb-6 text-center text-2xl font-bold uppercase tracking-[-0.04em] text-white">
          La Conchita Beach
        </p>
        {isResettingPassword ? (
          <section className="mx-auto w-full max-w-[400px] rounded-2xl bg-white p-8 shadow-xl">
            <h1 className="text-xl font-semibold text-slate-900">Reset your password</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {codeSent
                ? `Enter the reset code sent to ${emailAddress}.`
                : "Enter the email address associated with your account to reset your password."}
            </p>
            {!codeSent && (
              <p className="mt-2 text-sm text-slate-600">
                Forgotten your username? Contact{" "}
                <a className="underline underline-offset-2" href="mailto:admin@laconchitabeach.com">
                  admin@laconchitabeach.com
                </a>
                .
              </p>
            )}

            {errorMessage && (
              <p className="mt-4 text-sm text-red-700" role="alert">
                {errorMessage}
              </p>
            )}

            {!codeSent ? (
              <form className="mt-6" onSubmit={sendResetCode}>
                <label className="block text-sm font-medium text-slate-800" htmlFor="reset-email">
                  Email address
                </label>
                <input
                  autoComplete="email"
                  className={inputClassName}
                  id="reset-email"
                  onChange={(event) => setEmailAddress(event.target.value)}
                  required
                  type="email"
                  value={emailAddress}
                />
                <button className={`${buttonClassName} mt-5`} disabled={fetchStatus === "fetching"}>
                  Send reset code
                </button>
              </form>
            ) : signIn.status === "needs_new_password" ? (
              <form className="mt-6" onSubmit={resetPassword}>
                <label className="block text-sm font-medium text-slate-800" htmlFor="new-password">
                  New password
                </label>
                <input
                  autoComplete="new-password"
                  className={inputClassName}
                  id="new-password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
                <button className={`${buttonClassName} mt-5`} disabled={fetchStatus === "fetching"}>
                  Set new password
                </button>
              </form>
            ) : (
              <form className="mt-6" onSubmit={verifyResetCode}>
                <label className="block text-sm font-medium text-slate-800" htmlFor="reset-code">
                  Reset code
                </label>
                <input
                  autoComplete="one-time-code"
                  className={inputClassName}
                  id="reset-code"
                  inputMode="numeric"
                  onChange={(event) => setCode(event.target.value)}
                  required
                  type="text"
                  value={code}
                />
                <button className={`${buttonClassName} mt-5`} disabled={fetchStatus === "fetching"}>
                  Verify code
                </button>
              </form>
            )}

            <button
              className="mt-5 w-full text-center text-sm text-slate-600 underline underline-offset-4 hover:text-slate-900"
              onClick={returnToSignIn}
              type="button"
            >
              Back to sign in
            </button>
          </section>
        ) : (
          <>
            <SignIn
              path="/sign-in"
              routing="path"
              signUpUrl="/sign-up"
              fallbackRedirectUrl="/portal"
              appearance={{
                variables: {
                  colorPrimary: "#079EC4",
                  colorBackground: "#FFFFFF",
                  fontFamily: "var(--font-body)",
                  borderRadius: "1rem",
                },
              }}
            />
            <p className="mt-5 text-center text-sm text-white">
              <button
                className="underline underline-offset-4 hover:text-white/80"
                onClick={() => {
                  setErrorMessage(null);
                  setIsResettingPassword(true);
                }}
                type="button"
              >
                Forgot username or password?
              </button>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
