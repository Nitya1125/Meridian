import { NextResponse } from 'next/server';
import db from '@/Lib/db';
import { authenticateRequest } from '@/Lib/authRequest';
import { registerConversationMembers } from '@/Lib/socketEmitter';

export async function GET(request) {
    try {
        const { decoded, errorResponse } = await authenticateRequest();
        if (errorResponse) return errorResponse;

        const [user] = await db.query(`SELECT id FROM users WHERE id = ?`, [decoded.id]);

        if (user.length === 0) {
            return NextResponse.json({
                message: 'User not found',
                success: false,
            }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const conversationId = searchParams.get('conversationId');

        if (!conversationId) {
            return NextResponse.json({
                success: false,
                message: 'Conversation Id is not found'
            }, { status: 400 });
        }

        const [conversation] = await db.query(`SELECT id FROM conversations WHERE id = ?`, [conversationId]);

        if (conversation.length === 0) {
            return NextResponse.json({
                success: false,
                message: 'Conversation Not found'
            }, { status: 404 });
        }

        const [activeMembers] = await db.query(
            `SELECT user_id FROM conversation_members WHERE conversation_id = ? AND left_at IS NULL`,
            [conversationId]
        );

        const isMember = activeMembers.some((row) => String(row.user_id) === String(decoded.id));
        if (!isMember) {
            return NextResponse.json({
                success: false,
                message: 'User is not a member of this conversation'
            }, { status: 403 });
        }

        registerConversationMembers(
            conversationId,
            activeMembers.map((m) => m.user_id)
        );

        const [messages] = await db.query(
            `SELECT m.id, m.conversation_id, m.sender_id, CONCAT(u.first_name, ' ', u.last_name) AS sender_name, m.content, m.created_at
             FROM messages m
             JOIN users u ON u.id = m.sender_id
             WHERE m.conversation_id = ? AND m.deleted_at IS NULL
             ORDER BY m.created_at ASC`,
            [conversationId]
        );

        return NextResponse.json({
            success: true,
            message: 'Messages fetched successfully',
            data: messages,
            date: messages
        }, { status: 200 });
    } catch (error) {
        return NextResponse.json({
            success: false,
            message: error.message
        }, { status: 500 });
    }
}
