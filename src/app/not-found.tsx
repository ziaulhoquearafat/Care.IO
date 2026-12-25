import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-content-center gap-3 p-6 text-center">
      <h1 className="text-4xl font-semibold">There’s no room with that number.</h1>
      <p className="text-muted-foreground">The page may have moved, or the address has a typo.</p>
      <Link href="/" className="underline underline-offset-4">
        Go to the home page
      </Link>
    </main>
  );
}
