import { getDemoTasks, isDemoPreviewSession, getDemoState } from "./demoPreview"

function demoOverview(organizationId) {
    const tasks = getDemoTasks(organizationId)
    const members = getDemoState().members
    const done = tasks.filter((task) => task.status === "DONE").length
    const todo = tasks.filter((task) => task.status === "TODO").length
    const activeTasks = tasks.filter((task) => task.status === "IN_PROGRESS" || task.status === "REVIEW")
    const total = tasks.length
    const estimatedWorkload = activeTasks.reduce((sum, task) => sum + (Number(task.estimated_time_value) || 0), 0)
    const availableCapacity = Math.max(1, members.length * 40)
    const weeklyTrend = []

    for (let offset = 6; offset >= 0; offset -= 1) {
        const date = new Date()
        date.setDate(date.getDate() - offset)
        weeklyTrend.push({
            date: date.toISOString().slice(0, 10),
            completedTasks: offset === 0 ? done : 0
        })
    }

    return {
        success: true,
        totaltask: total,
        completeTask: done,
        TodoTask: todo,
        sprintCompletion: total ? Math.round((done / total) * 100) : 0,
        efficiencyScore: total ? 8.4 : 0,
        workloadAllocation: Math.min(100, Math.round((estimatedWorkload / availableCapacity) * 100)),
        estimatedWorkload,
        activeMembers: members.length,
        role: "Owner / Leader",
        weeklyTrend
    }
}

export async function getOverView(organization_id) {
    if (isDemoPreviewSession()) return demoOverview(organization_id)

    const response = await fetch('/api/overview?organization_id=' + organization_id, {
        method: "GET",
        credentials: "include"
    })
    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch overview data")
    }
    return result
}

export const getDashboardOverview = getOverView

export async function getLineUp(organization_id) {
    if (isDemoPreviewSession()) {
        const members = getDemoState().members
        const items = getDemoTasks(organization_id)
            .filter((task) => task.status !== "DONE")
            .map((task) => {
                const assignee = members.find((member) => String(member.id) === String(task.assigned_to))
                const progress = task.status === "IN_PROGRESS" ? 55 : task.status === "REVIEW" ? 90 : 0
                return {
                    id: task.id,
                    title: task.title,
                    category: task.category,
                    progress,
                    priority: task.priority,
                    due_date: task.due_date,
                    estimated_time_value: task.estimated_time_value,
                    estimated_time_unit: task.estimated_time_unit,
                    assignees: assignee ? [{ initials: assignee.initials, name: assignee.full_name, color: assignee.color }] : []
                }
            })
        return { success: true, data: { items, activeCount: items.length } }
    }

    const response = await fetch('/api/overview/line-up?organization_id=' + organization_id, {
        method: "GET",
        credentials: "include"
    })
    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch line-up data")
    }
    return result
}

export const getActiveLineup = getLineUp