import { sql } from "drizzle-orm";
import { boolean, check, integer, json, pgTable, text, timestamp, unique, varchar } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    subscriptionId: varchar(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull().$onUpdate(() => new Date()),
});


export const coursesTable = pgTable("courses", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    cid: varchar().notNull().unique(),
    name: varchar(),
    description: varchar(),
    noOfChapters: integer().notNull(),
    includeVideo: boolean().default(false),
    level: varchar().notNull(),
    category: varchar(),
    courseJson: json(),
    bannerImageUrl: text().default(''),
    courseContent: json().default({}),
    generationStatus: varchar({ length: 20 }).default('idle').notNull(),
    userEmail: varchar('userEmail').references(() => usersTable.email).notNull(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
    check(
        'courses_generationStatus_check',
        sql`${table.generationStatus} IN ('idle', 'generating', 'completed', 'failed')`
    ),
]);

export const enrollCourseTable = pgTable('enrollCourse', {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    cid: varchar('cid').references(() => coursesTable.cid),
    userEmail: varchar('userEmail').references(() => usersTable.email).notNull(),
    completedChapters: json(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
    unique('enrollCourse_cid_userEmail_unique').on(table.cid, table.userEmail),
]);

export const quizAttemptsTable = pgTable('quizAttempts', {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    cid: varchar('cid').references(() => coursesTable.cid, { onDelete: 'cascade' }).notNull(),
    userEmail: varchar('userEmail').references(() => usersTable.email, { onDelete: 'cascade' }).notNull(),
    chapterIndex: integer().notNull(),
    score: integer().notNull(),
    totalQuestions: integer().notNull(),
    createdAt: timestamp().defaultNow().notNull(),
});
