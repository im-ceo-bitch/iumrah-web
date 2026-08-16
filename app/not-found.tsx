import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p>404</p>
      <h1>Journey not found.</h1>
      <Link href="/ru">iumrah →</Link>
    </main>
  );
}
