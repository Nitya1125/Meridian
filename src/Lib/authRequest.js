import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

/**
 * Verifies the incoming HttpOnly `token` cookie for authenticated API routes.
 * Returns cleanly typed 401/503 JSON error responses on missing, invalid, or
 * expired tokens rather than throwing unhandled 500 errors.
 */
export async function authenticateRequest() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        return {
            decoded: null,
            errorResponse: NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            ),
        };
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        return {
            decoded: null,
            errorResponse: NextResponse.json(
                { success: false, message: "Authentication service is not configured" },
                { status: 503 }
            ),
        };
    }

    try {
        const decoded = jwt.verify(token, secret);
        return { decoded, errorResponse: null };
    } catch (error) {
        if (
            error?.name === "JsonWebTokenError" ||
            error?.name === "TokenExpiredError" ||
            error?.name === "NotBeforeError"
        ) {
            return {
                decoded: null,
                errorResponse: NextResponse.json(
                    { success: false, message: "Invalid or expired token" },
                    { status: 401 }
                ),
            };
        }
        throw error;
    }
}

