const DEMO_STORAGE_KEY = 'meridian_demo_preview_v1'
let inMemoryPreviewEnabled = false
let inMemoryPreviewState = null

export const DEMO_PREVIEW_AVAILABLE = process.env.NODE_ENV !== 'production'
export const DEMO_TOKEN = 'demo_meridian_local_preview'

export function setDemoPreviewEnabled(enabled) {
  inMemoryPreviewEnabled = Boolean(enabled) && DEMO_PREVIEW_AVAILABLE
}
export const DEMO_ORGANIZATION = {
  id: 73001,
  name: 'Meridian Studio',
  company_name: 'Meridian',
  companyName: 'Meridian',
  description: 'A sample workspace for exploring Meridian task workflows.',
  invite_code: '730001',
  code: '730001',
  created_by: 1,
  role: 'Owner / Leader',
  member_count: 4
}

export const DEMO_MEMBERS = [
  {
    id: 1,
    user_id: 1,
    first_name: 'Alex',
    last_name: 'Johnson',
    full_name: 'Alex Johnson',
    name: 'Alex Johnson',
    email: 'alex.johnson@meridian.io',
    role: 'Owner / Leader',
    status: 'online',
    initials: 'AJ',
    color: '#8B5CF6'
  },
  {
    id: 2,
    user_id: 2,
    first_name: 'Priya',
    last_name: 'Nair',
    full_name: 'Priya Nair',
    name: 'Priya Nair',
    email: 'priya.nair@meridian.io',
    role: 'Product Designer',
    status: 'online',
    initials: 'PN',
    color: '#F59E0B'
  },
  {
    id: 3,
    user_id: 3,
    first_name: 'Marcus',
    last_name: 'Webb',
    full_name: 'Marcus Webb',
    name: 'Marcus Webb',
    email: 'marcus.webb@meridian.io',
    role: 'Engineering Lead',
    status: 'away',
    initials: 'MW',
    color: '#10B981'
  },
  {
    id: 4,
    user_id: 4,
    first_name: 'Sarah',
    last_name: 'Chen',
    full_name: 'Sarah Chen',
    name: 'Sarah Chen',
    email: 'sarah.chen@meridian.io',
    role: 'QA Lead',
    status: 'online',
    initials: 'SC',
    color: '#6366F1'
  }
]

function dateOffset(days) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

function createSeedTasks() {
  const now = new Date().toISOString()
  return [
    {
      id: 'demo-task-1001',
      task_id: 'demo-task-1001',
      task_code: 'MRD-101',
      title: 'Map task intake and ownership',
      description: 'Clarify what a task needs before it enters the team workflow: an outcome, an owner, a priority, and a due date.',
      status: 'TODO',
      priority: 'HIGH',
      category: 'Product',
      due_date: dateOffset(2),
      estimated_time_value: 3,
      estimated_time_unit: 'hours',
      estimate_time_value: 3,
      estimate_time_unit: 'HOURS',
      assigned_to: 2,
      assign_to: 2,
      organization_id: DEMO_ORGANIZATION.id,
      created_by: 1,
      created_at: now,
      updated_at: now,
      subtasks: [],
      comments: []
    },
    {
      id: 'demo-task-1002',
      task_id: 'demo-task-1002',
      task_code: 'MRD-102',
      title: 'Build the responsive task board',
      description: 'Keep the workflow readable on narrow screens while preserving clear ownership and stage handoffs.',
      status: 'IN_PROGRESS',
      priority: 'CRITICAL',
      category: 'Design & frontend',
      due_date: dateOffset(1),
      estimated_time_value: 6,
      estimated_time_unit: 'hours',
      estimate_time_value: 6,
      estimate_time_unit: 'HOURS',
      assigned_to: 1,
      assign_to: 1,
      organization_id: DEMO_ORGANIZATION.id,
      created_by: 1,
      created_at: now,
      updated_at: now,
      subtasks: [
        { subtask_id: 'demo-subtask-1', title: 'Define phone and tablet breakpoints', is_completed: true },
        { subtask_id: 'demo-subtask-2', title: 'Check task cards at 360px width', is_completed: false },
        { subtask_id: 'demo-subtask-3', title: 'Review keyboard and touch interactions', is_completed: false }
      ],
      comments: [
        {
          comment_id: 'demo-comment-1',
          task_id: 'demo-task-1002',
          first_name: 'Priya',
          last_name: 'Nair',
          email: 'priya.nair@meridian.io',
          content: 'The mobile board should keep one clear lane in view, with the next lane peeking in to suggest horizontal movement.',
          created_at: now
        }
      ]
    },
    {
      id: 'demo-task-1003',
      task_id: 'demo-task-1003',
      task_code: 'MRD-103',
      title: 'Review notification and activity states',
      description: 'Make task changes easy to follow with clear activity, review, and completion feedback.',
      status: 'REVIEW',
      priority: 'MEDIUM',
      category: 'Workflow',
      due_date: dateOffset(3),
      estimated_time_value: 4,
      estimated_time_unit: 'hours',
      estimate_time_value: 4,
      estimate_time_unit: 'HOURS',
      assigned_to: 4,
      assign_to: 4,
      organization_id: DEMO_ORGANIZATION.id,
      created_by: 1,
      created_at: now,
      updated_at: now,
      subtasks: [],
      comments: []
    },
    {
      id: 'demo-task-1004',
      task_id: 'demo-task-1004',
      task_code: 'MRD-104',
      title: 'Document the task handoff pattern',
      description: 'Capture what needs to be present when work moves from implementation into review.',
      status: 'DONE',
      priority: 'LOW',
      category: 'Workflow',
      due_date: dateOffset(-1),
      estimated_time_value: 2,
      estimated_time_unit: 'hours',
      estimate_time_value: 2,
      estimate_time_unit: 'HOURS',
      assigned_to: 3,
      assign_to: 3,
      organization_id: DEMO_ORGANIZATION.id,
      created_by: 1,
      created_at: now,
      updated_at: now,
      subtasks: [],
      comments: []
    },
    {
      id: 'demo-task-1005',
      task_id: 'demo-task-1005',
      task_code: 'MRD-105',
      title: 'Validate empty, loading, and error states',
      description: 'Review the key states that help a team recover when data is missing or an action cannot complete.',
      status: 'TODO',
      priority: 'MEDIUM',
      category: 'Quality',
      due_date: dateOffset(4),
      estimated_time_value: 3,
      estimated_time_unit: 'hours',
      estimate_time_value: 3,
      estimate_time_unit: 'HOURS',
      assigned_to: 4,
      assign_to: 4,
      organization_id: DEMO_ORGANIZATION.id,
      created_by: 1,
      created_at: now,
      updated_at: now,
      subtasks: [],
      comments: []
    },
    {
      id: 'demo-task-1006',
      task_id: 'demo-task-1006',
      task_code: 'MRD-106',
      title: 'Polish the task detail drawer',
      description: 'Keep assignment, due dates, subtasks, and deliverables together without losing the surrounding workflow.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      category: 'Design & frontend',
      due_date: dateOffset(2),
      estimated_time_value: 5,
      estimated_time_unit: 'hours',
      estimate_time_value: 5,
      estimate_time_unit: 'HOURS',
      assigned_to: 2,
      assign_to: 2,
      organization_id: DEMO_ORGANIZATION.id,
      created_by: 1,
      created_at: now,
      updated_at: now,
      subtasks: [],
      comments: []
    }
  ]
}

export function createDemoSeed() {
  const now = new Date().toISOString()
  return {
    version: 1,
    organizations: [DEMO_ORGANIZATION],
    members: DEMO_MEMBERS,
    tasks: createSeedTasks(),
    conversations: [
      {
        conversation_id: 'demo-grp-general',
        organization_id: DEMO_ORGANIZATION.id,
        type: 'group',
        name: 'general',
        created_by: 1,
        user_role: 'owner',
        member_count: 4,
        last_message_id: 'demo-msg-102',
        last_message_at: now,
        last_message_content: 'Everything for Sprint 24 is green and ready for review.',
      },
      {
        conversation_id: 'demo-grp-engineering',
        organization_id: DEMO_ORGANIZATION.id,
        type: 'group',
        name: 'engineering',
        created_by: 1,
        user_role: 'owner',
        member_count: 3,
        last_message_id: 'demo-msg-201',
        last_message_at: now,
        last_message_content: 'Socket.IO real-time messaging gateway is live.',
      },
    ],
    messages: {
      'demo-grp-general': [
        {
          id: 'demo-msg-101',
          conversation_id: 'demo-grp-general',
          sender_id: 2,
          sender_name: 'Priya Nair',
          content: 'Morning team! Design tokens & mobile Kanban responsiveness are merged.',
          created_at: now,
        },
        {
          id: 'demo-msg-102',
          conversation_id: 'demo-grp-general',
          sender_id: 4,
          sender_name: 'Sarah Chen',
          content: 'Everything for Sprint 24 is green and ready for review.',
          created_at: now,
        },
      ],
      'demo-grp-engineering': [
        {
          id: 'demo-msg-201',
          conversation_id: 'demo-grp-engineering',
          sender_id: 3,
          sender_name: 'Marcus Webb',
          content: 'Socket.IO real-time messaging gateway is live.',
          created_at: now,
        },
      ],
    },
  }
}

export function isDemoPreviewSession() {
  if (!DEMO_PREVIEW_AVAILABLE) return false
  if (inMemoryPreviewEnabled) return true
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem('meridian_token')?.startsWith('demo_') === true
  } catch {
    return false
  }
}

export function getDemoState() {
  const seed = createDemoSeed()
  if (typeof window === 'undefined') return seed

  try {
    const saved = JSON.parse(window.localStorage.getItem(DEMO_STORAGE_KEY) || 'null')
    if (!saved || saved.version !== 1) return inMemoryPreviewState || seed

    return {
      ...seed,
      ...saved,
      organizations: Array.isArray(saved.organizations) ? saved.organizations : seed.organizations,
      members: Array.isArray(saved.members) ? saved.members : seed.members,
      tasks: Array.isArray(saved.tasks) ? saved.tasks : seed.tasks,
      conversations: Array.isArray(saved.conversations) ? saved.conversations : seed.conversations,
      messages: saved.messages && typeof saved.messages === 'object' ? saved.messages : seed.messages,
    }
  } catch {
    return inMemoryPreviewState || seed
  }
}

export function updateDemoState(update) {
  const current = getDemoState()
  const next = typeof update === 'function' ? update(current) : { ...current, ...update }
  inMemoryPreviewState = next

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next))
      window.dispatchEvent(new CustomEvent('meridian:demo-state-change'))
    } catch (error) {
      console.warn('Could not save local preview data:', error)
    }
  }

  return next
}

export function resetDemoState() {
  inMemoryPreviewState = null
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(DEMO_STORAGE_KEY)
  } catch {}
}

export function createDemoOrganization(data) {
  const state = getDemoState()
  const timestamp = Date.now()
  const inviteCode = String(timestamp).slice(-6)
  const organization = {
    id: timestamp,
    name: data.name,
    company_name: data.company_name || data.companyName || data.name,
    companyName: data.company_name || data.companyName || data.name,
    description: data.description || '',
    invite_code: inviteCode,
    code: inviteCode,
    created_by: 1,
    role: 'Owner / Leader',
    member_count: 1
  }
  updateDemoState({ ...state, organizations: [organization, ...state.organizations] })
  return organization
}

function taskKey(task) {
  return String(task?.task_id || task?.id || '')
}

export function getDemoTasks(organizationId) {
  const tasks = getDemoState().tasks
  if (organizationId == null) return tasks
  return tasks.filter(task => String(task.organization_id) === String(organizationId))
}

export function addDemoTask(data) {
  const state = getDemoState()
  const taskId = 'demo-task-' + Date.now()
  const assignee = data.assign_to ?? data.assigned_to ?? null
  const task = {
    ...data,
    id: taskId,
    task_id: taskId,
    task_code: 'MRD-' + String(100 + state.tasks.length + 1),
    title: data.title || 'Untitled task',
    status: data.status || 'TODO',
    priority: data.priority || 'MEDIUM',
    organization_id: data.organization_id || DEMO_ORGANIZATION.id,
    assigned_to: assignee,
    assign_to: assignee,
    estimated_time_value: data.estimate_time_value ?? data.estimated_time_value ?? '',
    estimated_time_unit: data.estimate_time_unit || data.estimated_time_unit || 'HOURS',
    due_date: data.due_date || '',
    created_by: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    subtasks: [],
    comments: []
  }
  updateDemoState({ ...state, tasks: [task, ...state.tasks] })
  return task
}

export function updateDemoTask(data) {
  const state = getDemoState()
  const targetId = String(data.task_id || data.id || '')
  let updatedTask = null
  const tasks = state.tasks.map(task => {
    if (taskKey(task) !== targetId) return task

    const patch = { ...data }
    if (data.assign_to !== undefined) patch.assigned_to = data.assign_to
    if (data.estimate_time_value !== undefined) patch.estimated_time_value = data.estimate_time_value
    if (data.estimate_time_unit !== undefined) patch.estimated_time_unit = data.estimate_time_unit
    updatedTask = {
      ...task,
      ...patch,
      id: task.task_id || task.id,
      task_id: task.task_id || task.id,
      updated_at: new Date().toISOString()
    }
    return updatedTask
  })
  if (!updatedTask) return null
  updateDemoState({ ...state, tasks })
  return updatedTask
}

export function deleteDemoTask(taskId) {
  const state = getDemoState()
  const targetId = String(taskId || '')
  const tasks = state.tasks.filter(task => taskKey(task) !== targetId)
  updateDemoState({ ...state, tasks })
  return true
}

export function getDemoSubtasks(taskId) {
  const task = getDemoTasks().find(item => taskKey(item) === String(taskId))
  return task?.subtasks || []
}

export function addDemoSubtask(data) {
  const task = getDemoTasks().find(item => taskKey(item) === String(data.task_id))
  if (!task) return null
  const subtask = {
    subtask_id: 'demo-subtask-' + Date.now(),
    task_id: task.task_id,
    title: data.title,
    is_completed: false
  }
  updateDemoTask({ task_id: task.task_id, subtasks: [...(task.subtasks || []), subtask] })
  return subtask
}

export function toggleDemoSubtask(subtaskId) {
  const task = getDemoState().tasks.find(item => (item.subtasks || []).some(subtask => String(subtask.subtask_id) === String(subtaskId)))
  if (!task) return null
  const subtasks = task.subtasks.map(subtask => String(subtask.subtask_id) === String(subtaskId)
    ? { ...subtask, is_completed: !subtask.is_completed }
    : subtask)
  updateDemoTask({ task_id: task.task_id, subtasks })
  return subtasks
}

export function deleteDemoSubtask(subtaskId) {
  const task = getDemoState().tasks.find(item => (item.subtasks || []).some(subtask => String(subtask.subtask_id) === String(subtaskId)))
  if (!task) return false
  updateDemoTask({
    task_id: task.task_id,
    subtasks: task.subtasks.filter(subtask => String(subtask.subtask_id) !== String(subtaskId))
  })
  return true
}

export function getDemoComments(taskId) {
  const task = getDemoTasks().find(item => taskKey(item) === String(taskId))
  return task?.comments || []
}

export function addDemoComment(data) {
  const task = getDemoTasks().find(item => taskKey(item) === String(data.task_id))
  if (!task) return null
  const comment = {
    comment_id: 'demo-comment-' + Date.now(),
    task_id: task.task_id,
    first_name: 'Alex',
    last_name: 'Johnson',
    email: 'alex.johnson@meridian.io',
    content: data.content || '',
    created_at: new Date().toISOString()
  }
  updateDemoTask({ task_id: task.task_id, comments: [...(task.comments || []), comment] })
  return comment
}

export function updateDemoComment(data) {
  const state = getDemoState()
  let updatedComment = null
  const tasks = state.tasks.map(task => ({
    ...task,
    comments: (task.comments || []).map(comment => {
      if (String(comment.comment_id || comment.id) !== String(data.comment_id)) return comment
      updatedComment = { ...comment, content: data.content || '' }
      return updatedComment
    })
  }))
  if (!updatedComment) return null
  updateDemoState({ ...state, tasks })
  return updatedComment
}

export function deleteDemoComment(commentId) {
  const state = getDemoState()
  const tasks = state.tasks.map(task => ({
    ...task,
    comments: (task.comments || []).filter(comment => String(comment.comment_id || comment.id) !== String(commentId))
  }))
  updateDemoState({ ...state, tasks })
  return true
}

export function getDemoConversations() {
  return getDemoState().conversations || []
}

export function createDemoGroup(organizationId, name, memberIds = []) {
  const state = getDemoState()
  let creatorId = 1
  let creatorName = 'Alex Johnson'
  if (typeof window !== 'undefined') {
    try {
      const u = JSON.parse(window.localStorage.getItem('meridian_user') || 'null')
      if (u?.id !== undefined && u?.id !== null) creatorId = u.id
      if (u?.name || u?.first_name) {
        creatorName = u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || creatorName
      }
    } catch {}
  }
  const conversationId = 'demo-grp-' + Date.now()
  const now = new Date().toISOString()
  const allMembers = [...new Set([String(creatorId), ...memberIds.map(String)])]
  const newGroup = {
    id: conversationId,
    conversationId,
    conversation_id: conversationId,
    organization_id: organizationId || DEMO_ORGANIZATION.id,
    type: 'group',
    name: String(name || 'New Group').trim(),
    created_by: creatorId,
    creator_name: creatorName,
    user_role: 'owner',
    member_count: allMembers.length,
    memberCount: allMembers.length,
    memberIds: allMembers,
    last_message_id: null,
    last_message_at: now,
    last_message_content: null,
    created_at: now,
  }
  updateDemoState({
    ...state,
    conversations: [newGroup, ...(state.conversations || [])],
    messages: { ...(state.messages || {}), [conversationId]: [] },
  })
  return newGroup
}

export function getOrCreateDemoDirect(organizationId, targetUserId) {
  const state = getDemoState()
  const existing = (state.conversations || []).find(
    (c) =>
      String(c.organization_id) === String(organizationId || DEMO_ORGANIZATION.id) &&
      (c.type === 'dm' || c.type === 'direct') &&
      String(c.peer_user_id) === String(targetUserId)
  )
  if (existing) return existing

  const conversationId = 'demo-dm-' + targetUserId
  const now = new Date().toISOString()
  const newDm = {
    id: conversationId,
    conversationId,
    conversation_id: conversationId,
    organization_id: organizationId || DEMO_ORGANIZATION.id,
    type: 'direct',
    peer_user_id: targetUserId,
    created_by: 1,
    memberIds: ['1', String(targetUserId)],
    last_message_id: null,
    last_message_at: now,
    last_message_content: null,
  }
  updateDemoState({
    ...state,
    conversations: [newDm, ...(state.conversations || [])],
    messages: { ...(state.messages || {}), [conversationId]: state.messages?.[conversationId] || [] },
  })
  return newDm
}

export function getDemoMessages(conversationId) {
  const state = getDemoState()
  return state.messages?.[String(conversationId)] || []
}

export function sendDemoMessage(conversationId, content, sender = null) {
  const state = getDemoState()
  let resolvedSender = sender
  if (!resolvedSender) {
    resolvedSender = { id: 1, name: 'Alex Johnson' }
    if (typeof window !== 'undefined') {
      try {
        const u = JSON.parse(window.localStorage.getItem('meridian_user') || 'null')
        if (u?.id !== undefined && u?.id !== null) {
          resolvedSender = {
            id: u.id,
            name: u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'Alex Johnson',
          }
        }
      } catch {}
    }
  }
  const msg = {
    id: 'demo-msg-' + Date.now(),
    conversation_id: conversationId,
    sender_id: resolvedSender.id || 1,
    sender_name: resolvedSender.name || 'Alex Johnson',
    content: String(content || '').trim(),
    created_at: new Date().toISOString(),
  }
  const existingList = state.messages?.[String(conversationId)] || []
  const conversations = (state.conversations || []).map((c) =>
    String(c.conversation_id) === String(conversationId)
      ? {
          ...c,
          last_message_id: msg.id,
          last_message_at: msg.created_at,
          last_message_content: msg.content,
        }
      : c
  )
  updateDemoState({
    ...state,
    conversations,
    messages: {
      ...(state.messages || {}),
      [String(conversationId)]: [...existingList, msg],
    },
  })
  return msg
}