import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(rgba(7,74,96,.58),rgba(7,158,196,.28)),url('/beach-hero-bg.jpg')] bg-cover bg-center px-6 py-16">
      <div>
        <p className="mb-6 text-center text-2xl font-bold uppercase tracking-[-0.04em] text-white">La Conchita Beach</p>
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
          <a
            href="mailto:admin@laconchitabeach.com?subject=Account%20access%20help"
            className="underline underline-offset-4 hover:text-white/80"
          >
            Forgot username or password?
          </a>
        </p>
      </div>
    </main>
  );
}
