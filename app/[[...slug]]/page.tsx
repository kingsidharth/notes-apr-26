import ClientApp from "@/ClientApp";

// A catch-all route so every path (e.g. /notes/abc123) is served the same
// single-page app. Next.js handles the shell; TanStack Router takes over on
// the client and drives all in-app navigation.
export default function CatchAll() {
  return <ClientApp />;
}
