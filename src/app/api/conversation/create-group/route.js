import { NextResponse } from "next/server";
import db from "@/Lib/db";
import { authenticateRequest } from "@/Lib/authRequest";
import { emitConversationCreated } from "@/Lib/socketEmitter";

export async function POST(request) {
    try {
        const { decoded, errorResponse } = await authenticateRequest();
        if (errorResponse) return errorResponse;

        const { organizationId, name, memberIds } = await request.json();

        if (!organizationId || !name?.trim() || !Array.isArray(memberIds) || memberIds.length === 0) {
            return NextResponse.json({
                success: false,
                message: "All fields are required"
            }, { status: 400 });
        }

        const [user] = await db.query(
            `SELECT id, first_name, last_name, email FROM users WHERE id = ?`,
            [decoded.id]
        );

        if (user.length === 0) {
            return NextResponse.json({
                message: "User is not present",
                success: false
            }, { status: 404 });
        }

        const [organizationRows] = await db.query(
            `SELECT id FROM organization_members WHERE organization_id = ? AND user_id = ?`,
            [organizationId, decoded.id]
        );

        if (organizationRows.length === 0) {
            return NextResponse.json({
                success: false,
                message: "You are not a member of this organization"
            }, { status: 403 });
        }

        const uniqueMemberIds = [...new Set(memberIds.map(String))];
        const placeholder = uniqueMemberIds.map(() => "?").join(",");

        const [member] = await db.query(
            `SELECT user_id FROM organization_members WHERE organization_id = ? AND user_id IN (${placeholder})`,
            [organizationId, ...uniqueMemberIds]
        );

        if (member.length !== uniqueMemberIds.length) {
            return NextResponse.json({
                success: false,
                message: "One or more selected members do not belong to this organization"
            }, { status: 403 });
        }

        const connection = await db.getConnection();
        let conversationId;
        let memberRows;
        try {
            await connection.beginTransaction();
            const [result] = await connection.query(
                `INSERT INTO conversations (organization_id, type, name, created_by) VALUES (?, 'group', ?, ?)`,
                [organizationId, name.trim(), decoded.id]
            );
            conversationId = result.insertId;

            memberRows = [
                [conversationId, decoded.id, "owner"],
                ...uniqueMemberIds
                    .filter((id) => id !== String(decoded.id))
                    .map((id) => [conversationId, id, "member"]),
            ];

            const placeholders = memberRows.map(() => "(?, ?, ?)").join(", ");
            const values = memberRows.flat();

            await connection.query(
                `INSERT INTO conversation_members (conversation_id, user_id, role) VALUES ${placeholders}`,
                values
            );

            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

        const allMemberIds = memberRows.map((row) => String(row[1]));
        const creatorName = `${user[0].first_name || ""} ${user[0].last_name || ""}`.trim() || user[0].email;
        const groupPayload = {
            id: String(conversationId),
            conversationId,
            conversation_id: conversationId,
            organization_id: organizationId,
            type: "group",
            name: name.trim(),
            created_by: decoded.id,
            creator_name: creatorName,
            user_role: "owner",
            memberCount: allMemberIds.length,
            memberIds: allMemberIds,
            last_message_id: null,
            last_message_at: null,
            last_message_content: null,
            created_at: new Date().toISOString(),
        };

        // Real-time Socket.IO notification to all members (including creator tabs)
        emitConversationCreated(allMemberIds, groupPayload);

        return NextResponse.json({
            success: true,
            message: "Group created successfully",
            data: groupPayload
        }, { status: 201 });
    } catch (error) {
        console.error("Create group error:", error);
        return NextResponse.json({
            success: false,
            message: "Internal Server Error"
        }, { status: 500 });
    }
}
