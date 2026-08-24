import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { ApiWithIdParam } from '@/types/types';

/* Only these fields may be set from a request body */
const ALLOWED_FIELDS = ['first_name', 'last_name'] as const;

/**
 * Picks the allowed fields out of a request body so that clients cannot set
 * arbitrary document fields or inject MongoDB update operators (e.g. `$unset`).
 */
function pickAllowedFields(body: unknown) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return null;
    }
    const source = body as Record<string, unknown>;
    const update: Record<string, string> = {};
    for (const field of ALLOWED_FIELDS) {
        const value = source[field];
        if (value === undefined) continue;
        if (typeof value !== 'string') return null;
        update[field] = value;
    }
    return Object.keys(update).length > 0 ? update : null;
}

/* Get a model by its ID */
export async function GET(req: NextRequest, { params }: ApiWithIdParam) {
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    await dbConnect();
    try {
        const user = await User.findById(id);
        if (!user) {
            return NextResponse.json({ success: false }, { status: 404 });
        }
        return NextResponse.json({ success: true, data: user });
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
}

/* Edit a model by its ID */
export async function PUT(req: NextRequest, { params }: ApiWithIdParam) {
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    await dbConnect();
    let body: unknown;
    try {
        body = await req.json();
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    const update = pickAllowedFields(body);
    if (!update) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    try {
        const user = await User.findByIdAndUpdate(id, update, {
            new: true,
            runValidators: true,
        });
        if (!user) {
            return NextResponse.json({ success: false }, { status: 404 });
        }
        return NextResponse.json({ success: true, data: user });
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
}

/* Delete a model by its ID */
export async function DELETE(req: NextRequest, { params }: ApiWithIdParam) {
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
    await dbConnect();
    try {
        const result = await User.deleteOne({ _id: id });
        if (result.deletedCount === 0) {
            return NextResponse.json({ success: false }, { status: 404 });
        }
        return NextResponse.json({ success: true, data: {} });
    } catch (error) {
        return NextResponse.json({ success: false }, { status: 400 });
    }
}
