import { Suspense } from "react";
import { VerifyEmailClient } from "./VerifyEmailClient";

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
          <p className="text-sm text-zinc-500">Loading…</p>
        </div>
      }
    >
      <VerifyEmailClient />
    </Suspense>
  );
}
