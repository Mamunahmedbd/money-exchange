import "server-only";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/client";
import type { ActivityCode, ActivityData } from "@/lib/db/types";

export async function logActivity(actorId: string, code: ActivityCode, data: ActivityData = {}) {
  await (await collections.activity()).insertOne({
    _id: new ObjectId(),
    actorId: new ObjectId(actorId),
    code,
    data,
    at: new Date(),
  });
}
