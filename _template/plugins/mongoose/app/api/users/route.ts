import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';

/* Only these fields may be set from a request body */
const ALLOWED_FIELDS = ['first_name', 'last_name'] as const;

/**
 * Picks the allowed fields out of a request body so that clients cannot set
 * arbitrary document fields on the created user.
 */
function pickAllowedFields(body: unknown) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return null;
    }
    const source = body as Record<string, unknown>;
    const user: Record<string, string> = {};
    for (const field of ALLOWED_FIELDS) {
        const value = source[field];
        if (typeof value !== 'string') return null;
        user[field] = value;
    }
    return user;
}

export async function GET() {
    await dbConnect();
    try {
        const users = await User.find({}); /* find all the data in our database */
        return NextResponse.json({ success: true, data: users });
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
}

export async function POST(req: NextRequest) {
    await dbConnect();
    let body: unknown;
    try {
        body = await req.json();
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    const newUser = pickAllowedFields(body);
    if (!newUser) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    try {
        const user = await User.create(newUser); /* create a new model in the database */
        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
}
