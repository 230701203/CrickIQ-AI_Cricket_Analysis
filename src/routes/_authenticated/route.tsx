import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user) return { user: data.user };
    } catch {
      // Check local fallback
    }

    if (typeof window !== "undefined") {
      const demo = localStorage.getItem("crickiq_demo_user");
      if (demo) {
        try {
          return { user: JSON.parse(demo) };
        } catch {
          // parse error
        }
      }
    }

    throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});
