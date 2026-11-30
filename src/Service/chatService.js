import {
    isDemoPreviewSession,
    getDemoConversations,
    createDemoGroup,
    getOrCreateDemoDirect,
    getDemoMessages,
    sendDemoMessage,
} from "./demoPreview";

// Get all conversations
export const getConversations = async () => {
    if (isDemoPreviewSession()) {
        return {
            success: true,
            message: "Conversations fetched successfully",
            data: getDemoConversations(),
        };
    }

    const response = await fetch("/api/conversation/list", {
        method: "GET",
        credentials: "include"
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch conversations");
    }

    return result;
};

// Create a group conversation
export const createGroup = async (organizationId, name, memberIds) => {
    if (isDemoPreviewSession()) {
        const group = createDemoGroup(organizationId, name, memberIds);
        return {
            success: true,
            message: "Group created successfully",
            data: group,
        };
    }

    const response = await fetch("/api/conversation/create-group", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            organizationId,
            name,
            memberIds
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to create group");
    }

    return result;
};

// Find or create a 1-on-1 direct conversation
export const getOrCreateDirectConversation = async (organizationId, targetUserId) => {
    if (isDemoPreviewSession()) {
        const dm = getOrCreateDemoDirect(organizationId, targetUserId);
        return {
            success: true,
            message: "Direct conversation ready",
            data: dm,
        };
    }

    const response = await fetch("/api/conversation/direct", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            organizationId,
            targetUserId
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to open direct conversation");
    }

    return result;
};

// Get all messages for a conversation
export const getMessages = async (conversationId) => {
    if (isDemoPreviewSession()) {
        return {
            success: true,
            message: "Messages fetched successfully",
            data: getDemoMessages(conversationId),
        };
    }

    const response = await fetch(`/api/message/list?conversationId=${encodeURIComponent(conversationId)}`, {
        method: "GET",
        credentials: "include"
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch messages");
    }

    return result;
};

// Send a message to a conversation
export const sendMessage = async (conversationId, content) => {
    if (isDemoPreviewSession()) {
        const msg = sendDemoMessage(conversationId, content);
        return {
            success: true,
            message: "Message sent successfully",
            data: msg,
        };
    }

    const response = await fetch("/api/message/send", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            conversationId,
            content
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to send message");
    }

    return result;
};
