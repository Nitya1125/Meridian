import {
    isDemoPreviewSession,
    getDemoTasks,
    addDemoTask,
    updateDemoTask,
    deleteDemoTask,
    getDemoSubtasks,
    addDemoSubtask,
    toggleDemoSubtask,
    deleteDemoSubtask,
    getDemoComments,
    addDemoComment,
    updateDemoComment,
    deleteDemoComment
} from "./demoPreview"
export async function addTask(data) {
    if (isDemoPreviewSession()) return { success: true, message: "Saved in local preview.", result: addDemoTask(data) }
    const response = await fetch("/api/tasks/add_task", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to add task");
    }

    return result;
}

export async function getTasks(data){
    if (isDemoPreviewSession()) {
        const orgId = typeof data === "object" && data !== null ? data.organization_id : data
        return { success: true, result: getDemoTasks(orgId) }
    }
    const orgId = typeof data === 'object' && data !== null ? data.organization_id : data;
    const response = await fetch(`/api/tasks?organization_id=${orgId}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to get tasks");
    }

    return result;
}

export async function updateTask(data){
    if (isDemoPreviewSession()) {
        const result = updateDemoTask(data)
        return { success: Boolean(result), result }
    }
    const response = await fetch("/api/tasks/update_task", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update task");
    }

    return result;
}

export async function deleteTask(data){
    if (isDemoPreviewSession()) {
        const taskId = typeof data === "object" && data !== null ? data.task_id : data
        deleteDemoTask(taskId)
        return { success: true }
    }
    const payload = typeof data === 'object' && data !== null ? data : { task_id: data };
    const response = await fetch("/api/tasks/delete_task", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to delete task");
    }

    return result;
}

// ── Subtask Service Functions ────────────────────────────────────

export async function addSubtask(data){
    if (isDemoPreviewSession()) {
        const result = addDemoSubtask(data)
        return { success: Boolean(result), data: result }
    }
    const response = await fetch("/api/tasks/subtask/add_subtask", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to add subtask");
    }

    return result;
}

export async function getSubtasks(task_id){
    if (isDemoPreviewSession()) return { success: true, data: getDemoSubtasks(task_id) }
    const response = await fetch(`/api/tasks/subtask?task_id=${task_id}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to get subtasks");
    }

    return result;
}

// PATCH /api/tasks/subtask/update_subtask?subtask_id={id}
// Backend toggles is_completed, takes subtask_id as query param
export async function updateSubtask(subtask_id){
    if (isDemoPreviewSession()) {
        const result = toggleDemoSubtask(subtask_id)
        return { success: Boolean(result), data: result }
    }
    const response = await fetch(`/api/tasks/subtask/update_subtask?subtask_id=${subtask_id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update subtask");
    }

    return result;
}

// DELETE /api/tasks/subtask/delete_subtask
// Backend expects body: { subtaskId } (camelCase)
export async function deleteSubtask(data){
    if (isDemoPreviewSession()) {
        const subtaskId = typeof data === "object" && data !== null ? data.subtaskId : data
        return { success: deleteDemoSubtask(subtaskId) }
    }
    const payload = typeof data === 'object' && data !== null ? data : { subtaskId: data };
    const response = await fetch("/api/tasks/subtask/delete_subtask", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to delete subtask");
    }

    return result;
}

// ── Comment Service Functions ────────────────────────────────────

export async function getTaskComments(task_id){
    if (isDemoPreviewSession()) return { success: true, data: getDemoComments(task_id) }
    const response = await fetch(`/api/tasks/comments?task_id=${task_id}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to get comments");
    }

    return result;
}

export async function addTaskComment(data){
    if (isDemoPreviewSession()) {
        const result = addDemoComment(data)
        return { success: Boolean(result), data: result }
    }
    const response = await fetch("/api/tasks/comments/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to add comment");
    }

    return result;
}

export async function editTaskComment(data){
    if (isDemoPreviewSession()) {
        const result = updateDemoComment(data)
        return { success: Boolean(result), data: result }
    }
    const response = await fetch("/api/tasks/comments/edit", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to edit comment");
    }

    return result;
}

export async function deleteTaskComment(data){
    if (isDemoPreviewSession()) {
        const commentId = typeof data === "object" && data !== null ? data.comment_id : data
        return { success: deleteDemoComment(commentId) }
    }
    const payload = typeof data === 'object' && data !== null ? data : { comment_id: data };
    const response = await fetch("/api/tasks/comments/delete", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to delete comment");
    }

    return result;
}