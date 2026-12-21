import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware replacements for the next/link and next/navigation helpers. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
