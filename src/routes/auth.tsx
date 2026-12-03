import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, Shield, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "../integrations/supabase/client";
import { lovable } from "../integrations/lovable/index";
import { setDemoUser } from "../lib/data";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ROLE_LABELS, type AppRole } from "../lib/cricket";
import heroImage from "../assets/hero-stadium.jpg";
import { TimeClock } from "../components/layout/TimeClock";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — CrickIQ" },
      {
        name: "description",
        content: "Sign in to CrickIQ to manage squads, fixtures, live scoring and AI analysis.",
      },
      { property: "og:title", content: "Sign in — CrickIQ" },
      {
        property: "og:description",
        content: "Access your cricket analytics and team management workspace.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState<AppRole>("coach");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome back");
    navigate({ to: "/dashboard" });
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: fullName, organization, role },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      toast.success("Account created");
      navigate({ to: "/dashboard" });
    } else {
      toast.success("Account created! You can sign in now.");
    }
  }

  function enterAsDemo(demoRole: AppRole) {
    const roleNames: Record<AppRole, { name: string; org: string }> = {
      coach: { name: "Rahul Sharma", org: "National High Performance Centre" },
      analyst: { name: "David Miller", org: "Strategic Analytics Unit" },
      management: { name: "Vikram Mehta", org: "Cricket Operations Board" },
      player: { name: "Surya Yadav", org: "International Squad" },
    };
    const info = roleNames[demoRole];
    setDemoUser({
      id: `demo-${demoRole}-${Date.now()}`,
      email: `${demoRole}@crickiq.app`,
      full_name: info.name,
      organization: info.org,
      role: demoRole,
    });
    toast.success(`Signed in as ${ROLE_LABELS[demoRole]} (${info.name})`);
    navigate({ to: "/dashboard" });
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("Google sign-in failed");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="relative grid min-h-screen lg:grid-cols-2">
      <div className="absolute top-4 right-4 z-30">
        <TimeClock />
      </div>
      <div className="relative hidden lg:block">
        <img
          src={heroImage}
          alt="Floodlit cricket stadium"
          className="absolute inset-0 size-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/70 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            <span className="font-display text-xl font-semibold">CrickIQ</span>
          </Link>
          <div>
            <h2 className="max-w-md text-4xl font-semibold leading-tight">
              Selection calls backed by three years of international data.
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              India · Australia · England · Pakistan · New Zealand
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl font-semibold">Welcome to CrickIQ</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in, create an account, or test instantly with a demo role.
          </p>

          {/* Quick Demo Access Bar */}
          <div className="mt-6 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <UserCheck className="size-4" /> Quick Instant Access (No signup needed)
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => enterAsDemo("coach")}
                className="w-full justify-start text-xs"
              >
                🏏 Head Coach
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => enterAsDemo("analyst")}
                className="w-full justify-start text-xs"
              >
                📊 Senior Analyst
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => enterAsDemo("management")}
                className="w-full justify-start text-xs"
              >
                🏛️ Management
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => enterAsDemo("player")}
                className="w-full justify-start text-xs"
              >
                🧢 Player Profile
              </Button>
            </div>
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or continue with credentials{" "}
            <span className="h-px flex-1 bg-border" />
          </div>

          <Tabs defaultValue="signin" className="mt-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Create account</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={signIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={signUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org">Team / organisation</Label>
                  <Input
                    id="org"
                    placeholder="e.g. State Academy"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Your role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as AppRole)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(ROLE_LABELS) as AppRole[]).map((r) => (
                        <SelectItem key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email2">Email</Label>
                  <Input
                    id="email2"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password2">Password</Label>
                  <Input
                    id="password2"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating…" : "Create account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>
          <Button variant="outline" className="w-full" onClick={google}>
            Continue with Google
          </Button>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/" className="underline">
              Back to overview
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
