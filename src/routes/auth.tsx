import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, credentialsSchema, PASSWORD_MIN, signInSchema } from "@/lib/validation";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" } =>
    s["mode"] === "signup" ? { mode: "signup" } : {},
  head: () => ({
    meta: [
      { title: "Sign in — Listwise" },
      { name: "description", content: "Sign in or create an account to manage your to-do lists." },
      { property: "og:title", content: "Sign in — Listwise" },
      {
        property: "og:description",
        content: "Sign in or create an account to manage your to-do lists.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = Route.useNavigate();
  const isSignUp = mode === "signup";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Someone who is already signed in has no use for this page.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/lists", replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    setFieldErrors({});
    setFormError(null);
    setConfirmationSentTo(null);
  }, [isSignUp]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    setConfirmationSentTo(null);

    const parsed = (isSignUp ? credentialsSchema : signInSchema).safeParse({ email, password });
    if (!parsed.success) {
      const next: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === "email" || field === "password") && !next[field]) {
          next[field] = issue.message;
        }
      }
      setFieldErrors(next);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) {
          setFormError(authErrorMessage(error.message));
        } else if (data.session) {
          await navigate({ to: "/lists", replace: true });
        } else if (data.user && data.user.identities?.length === 0) {
          setFormError("An account with this email already exists. Try signing in instead.");
        } else {
          setConfirmationSentTo(parsed.data.email);
          setPassword("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) setFormError(authErrorMessage(error.message));
        else await navigate({ to: "/lists", replace: true });
      }
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6">
        <Link to="/" className="font-display text-xl font-semibold text-foreground">
          Listwise
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold text-card-foreground">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isSignUp
              ? "Sign up with your email to start making lists."
              : "Sign in to get back to your lists."}
          </p>

          {confirmationSentTo ? (
            <Alert className="mt-5" role="status">
              <MailCheck className="size-4" aria-hidden="true" />
              <AlertTitle>Check your email</AlertTitle>
              <AlertDescription>
                We sent a confirmation link to {confirmationSentTo}. Open it to finish creating your
                account, then sign in.
              </AlertDescription>
            </Alert>
          ) : null}

          {formError ? (
            <Alert variant="destructive" className="mt-5">
              <AlertTitle>
                {isSignUp ? "Couldn't create your account" : "Couldn't sign in"}
              </AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={fieldErrors.email ? true : undefined}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
              />
              {fieldErrors.email ? (
                <p id="email-error" role="alert" className="text-sm text-destructive">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={fieldErrors.password ? true : undefined}
                aria-describedby={fieldErrors.password ? "password-error" : "password-hint"}
              />
              {fieldErrors.password ? (
                <p id="password-error" role="alert" className="text-sm text-destructive">
                  {fieldErrors.password}
                </p>
              ) : isSignUp ? (
                <p id="password-hint" className="text-sm text-muted-foreground">
                  At least {PASSWORD_MIN} characters.
                </p>
              ) : null}
            </div>

            <Button type="submit" disabled={submitting} className="mt-1">
              {submitting
                ? isSignUp
                  ? "Creating account…"
                  : "Signing in…"
                : isSignUp
                  ? "Create account"
                  : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isSignUp ? "Already have an account? " : "New to Listwise? "}
            {isSignUp ? (
              <Link
                to="/auth"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            ) : (
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
