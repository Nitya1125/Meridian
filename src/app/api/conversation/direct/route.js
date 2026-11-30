import { NextResponse } from "next/server";
import db from "@/Lib/db";
import { authenticateRequest } from "@/Lib/authRequest";
import { emitConversationCreated, registerConversationMembers } from "@/Lib/socketEmitter";

async function resolveDirectConversationType(connection) {
    try {
        const [cols] = await connection.query(
            `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conversations' AND COLUMN_NAME = 'type' LIMIT 1`
        );
        const colType = String(cols?.[0]?.COLUMN_TYPE || "").toLowerCase();
        if (colType.includes("'dm'")) return "dm";
        if (colType.includes("'direct'")) return "direct";
    } catch {
        // Fallback safely if metadata lookup isn't permitted
    }
    return "direct";
}

export async function POST(request) {
    try {
        const { decoded, errorResponse } = await authenticateRequest();
        if (errorResponse) return errorResponse;

        const { organizationId, targetUserId } = await request.json();

        if (!organizationId || !targetUserId) {
            return NextResponse.json({
                success: false,
                message: "Organization ID and target user ID are required"
            }, { status: 400 });
        }

        const [callerRows] = await db.query(
            `SELECT id, first_name, last_name, email FROM users WHERE id = ?`,
            [decoded.id]
        );
        if (callerRows.length === 0) {
            return NextResponse.json({
                success: false,
                message: "User not found"
            }, { status: 404 });
        }

        const isSelfDm = String(decoded.id) === String(targetUserId);

        // Ensure both users are members of the same organization
        const checkUserIds = isSelfDm ? [decoded.id] : [decoded.id, targetUserId];
        const placeholders = checkUserIds.map(() => "?").join(",");
        const [orgMembers] = await db.query(
            `SELECT user_id FROM organization_members WHERE organization_id = ? AND user_id IN (${placeholders})`,
            [organizationId, ...checkUserIds]
        );

        if (orgMembers.length !== checkUserIds.length) {
            return NextResponse.json({
                success: false,
                message: "Both users must belong to this organization"
            }, { status: 403 });
        }

        // Check if a DM conversation between these users already exists in this org
        let existing = [];
        if (isSelfDm) {
            const [rows] = await db.query(
                `SELECT c.id AS conversation_id, c.organization_id, c.type, c.last_message_id, c.last_message_at
                 FROM conversations c
                 JOIN conversation_members cm ON cm.conversation_id = c.id AND cm.user_id = ? AND cm.left_at IS NULL
                 WHERE c.organization_id = ?
                   AND c.type IN ('dm', 'direct')
                   AND (SELECT COUNT(*) FROM conversation_members cm2 WHERE cm2.conversation_id = c.id AND cm2.left_at IS NULL) = 1
                 LIMIT 1`,
                [decoded.id, organizationId]
            );
            existing = rows;
        } else {
            const [rows] = await db.query(
                `SELECT c.id AS conversation_id, c.organization_id, c.type, c.last_message_id, c.last_message_at
                 FROM conversations c
                 JOIN conversation_members cm1 ON cm1.conversation_id = c.id AND cm1.user_id = ? AND cm1.left_at IS NULL
                 JOIN conversation_members cm2 ON cm2.conversation_id = c.id AND cm2.user_id = ? AND cm2.left_at IS NULL
                 WHERE c.organization_id = ?
                   AND c.type IN ('dm', 'direct')
                 LIMIT 1`,
                [decoded.id, targetUserId, organizationId]
            );
            existing = rows;
        }

        const participantIds = isSelfDm ? [String(decoded.id)] : [String(decoded.id), String(targetUserId)];

        if (existing.length > 0) {
            const conv = existing[0];
            registerConversationMembers(conv.conversation_id, participantIds);
            return NextResponse.json({
                success: true,
                message: "Direct conversation loaded",
                data: {
                    conversationId: conv.conversation_id,
                    conversation_id: conv.conversation_id,
                    organization_id: conv.organization_id,
                    type: conv.type,
                    peer_user_id: targetUserId,
                    last_message_id: conv.last_message_id,
                    last_message_at: conv.last_message_at,
                    created: false,
                }
            }, { status: 200 });
        }

        // Create new DM conversation
        const connection = await db.getConnection();
        let conversationId;
        let dmType;
        try {
            await connection.beginTransaction();
            dmType = await resolveDirectConversationType(connection);

            const [result] = await connection.query(
                `INSERT INTO conversations (organization_id, type, name, created_by) VALUES (?, ?, NULL, ?)`,
                [organizationId, dmType, decoded.id]
            );
            conversationId = result.insertId;

            if (isSelfDm) {
                await connection.query(
                    `INSERT INTO conversation_members (conversation_id, user_id, role) VALUES (?, ?, 'owner')`,
                    [conversationId, decoded.id]
                );
            } else {
                await connection.query(
                    `INSERT INTO conversation_members (conversation_id, user_id, role) VALUES (?, ?, 'member'), (?, ?, 'member')`,
                    [conversationId, decoded.id, conversationId, targetUserId]
                );
            }

            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

        const dmPayload = {
            id: String(conversationId),
            conversationId,
            conversation_id: conversationId,
            organization_id: organizationId,
            type: dmType,
            peer_user_id: targetUserId,
            created_by: decoded.id,
            memberIds: participantIds,
            last_message_id: null,
            last_message_at: null,
            created_at: new Date().toISOString(),
            created: true,
        };

        emitConversationCreated(participantIds, dmPayload);

        return NextResponse.json({
            success: true,
            message: "Direct conversation created",
            data: dmPayload
        }, { status: 201 });
    } catch (error) {
        console.error("Create/fetch DM conversation error:", error);
        return NextResponse.json({
            success: false,
            message: "Internal Server Error"
        }, { status: 500 });
    }
}
