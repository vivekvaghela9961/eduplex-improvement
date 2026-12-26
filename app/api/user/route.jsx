import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { requireAuthenticatedUser } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { user, email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    let body = {};
    try {
        body = await req.json();
    } catch {
        body = {};
    }

    const name =
        (typeof user.fullName === 'string' && user.fullName.trim()) ||
        (typeof body?.name === 'string' && body.name.trim()) ||
        email.split('@')[0];

    // Check if the authenticated user already exists
    const users = await db.select().from(usersTable)
        .where(eq(usersTable.email, email));

    if (users.length === 0) {
        const result = await db.insert(usersTable).values({
            name,
            email,
        }).returning(usersTable);

        return NextResponse.json(result);
    }

    return NextResponse.json(users[0]);
}