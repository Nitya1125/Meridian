import { NextResponse } from "next/server";
import db from '@/Lib/db';
import { authenticateRequest } from '@/Lib/authRequest';
import { emitMessageCreated } from '@/Lib/socketEmitter';

export async function POST(request) {
    try {
        const { decoded, errorResponse } = await authenticateRequest();
        if (errorResponse) return errorResponse;

        const [user] = await db.query(`SELECT id FROM users WHERE id = ?`, [decoded.id]);

        if (user.length === 0) {
            return NextResponse.json({
                success: false,
                message: 'User not found'
            }, { status: 404 });
        }

        const { conversationId, content } = await request.json();

        if (!conversationId || !content?.trim()) {
            return NextResponse.json({
                success: false,
                message: 'Message content is required'
            }, { status: 400 });
        }

        const [conversation] = await db.query(`SELECT id, organization_id FROM conversations WHERE id = ?`, [conversationId]);

        if (conversation.length === 0) {
            return NextResponse.json({
                success: false,
                message: 'No conversation found'
            }, { status: 404 });
        }

        const [membersRows] = await db.query(
            `SELECT user_id FROM conversation_members WHERE conversation_id = ? AND left_at IS NULL`,
            [conversationId]
        );

        const isMember = membersRows.some((m) => String(m.user_id) === String(decoded.id));
        if (!isMember) {
            return NextResponse.json({
                success: false,
                message: 'Not a member of this conversation'
            }, { status: 403 });
        }

        const [result] = await db.query(
            `INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)`,
            [conversationId, decoded.id, content.trim()]
        );

        await db.query(
            `UPDATE conversations SET last_message_id = ?, last_message_at = CURRENT_TIMESTAMP(3) WHERE id = ?`,
            [result.insertId, conversationId]
        );

        const [newMessage] = await db.query(
            `SELECT m.id, m.conversation_id, m.sender_id, CONCAT(u.first_name, ' ', u.last_name) AS sender_name, m.content, m.created_at
             FROM messages m
             JOIN users u ON u.id = m.sender_id
             WHERE m.id = ?`,
            [result.insertId]
        );

        const savedMessage = {
            ...newMessage[0],
            organization_id: conversation[0].organization_id,
        };

        // Broadcast real-time message delivery to every member of this conversation
        const memberIds = membersRows.map((m) => m.user_id);
        emitMessageCreated(memberIds, savedMessage);

        return NextResponse.json({
            success: true,
            message: "Message sent successfully",
            data: savedMessage
        }, { status: 201 });
    } catch (error) {
        console.error('Send message error:', error);
        return NextResponse.json({
            success: false,
            message: error.message || "Internal Server Error"
        }, { status: 500 });
    }
}
