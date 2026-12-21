import "server-only";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/client";

export async function logActivity(actorId: string, message: string) {
  await (await collections.activity()).insertOne({
    _id: new ObjectId(),
    actorId: new ObjectId(actorId),
    message,
    at: new Date(),
  });
}
