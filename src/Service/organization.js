import {
    isDemoPreviewSession,
    getDemoState,
    updateDemoState,
    createDemoOrganization
} from "./demoPreview"
const API_URL = "/api/organizations";

export const createOrganization = async (data) => {
    if (isDemoPreviewSession()) {
        const organization = createDemoOrganization(data)
        return { success: true, organization_id: organization.id, invite_code: organization.invite_code, created_by: organization.created_by, message: "Workspace created in this local preview." }
    }
    const response = await fetch(`${API_URL}/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return response.json();
};

export const verifyOrganizationCode = async (code) => {
    if (isDemoPreviewSession()) {
        const organization = getDemoState().organizations.find((item) => String(item.invite_code || item.code) === String(code))
        return organization ? { success: true, organization } : { success: false, message: "No sample workspace uses that code." }
    }
    const response = await fetch(`${API_URL}/create/verify-otp`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            otp: code
        })
    });

    return response.json();
};

export const joinOrganization = async (organization_id) => {
    if (isDemoPreviewSession()) return { success: true, message: "Join request previewed locally; no request was sent." }
    const response = await fetch(`${API_URL}/join`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            organization_id
        })
    });

    return response.json();
};

export const acceptJoinRequest = async (join_request) => {
    if (isDemoPreviewSession()) return { success: true, message: "Join request updated in local preview." }
    const response = await fetch(`${API_URL}/join/accept`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            join_request
        })
    });

    return response.json();
};


export const rejectJoinRequest = async (join_request) => {
    if (isDemoPreviewSession()) return { success: true, message: "Join request updated in local preview." }
    const response = await fetch(`${API_URL}/join/reject`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            join_request
        })
    });

    return response.json();
};

export const getNotifications = async() =>{
    if (isDemoPreviewSession()) return { success: true, notification: [] }
    const response = await fetch("/api/notification",{
        method: "GET",
        headers:{
            "Content-Type": "application/json"
        }
    })

    return response.json()
}

export const getAllOrganization = async() =>{
    if (isDemoPreviewSession()) return { success: true, organizations: getDemoState().organizations }
    const response = await fetch(`${API_URL}`,{
        method: "GET",
        headers:{
            "Content-Type": "application/json"
        }
    })

    return response.json()
}

export const getPendingJoinRequests = async() => {
    if (isDemoPreviewSession()) return { success: true, requests: [] }
    const response = await fetch("/api/organizations", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    })

    return response.json()
}


export const handleOrganizationUsers = async (organization_id) =>{
    if (isDemoPreviewSession()) return { success: true, members: getDemoState().members }
    const response = await fetch(`${API_URL}/member?organization_id=${organization_id}`,{
        method: "GET",
        headers:{
            "Content-Type": "application/json"
        }
    }) 
    
    return response.json()
}

export const inviteOrganizationUser = async (email, organizationId) => {
    if (isDemoPreviewSession()) return { success: true, status: 200, message: "Invite previewed locally; no email was sent." }
    try {
        const response = await fetch("/api/organizations/invite", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                organizationId
            })
        });

        const data = await response.json().catch(() => ({}));
        return {
            ...data,
            status: response.status,
            success: response.ok && (data.success !== false)
        };
    } catch (error) {
        return {
            success: false,
            message: error.message || "Network error while sending invitation",
            status: 500
        };
    }
};

export const acceptOrganizationInvitation = async (token) => {
    if (isDemoPreviewSession()) return { success: false, status: 400, message: "Invitation links are not available in local preview." }
    try {
        let response = await fetch("/api/organizations/invite/accept", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token
            })
        });

        if (response.status === 405) {
            response = await fetch(`/api/organizations/invite/accept?token=${encodeURIComponent(token)}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });
        }

        const data = await response.json().catch(() => ({}));
        return {
            ...data,
            status: response.status,
            success: response.ok && (data.success !== false)
        };
    } catch (error) {
        return {
            success: false,
            message: error.message || "Network error while accepting invitation",
            status: 500
        };
    }
};

export const declineOrganizationInvitation = async (token) => {
    if (isDemoPreviewSession()) return { success: false, status: 400, message: "Invitation links are not available in local preview." }
    try {
        let response = await fetch("/api/organizations/invite/decline", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token
            })
        });

        if (response.status === 404) {
            response = await fetch("/api/organizations/invite/reject", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    token
                })
            });
        }

        const data = await response.json().catch(() => ({}));
        return {
            ...data,
            status: response.status,
            success: response.ok && (data.success !== false)
        };
    } catch (error) {
        return {
            success: false,
            message: error.message || "Network error while declining invitation",
            status: 500
        };
    }
};

export const deleteOrganization = async (organizationId) => {
    if (isDemoPreviewSession()) {
        const state = getDemoState()
        updateDemoState({ ...state, organizations: state.organizations.filter((org) => String(org.id) !== String(organizationId)) })
        return { success: true }
    }
    try {
        const response = await fetch(`${API_URL}/delete`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                organizationId
            })
        });

        return response.json();
    } catch (error) {
        return {
            success: false,
            message: error.message || "Network error while deleting organization"
        };
    }
};
