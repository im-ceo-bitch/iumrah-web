import Link from "next/link";
import { CupertinoIcon } from "@/components/CupertinoIcon";

export default function NotFound() {
  return (
    <main className="not-found">
      <p>404</p>
      <h1>Journey not found.</h1>
      <Link href="/ru">iumrah <CupertinoIcon name="chevronRight" size={17} /></Link>
    </main>
  );
}
