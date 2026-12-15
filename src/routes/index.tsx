import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ListChecks, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Listwise — Simple to-do lists" },
      {
        name: "description",
        content:
          "Create lists, add tasks and tick them off. Listwise keeps your to-dos private to your account.",
      },
      { property: "og:title", content: "Listwise — Simple to-do lists" },
      {
        property: "og:description",
        content:
          "Create lists, add tasks and tick them off. Listwise keeps your to-dos private to your account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  {
    icon: ListChecks,
    title: "Lists for everything",
    text: "Group tasks into as many lists as you need and rename them any time.",
  },
  {
    icon: CheckCircle2,
    title: "See what's left",
    text: "Every list shows how many tasks are still open, at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Private to you",
    text: "Your lists are tied to your account. Nobody else can see or change them.",
  },
];

function Index() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSignedIn(data.session !== null));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <span className="font-display text-xl font-semibold text-foreground">Listwise</span>
        <Button asChild variant="outline" size="sm">
          {signedIn ? <Link to="/lists">My lists</Link> : <Link to="/auth">Sign in</Link>}
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">To-do lists</p>
          <h1 className="mt-3 text-4xl leading-tight font-semibold text-balance text-foreground sm:text-6xl">
            Write it down. Tick it off. Move on.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Listwise is a calm place for your to-dos. Make a list, add what needs doing, and watch
            the count go down.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {signedIn ? (
              <Button asChild size="lg">
                <Link to="/lists">Open my lists</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Create a free account
                  </Link>
                </Button>
                <Button asChild size="lg" variant="ghost">
                  <Link to="/auth">I already have one</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <ul className="mt-16 grid gap-4 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-xl border bg-card p-5">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold text-card-foreground">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
