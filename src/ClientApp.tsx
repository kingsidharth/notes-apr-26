"use client";

import dynamic from "next/dynamic";

// TanStack Router uses the browser history API, so the app must mount on the
// client only. `ssr: false` skips it during the Next.js server render.
const App = dynamic(() => import("@/App"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-slate-500">
      Loading notes…
    </div>
  ),
});

export default function ClientApp() {
  return <App />;
}
