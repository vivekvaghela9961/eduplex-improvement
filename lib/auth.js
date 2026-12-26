import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function requireAuthenticatedUser() {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;

    if (!user || !email) {
        return {
            user: null,
            email: null,
            errorResponse: NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            ),
        };
    }

    return { user, email, errorResponse: null };
}
