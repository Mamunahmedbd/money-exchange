import type { ObjectId } from "mongodb";
import type { Currency } from "../money";

export type TransactionType = "payment" | "receive";
export type EntryKind = "due" | "settlement";

export interface UserDoc {
  _id: ObjectId;
  username: string;
  name: string;
  passwordHash: string;
  failedAttempts?: number;
  lockedUntil?: Date | null;
  createdAt: Date;
}

export interface SessionDoc {
  /** SHA-256 of the cookie token. */
  _id: string;
  userId: ObjectId;
  expiresAt: Date;
}

interface Stamps {
  createdById: ObjectId;
  createdAt: Date;
  updatedById?: ObjectId;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface TransactionDoc extends Stamps {
  _id: ObjectId;
  date: string;
  type: TransactionType;
  currency: Currency;
  amountMinor: number;
  paidById: ObjectId;
  note: string;
}

export interface PartnerEntryDoc extends Stamps {
  _id: ObjectId;
  date: string;
  kind: EntryKind;
  debtorId: ObjectId;
  currency: Currency;
  amountMinor: number;
  note: string;
}

export interface RateDoc {
  _id: ObjectId;
  rate: number;
  updatedById: ObjectId;
  updatedAt: Date;
}

export interface ActivityDoc {
  _id: ObjectId;
  actorId: ObjectId;
  message: string;
  at: Date;
}
