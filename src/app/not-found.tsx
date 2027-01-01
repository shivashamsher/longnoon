import type { Metadata } from "next";
import Link from "next/link";
import { Cast } from "@/components/Cast";

export const metadata: Metadata = { title: "In the shade | Longnoon" };

export default function NotFound() {
  return (
    <main className="shade-page">
      <h1 className="sr">In the shade</h1>
      <Cast lines={["In the", "shade"]} />
      <div><p className="lead">No sun reaches this page. It was moved, or it never existed.</p><Link className="text-link" href="/">Back to the light</Link></div>
    </main>
  );
}
