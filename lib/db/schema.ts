import { sql } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () =>
  integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`);

export const users = sqliteTable("users", {
  id: id(),
  fullName: text("full_name").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

export const events = sqliteTable("events", {
  id: id(),
  name: text("name").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  budget: text("budget"),
  status: text("status", { enum: ["open", "drawn"] })
    .notNull()
    .default("open"),
  drawnAt: integer("drawn_at", { mode: "timestamp" }),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: createdAt(),
});

export const eventMembers = sqliteTable(
  "event_members",
  {
    id: id(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    canManageEvent: integer("can_manage_event", { mode: "boolean" })
      .notNull()
      .default(false),
    isDrawParticipant: integer("is_draw_participant", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("member_event_user_uq").on(t.eventId, t.userId)],
);

export const wishlists = sqliteTable("wishlists", {
  memberId: text("member_id")
    .primaryKey()
    .references(() => eventMembers.id, { onDelete: "cascade" }),
  url1: text("url1").notNull(),
  url2: text("url2").notNull(),
  url3: text("url3").notNull(),
  updatedAt: createdAt(),
});

export const assignments = sqliteTable(
  "assignments",
  {
    id: id(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    giverMemberId: text("giver_member_id")
      .notNull()
      .references(() => eventMembers.id, { onDelete: "cascade" }),
    recipientMemberId: text("recipient_member_id")
      .notNull()
      .references(() => eventMembers.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("assign_event_giver_uq").on(t.eventId, t.giverMemberId),
    uniqueIndex("assign_event_recipient_uq").on(t.eventId, t.recipientMemberId),
  ],
);
