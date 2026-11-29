import { getDemoTasks, isDemoPreviewSession } from "./demoPreview"

export async function getAnalytics(organization_id) {
    if (isDemoPreviewSession()) {
        const tasks = getDemoTasks(organization_id)
        const doneTasks = tasks.filter((task) => task.status === "DONE")
        const priorities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"]
        const totalHours = tasks.reduce((sum, task) => sum + (Number(task.estimated_time_value) || 0), 0)
        const completed = doneTasks.length
        const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0
        const priorityDistribution = priorities.map((priority) => ({
            priority,
            count: tasks.filter((task) => task.priority === priority).length
        }))
        const today = new Date()
        const burndownDate = Array.from({ length: 7 }, (_, index) => {
            const date = new Date(today)
            date.setDate(today.getDate() + index)
            return {
                date: date.toISOString().slice(0, 10),
                reminingTask: Math.max(0, tasks.length - Math.round((completed / 6) * index))
            }
        })

        return {
            success: true,
            data: {
                kpiMetrics: {
                    sprintVelocity: completed * 5,
                    completedTasks: completed,
                    completionRate,
                    totalTasks: tasks.length,
                    cycleTime: tasks.length ? Number((totalHours / tasks.length).toFixed(1)) : 0,
                    criticalTasks: tasks.filter((task) => task.priority === "CRITICAL" && task.status !== "DONE").length
                },
                priorityDistribution,
                weeklyVelocity: Array.from({ length: 8 }, (_, index) => ({
                    week: "week-" + String(index + 1).padStart(2, "0"),
                    completedTasks: index === 7 ? completed : 0
                })),
                burndownDate,
                heatMapData: []
            }
        }
    }

    const response = await fetch('/api/analytics?organization_id=' + organization_id, {
        method: "GET",
        credentials: "include"
    })
    const result = await response.json()
    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch analytics data")
    }
    return result
}