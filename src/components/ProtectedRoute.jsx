import { useEffect } from "react";

export function ProtectedRoute({ currentUser, children }) {
  useEffect(() => {
    if (!currentUser) {
      window.location.replace("/login");
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <main className="relative grid min-h-screen place-items-center bg-background px-5 text-text-main">
        <p className="text-sm text-text-muted">Redirecting to login...</p>
      </main>
    );
  }

  return children;
}
