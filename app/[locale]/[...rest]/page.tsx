import { notFound } from "next/navigation";

/** Sends unknown paths to the translated app/[locale]/not-found.tsx. */
export default function CatchAll() {
  notFound();
}
