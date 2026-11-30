import { NextResponse } from 'next/server';
import db from "@/Lib/db";
import { authenticateRequest } from "@/Lib/authRequest";
import { registerConversationMembers } from "@/Lib/socketEmitter";

export async function GET() {
    try {
        const { decoded, errorResponse } = await authenticateRequest();
        if (errorResponse) return errorResponse;

        const [user] = await db.query(`SELECT id FROM users WHERE id = ?`, [decoded.id]);

        if (user.length === 0) {
            return NextResponse.json({
                message: 'User Not found',
                success: false
            }, { status: 404 });
        }

        const [organizationRow] = await db.query(
            `SELECT organization_id FROM organization_members WHERE user_id = ?`,
            [decoded.id]
        );

        if (organizationRow.length === 0) {
            return NextResponse.json({
                success: false,
                message: 'No organization Found'
            }, { status: 404 });
        }

        const [conversations] = await db.query(
            `SELECT
                c.id AS conversation_id,
                c.organization_id,
                c.type,
                c.name,
                c.created_by,
                c.last_message_id,
                c.last_message_at,
                cm.role AS user_role,
                (SELECT COUNT(*) FROM conversation_members cm2 WHERE cm2.conversation_id = c.id AND cm2.left_at IS NULL) AS member_count,
                (SELECT m.content FROM messages m WHERE m.id = c.last_message_id AND m.deleted_at IS NULL LIMIT 1) AS last_message_content,
                (SELECT cm3.user_id FROM conversation_members cm3 WHERE cm3.conversation_id = c.id AND cm3.user_id != ? AND cm3.left_at IS NULL LIMIT 1) AS peer_user_id
             FROM conversations c
             JOIN conversation_members cm ON cm.conversation_id = c.id
             WHERE cm.user_id = ?
               AND cm.left_at IS NULL
               AND c.organization_id IN (SELECT organization_id FROM organization_members WHERE user_id = ?)
             ORDER BY c.last_message_at DESC, c.id DESC`,
            [decoded.id, decoded.id, decoded.id]
        );

        // Prime in-memory socket membership registry so typing indicators work immediately
        if (conversations.length > 0) {
            const convIds = conversations.map((c) => c.conversation_id);
            const placeholders = convIds.map(() => '?').join(',');
            const [memberRows] = await db.query(
                `SELECT conversation_id, user_id FROM conversation_members WHERE conversation_id IN (${placeholders}) AND left_at IS NULL`,
                convIds
            );
            const grouped = new Map();
            for (const row of memberRows) {
                const key = String(row.conversation_id);
                if (!grouped.has(key)) grouped.set(key, []);
                grouped.get(key).push(row.user_id);
            }
            for (const [convId, memberIds] of grouped.entries()) {
                registerConversationMembers(convId, memberIds);
            }
        }

        return NextResponse.json({
            success: true,
            message: "Conversations fetched successfully",
            data: conversations
        }, { status: 200 });
    } catch (error) {
        return NextResponse.json({
            success: false,
            message: error.message
        }, { status: 500 });
    }
}
