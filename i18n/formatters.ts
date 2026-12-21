import "server-only";
import { getLocale } from "next-intl/server";
import { env } from "@/lib/env";
import { createFormatters } from "@/lib/format";

export async function getFormatters() {
  return createFormatters(await getLocale(), env.timeZone);
}
