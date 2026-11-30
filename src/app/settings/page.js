"use client"

import React, { useState, useMemo, useEffect } from 'react'
import Sidebar from '@/components/sidebar'
import ProtectedRoute from '@/components/ProtectedRoute'
import DynamicHeader from '@/components/DynamicHeader'
import { useAuth } from '@/context/AuthContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { getProfile, updateProfile } from '@/Service/profileService'
import {
  UsersIcon, SettingsIcon, CheckIcon, ZapIcon, ShieldIcon,
  BellIcon, CopyIcon, TrashIcon, PlusIcon
} from '@/components/Icons'
import {
  Laptop, Smartphone, Key, ShieldCheck, Lock, Eye, EyeOff, QrCode,
  RefreshCw, Palette, Sliders, Volume2, VolumeX, Globe, Calendar,
  AlertTriangle, CheckCircle2, Copy, ExternalLink, Download, UserCheck,
  Mail, Terminal, Trash2, ShieldAlert, Sparkles, Check, X, Bell as LucideBell
} from 'lucide-react'
import { toast } from 'react-hot-toast'

// ── Tab Navigation Definitions ──────────────────────────────────
const TABS = [
  { id: 'profile', label: 'Profile & Identity', icon: <UserCheck size={15} /> },
  { id: 'customization', label: 'Personalization & UI', icon: <Palette size={15} /> },
  { id: 'security', label: 'Security & 2FA', icon: <ShieldCheck size={15} /> },
  { id: 'notifications', label: 'Alerts & Webhooks', icon: <BellIcon size={15} /> },
  { id: 'developer', label: 'API & Tokens', icon: <Terminal size={15} /> },
  { id: 'workspace', label: 'Workspace & Data', icon: <Globe size={15} /> },
]

// ── Curated Accent Studio Themes ─────────────────────────────────
const ACCENT_THEMES = [
  { id: 'obsidian', name: 'Obsidian Velvet', hex: '#111318', ring: 'ring-stone-900', badge: 'bg-[#111318] text-white', dot: 'bg-[#111318]' },
  { id: 'amethyst', name: 'Imperial Amethyst', hex: '#7C3AED', ring: 'ring-purple-600', badge: 'bg-purple-600 text-white', dot: 'bg-purple-600' },
  { id: 'emerald', name: 'Alpine Emerald', hex: '#059669', ring: 'ring-emerald-600', badge: 'bg-emerald-600 text-white', dot: 'bg-emerald-600' },
  { id: 'horology', name: 'Amber Horology', hex: '#EA580C', ring: 'ring-orange-600', badge: 'bg-orange-600 text-white', dot: 'bg-orange-600' },
  { id: 'azure', name: 'Zenith Azure', hex: '#0284C7', ring: 'ring-sky-600', badge: 'bg-sky-600 text-white', dot: 'bg-sky-600' },
]

// ── Avatar Color Swatches ────────────────────────────────────────
const AVATAR_PALETTES = [
  { id: 'purple', hex: '#8B5CF6', label: 'Violet' },
  { id: 'rose', hex: '#F43F5E', label: 'Rose' },
  { id: 'emerald', hex: '#10B981', label: 'Emerald' },
  { id: 'amber', hex: '#F59E0B', label: 'Amber' },
  { id: 'sky', hex: '#0EA5E9', label: 'Sky' },
  { id: 'stone', hex: '#111318', label: 'Obsidian' },
  { id: 'indigo', hex: '#6366F1', label: 'Indigo' }
]

// ── Initial Active Sessions ──────────────────────────────────────
const INITIAL_SESSIONS = [
  {
    id: 'sess-current',
    device: 'Windows 11 Desktop',
    browser: 'Google Chrome 131.0',
    location: 'San Francisco, CA, US',
    ip: '192.168.1.42',
    isCurrent: true,
    lastActive: 'Active now',
    type: 'desktop'
  },
  {
    id: 'sess-mac',
    device: 'MacBook Pro 16" M3 Max',
    browser: 'Safari 18.1',
    location: 'San Francisco, CA, US',
    ip: '192.168.1.88',
    isCurrent: false,
    lastActive: '2 hours ago',
    type: 'desktop'
  },
  {
    id: 'sess-iphone',
    device: 'iPhone 15 Pro (iOS 18.2)',
    browser: 'Meridian Mobile App v2.4',
    location: 'New York, NY, US',
    ip: '72.229.28.185',
    isCurrent: false,
    lastActive: 'Yesterday at 9:15 PM',
    type: 'mobile'
  }
]

// ── Security Audit History ───────────────────────────────────────
const AUDIT_LOGS = [
  { id: 'log-1', event: 'Password updated', date: 'Oct 28, 2026 · 14:22', ip: '192.168.1.42', location: 'San Francisco, US', status: 'Success' },
  { id: 'log-2', event: 'OAuth login via Google Workspace', date: 'Oct 24, 2026 · 09:12', ip: '192.168.1.42', location: 'San Francisco, US', status: 'Success' },
  { id: 'log-3', event: 'New API Personal Access Token generated', date: 'Oct 19, 2026 · 18:40', ip: '192.168.1.88', location: 'San Francisco, US', status: 'Success' },
  { id: 'log-4', event: 'Active session refreshed', date: 'Oct 12, 2026 · 11:05', ip: '72.229.28.185', location: 'New York, US', status: 'Success' }
]

export default function SettingsPage() {
  const { firstName: currentFirstName, lastName: currentLastName, email: currentEmail, initials: currentInitials } = useCurrentUser()
  const { logout, isDemoMode } = useAuth()

  // ── Global Settings State ─────────────────────────────────────
  const [activeTab, setActiveTab] = useState('profile')
  const [saving, setSaving] = useState(false)

  // ── Profile & Identity ─────────────────────────────────────────
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('lead_architect')
  const [title, setTitle] = useState('Lead Product Engineer & Systems Architect')
  const [location, setLocation] = useState('San Francisco, CA')
  const [skillsInput, setSkillsInput] = useState('Design Systems, Next.js 16, React 19, System Architecture')
  const [bio, setBio] = useState('Crafting haute-horlogerie workspace architecture, micro-interactions, and velocity systems.')
  const [avatarColor, setAvatarColor] = useState('#8B5CF6')
  const [customInitials, setCustomInitials] = useState('')
  const [statusMessage, setStatusMessage] = useState('Designing Sprint Systems')
  const [statusBeacon, setStatusBeacon] = useState('focus') // 'focus' | 'available' | 'review' | 'away'
  const [publicProfile, setPublicProfile] = useState(true)

  useEffect(() => {
    if (isDemoMode) return
    let mounted = true
    ;(async () => {
      try {
        const res = await getProfile()
        if (!mounted || !res?.success || !res.profile) return
        const p = res.profile
        if (p.first_name) setFirstName(p.first_name)
        if (p.last_name) setLastName(p.last_name)
        if (p.email) setEmail(p.email)
        if (p.job_title) setTitle(p.job_title)
        if (p.location) setLocation(p.location)
        if (p.bio) setBio(p.bio)
        if (Array.isArray(p.skills) && p.skills.length > 0) {
          setSkillsInput(p.skills.join(', '))
        }
      } catch {}
    })()
    return () => { mounted = false }
  }, [isDemoMode])

  const valFirstName = firstName !== '' ? firstName : (currentFirstName || 'Alex')
  const valLastName = lastName !== '' ? lastName : (currentLastName || 'Johnson')
  const valEmail = email !== '' ? email : (currentEmail || 'alex.johnson@meridian.io')
  const valInitials = customInitials || currentInitials || 'AJ'

  // ── Personalization & Customization ───────────────────────────
  const [selectedAccent, setSelectedAccent] = useState('amethyst')
  const [interfaceDensity, setInterfaceDensity] = useState('comfortable') // 'compact' | 'comfortable' | 'roomy'
  const [typographyMode, setTypographyMode] = useState('editorial') // 'editorial' | 'technical' | 'mono'
  const [hapticSounds, setHapticSounds] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [clockFormat, setClockFormat] = useState('24h') // '12h' | '24h'
  const [defaultLanding, setDefaultLanding] = useState('board') // 'board' | 'overview' | 'calendar' | 'telemetry'

  // ── Security & 2FA ─────────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  // 2FA TOTP state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [setup2faModalOpen, setSetup2faModalOpen] = useState(false)
  const [totpInputCode, setTotpInputCode] = useState('')
  const [recoveryCodes, setRecoveryCodes] = useState([
    'MRD-9812-4412', 'MRD-7719-0021', 'MRD-5310-8842', 'MRD-2104-9917',
    'MRD-8422-3110', 'MRD-6799-4402', 'MRD-1094-7721', 'MRD-3921-5501'
  ])

  // Sessions state
  const [sessions, setSessions] = useState(INITIAL_SESSIONS)

  // ── Notifications ──────────────────────────────────────────────
  const [emailDigest, setEmailDigest] = useState('daily') // 'instant' | 'daily' | 'weekly' | 'none'
  const [inAppToasts, setInAppToasts] = useState(true)
  const [desktopPush, setDesktopPush] = useState(true)
  const [soundAlerts, setSoundAlerts] = useState(true)
  const [slackWebhookUrl, setSlackWebhookUrl] = useState('https://hooks.slack.com/services/T00/B00/XXXXX')
  const [slackChannel, setSlackChannel] = useState('#engineering-feed')
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(true)
  const [quietStart, setQuietStart] = useState('22:00')
  const [quietEnd, setQuietEnd] = useState('08:00')

  // Notification Event Triggers
  const [notifyOnAssign, setNotifyOnAssign] = useState(true)
  const [notifyOnMentions, setNotifyOnMentions] = useState(true)
  const [notifyOnStageMove, setNotifyOnStageMove] = useState(true)
  const [notifyOnDueDates, setNotifyOnDueDates] = useState(true)

  // ── Developer & API Access ─────────────────────────────────────
  const [apiTokens, setApiTokens] = useState([
    { id: 'tok-1', name: 'CLI CI/CD Pipeline', prefix: 'mrd_pat_9a7b...82f', created: 'Oct 14, 2026', lastUsed: '3 hours ago', expires: 'In 60 days', scopes: ['tasks:read', 'tasks:write'] },
    { id: 'tok-2', name: 'Figma Token Sync', prefix: 'mrd_pat_3e11...49c', created: 'Sep 22, 2026', lastUsed: 'Yesterday', expires: 'In 180 days', scopes: ['tasks:read'] }
  ])
  const [newTokenModalOpen, setNewTokenModalOpen] = useState(false)
  const [newTokenName, setNewTokenName] = useState('')
  const [newTokenExpiry, setNewTokenExpiry] = useState('90d')
  const [newTokenScopes, setNewTokenScopes] = useState(['tasks:read', 'tasks:write'])
  const [generatedTokenSecret, setGeneratedTokenSecret] = useState(null)

  // ── Workspace & Governance ─────────────────────────────────────
  const [timezone, setTimezone] = useState('America/Los_Angeles (PST UTC-8)')
  const [language, setLanguage] = useState('English (US)')
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY')
  const [firstDayOfWeek, setFirstDayOfWeek] = useState('monday')
  const [sprintCadenceDefault, setSprintCadenceDefault] = useState('2w')
  const [estimationUnitDefault, setEstimationUnitDefault] = useState('hours')
  const [exportingData, setExportingData] = useState(false)
  const [dangerModalOpen, setDangerModalOpen] = useState(false)

  // ── Password Strength Evaluation ──────────────────────────────
  const passwordStrength = useMemo(() => {
    if (!newPassword) return { score: 0, label: 'Empty', color: 'bg-stone-200' }
    let s = 0
    if (newPassword.length >= 8) s += 1
    if (newPassword.length >= 12) s += 1
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) s += 1
    if (/[0-9]/.test(newPassword)) s += 1
    if (/[^A-Za-z0-9]/.test(newPassword)) s += 1

    if (s <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' }
    if (s === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' }
    if (s === 3) return { score: 3, label: 'Good', color: 'bg-indigo-500' }
    if (s === 4) return { score: 4, label: 'Strong', color: 'bg-emerald-500' }
    return { score: 5, label: 'Formidable', color: 'bg-lime-400' }
  }, [newPassword])

  // ── Handlers ──────────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    const skillsArray = skillsInput
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)

    try {
      if (!isDemoMode) {
        const res = await updateProfile({
          first_name: valFirstName.trim(),
          last_name: valLastName.trim(),
          job_title: title.trim(),
          location: location.trim(),
          bio: bio.trim(),
          skills: skillsArray,
        })
        if (!res?.success) {
          throw new Error(res?.message || 'Failed to update profile')
        }
      }
      setCustomInitials(`${valFirstName[0] || ''}${valLastName[0] || ''}`.toUpperCase() || 'AJ')
      toast.success('Profile and identity updated!')
    } catch (err) {
      toast.error(err.message || 'Could not persist profile changes')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = (e) => {
    e.preventDefault()
    if (!currentPassword) {
      toast.error('Please enter your current password')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must contain at least 8 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    setChangingPassword(true)
    setTimeout(() => {
      setChangingPassword(false)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Password updated successfully! Re-authentication verified.')
    }, 600)
  }

  const handleVerifyTotp = (e) => {
    e.preventDefault()
    if (totpInputCode.trim().length !== 6) {
      toast.error('Please enter a 6-digit TOTP verification code')
      return
    }
    setTwoFactorEnabled(true)
    setSetup2faModalOpen(false)
    setTotpInputCode('')
    toast.success('Two-factor authentication successfully activated!')
  }

  const handleRevokeOtherSessions = () => {
    setSessions(prev => prev.filter(s => s.isCurrent))
    toast.success('Revoked all 2 other active device sessions.')
  }

  const handleRevokeSingleSession = (id) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    toast.success('Device session signed out.')
  }

  const handleTestSlackWebhook = () => {
    toast.loading('Dispatching test payload to Slack…', { id: 'slack-test' })
    setTimeout(() => {
      toast.success('Slack ping confirmed! Received 200 OK from webhook.', { id: 'slack-test' })
    }, 800)
  }

  const handleGenerateToken = (e) => {
    e.preventDefault()
    if (!newTokenName.trim()) {
      toast.error('Please name your access token')
      return
    }

    const randomSuffix = Math.random().toString(36).substring(2, 14) + Math.random().toString(36).substring(2, 14)
    const secret = `mrd_live_${randomSuffix}`
    const newTokenObj = {
      id: `tok-${Date.now()}`,
      name: newTokenName.trim(),
      prefix: `mrd_live_${randomSuffix.substring(0, 4)}...${randomSuffix.substring(randomSuffix.length - 4)}`,
      created: 'Just now',
      lastUsed: 'Never',
      expires: `In ${newTokenExpiry}`,
      scopes: [...newTokenScopes]
    }

    setApiTokens(prev => [newTokenObj, ...prev])
    setGeneratedTokenSecret(secret)
    setNewTokenName('')
  }

  const handleRevokeToken = (id) => {
    setApiTokens(prev => prev.filter(t => t.id !== id))
    toast.success('Access token revoked immediately.')
  }

  const handleExportWorkspaceArchive = () => {
    setExportingData(true)
    toast.loading('Compiling workspace database & telemetry archive…', { id: 'export-archive' })
    setTimeout(() => {
      setExportingData(false)
      toast.success('Archive ready! meridian-vault-export.zip (4.8MB) downloaded.', { id: 'export-archive' })
    }, 1500)
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full bg-[#FAF8F5]">
        {/* Main Desktop Sidebar */}
        <Sidebar />

        {/* Canvas Area */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 overflow-y-auto pt-[calc(4rem+env(safe-area-inset-top))] lg:pt-6">

          {/* Dynamic Island Header */}
          <DynamicHeader
            onOpenNewTask={() => toast.success('New task creation modal opened')}
            onOpenSearch={() => {
              const evt = new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true })
              window.dispatchEvent(evt)
            }}
          />

          {/* Editorial Title & Subtitle */}
          <div className="mb-7">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-lime-500 animate-pulse" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
                Meridian System Core • Preferences
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl leading-tight font-normal tracking-tight text-stone-950 font-serif">
              Studio <em className="italic font-serif font-normal text-stone-900">Customization &amp; Security</em>
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1.5 max-w-2xl">
              Configure personal identity, haute-horlogerie aesthetics, cryptographic security keys, multi-channel alerts, and workspace governance.
            </p>
          </div>

          {/* ── Settings Category Tabs Capsule ── */}
          <div
            role="tablist"
            aria-label="Settings categories"
            className="flex items-center gap-1.5 p-1 bg-stone-200/70 rounded-2xl max-w-full overflow-x-auto overscroll-x-contain mb-7 border border-stone-300/40 shadow-inner"
          >
            {TABS.map(t => {
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={active}
                  aria-controls={`panel-${t.id}`}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 ${
                    active
                      ? 'bg-[#111318] text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-300/50'
                  }`}
                >
                  <span aria-hidden="true" className={active ? 'text-lime-400' : 'text-stone-400'}>
                    {t.icon}
                  </span>
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>

          {/* ════════════════════════════════════════════════════════════ */}
          {/* TAB 1: PROFILE & IDENTITY                                   */}
          {/* ════════════════════════════════════════════════════════════ */}
          {activeTab === 'profile' && (
            <div id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" className="space-y-6 max-w-4xl animate-in fade-in duration-200">
              
              {/* Profile Card Header with Live Avatar Customizer */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-stone-100">
                  <div className="flex items-center gap-5">
                    {/* Live Monogram Avatar with Status Beacon */}
                    <div className="relative">
                      <div
                        className="w-20 h-20 rounded-3xl text-white text-2xl font-black flex items-center justify-center shadow-lg transition-transform duration-300 hover:scale-105 select-none font-sans"
                        style={{ backgroundColor: avatarColor }}
                      >
                        {valInitials}
                      </div>
                      <span
                        className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ring-3 ring-white shadow-xs flex items-center justify-center text-[9px] ${
                          statusBeacon === 'focus' ? 'bg-purple-600 text-white' :
                          statusBeacon === 'available' ? 'bg-emerald-500 text-white' :
                          statusBeacon === 'review' ? 'bg-amber-500 text-stone-950' : 'bg-stone-400 text-white'
                        }`}
                        title={`Status: ${statusBeacon}`}
                      >
                        ●
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-xl font-bold text-stone-900">{valFirstName} {valLastName}</h2>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-lime-100 text-lime-900 border border-lime-200">
                          PRO ARCHITECT
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 font-mono mt-0.5">@{username} • {valEmail}</p>
                      
                      {/* Active Status Pill */}
                      <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-stone-100/80 border border-stone-200/70 text-xs text-stone-700 font-medium">
                        <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
                        <span>{statusMessage}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toast.success('Profile link copied to clipboard')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#FAF8F5] border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                    <span>View Public Card</span>
                  </button>
                </div>

                {/* Avatar Color Swatches Studio */}
                <div className="pt-6">
                  <label className="text-xs font-bold text-stone-700 block mb-2.5">
                    Avatar Monogram Hue
                  </label>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {AVATAR_PALETTES.map(palette => (
                      <button
                        key={palette.id}
                        type="button"
                        aria-label={`Select ${palette.label} avatar color`}
                        onClick={() => {
                          setAvatarColor(palette.hex)
                          toast.success(`Avatar color set to ${palette.label}`)
                        }}
                        className={`w-8 h-8 rounded-2xl transition-all cursor-pointer flex items-center justify-center text-white active:scale-90 ${
                          avatarColor === palette.hex ? 'ring-2 ring-stone-900 ring-offset-2 scale-110 shadow-sm' : 'hover:scale-105 opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: palette.hex }}
                      >
                        {avatarColor === palette.hex && <Check size={14} strokeWidth={3} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Personal Details Form */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <h3 className="text-sm font-bold text-stone-900 pb-3 border-b border-stone-100">
                    Personal Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="settings-first-name" className="block text-xs font-bold text-stone-700 mb-1.5">First Name *</label>
                      <input
                        id="settings-first-name"
                        type="text"
                        value={valFirstName}
                        onChange={e => setFirstName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-last-name" className="block text-xs font-bold text-stone-700 mb-1.5">Last Name *</label>
                      <input
                        id="settings-last-name"
                        type="text"
                        value={valLastName}
                        onChange={e => setLastName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="settings-username" className="block text-xs font-bold text-stone-700 mb-1.5">Username Handle</label>
                      <div className="flex items-center bg-[#FAF8F5] rounded-2xl border border-stone-200 px-3 py-2 text-xs">
                        <span className="text-stone-400 font-mono mr-1">@</span>
                        <input
                          id="settings-username"
                          type="text"
                          value={username}
                          onChange={e => setUsername(e.target.value)}
                          className="w-full bg-transparent outline-none font-medium text-stone-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="settings-email" className="block text-xs font-bold text-stone-700 mb-1.5">Work Email Address</label>
                      <input
                        id="settings-email"
                        type="email"
                        value={valEmail}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="settings-role-title" className="block text-xs font-bold text-stone-700 mb-1.5">Role &amp; Discipline</label>
                      <input
                        id="settings-role-title"
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-location" className="block text-xs font-bold text-stone-700 mb-1.5">Location</label>
                      <input
                        id="settings-location"
                        type="text"
                        value={location}
                        onChange={e => setLocation(e.target.value)}
                        placeholder="City, Country"
                        className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="settings-skills" className="block text-xs font-bold text-stone-700 mb-1.5">Core Skills <span className="text-stone-400 font-normal">(comma-separated)</span></label>
                    <input
                      id="settings-skills"
                      type="text"
                      value={skillsInput}
                      onChange={e => setSkillsInput(e.target.value)}
                      placeholder="Design Systems, React 19, System Architecture"
                      className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label htmlFor="settings-bio" className="block text-xs font-bold text-stone-700 mb-1.5">Bio &amp; Working Philosophy</label>
                    <textarea
                      id="settings-bio"
                      rows={3}
                      value={bio}
                      onChange={e => setBio(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none transition-all font-sans resize-none"
                    />
                  </div>

                  {/* Status Beacon Selector */}
                  <div className="pt-2">
                    <label className="block text-xs font-bold text-stone-700 mb-2">Live Availability Beacon</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { id: 'focus', label: 'Deep Focus', dot: 'bg-purple-600', desc: 'Muted notifications' },
                        { id: 'available', label: 'Available', dot: 'bg-emerald-500', desc: 'Open to pairing' },
                        { id: 'review', label: 'In Review', dot: 'bg-amber-500', desc: 'Reviewing PRs' },
                        { id: 'away', label: 'Away / Off', dot: 'bg-stone-400', desc: 'Async reply' },
                      ].map(st => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStatusBeacon(st.id)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer active:scale-95 ${
                            statusBeacon === st.id
                              ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                              : 'bg-[#FAF8F5] hover:bg-stone-100 text-stone-800 border-stone-200/80'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                            <span className="text-xs font-bold">{st.label}</span>
                          </div>
                          <div className={`text-[10px] mt-1 ${statusBeacon === st.id ? 'text-stone-300' : 'text-stone-400'}`}>
                            {st.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 rounded-2xl bg-[#111318] hover:bg-black text-white text-xs font-bold shadow-md cursor-pointer transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 flex items-center gap-2"
                    >
                      {saving && <RefreshCw size={13} className="animate-spin" />}
                      <span>{saving ? 'Persisting changes...' : 'Save Profile Changes'}</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* TAB 2: PERSONALIZATION & UI CUSTOMIZATION                  */}
          {/* ════════════════════════════════════════════════════════════ */}
          {activeTab === 'customization' && (
            <div id="panel-customization" role="tabpanel" aria-labelledby="tab-customization" className="space-y-6 max-w-4xl animate-in fade-in duration-200">
              
              {/* Accent Color Palette Studio */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="mb-5 pb-3 border-b border-stone-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Accent Horizon &amp; Theme Aura</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Customize interactive highlights, status badges, and active button auras.</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-stone-100 text-stone-600 rounded-full">
                    KINETIC 2.0
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {ACCENT_THEMES.map(theme => {
                    const isSelected = selectedAccent === theme.id
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          setSelectedAccent(theme.id)
                          toast.success(`Theme palette changed to ${theme.name}`)
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer active:scale-95 flex flex-col justify-between h-28 ${
                          isSelected
                            ? 'bg-stone-50 border-stone-900 ring-2 ring-stone-900 shadow-sm'
                            : 'bg-[#FAF8F5] hover:bg-stone-100 border-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`w-4 h-4 rounded-full ${theme.dot} shadow-xs ring-2 ring-white`} />
                          {isSelected && <Check size={14} className="text-stone-900" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-stone-900">{theme.name}</div>
                          <div className="text-[10px] font-mono text-stone-400 mt-0.5">{theme.hex}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Live Theme Preview Swatch */}
                <div className="mt-6 p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-xs" style={{ backgroundColor: ACCENT_THEMES.find(t => t.id === selectedAccent)?.hex }}>
                      ✓
                    </span>
                    <div>
                      <div className="text-xs font-bold text-stone-900">Live Palette Preview</div>
                      <div className="text-[11px] text-stone-500">Current accent: {ACCENT_THEMES.find(t => t.id === selectedAccent)?.name}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-2xs" style={{ backgroundColor: ACCENT_THEMES.find(t => t.id === selectedAccent)?.hex }}>
                      Active Pill
                    </span>
                    <span className="text-[11px] font-mono font-bold text-stone-500 bg-white px-2.5 py-1 rounded-xl border border-stone-200">
                      Sample Tab
                    </span>
                  </div>
                </div>
              </div>

              {/* Interface Density & Typography Scales */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100 mb-5">
                  Information Density &amp; Typography Engine
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Density Selector */}
                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-2.5">
                      Visual Density
                    </label>
                    <div className="space-y-2">
                      {[
                        { id: 'comfortable', title: 'Comfortable (Recommended)', desc: 'Balanced padding with generous click targets' },
                        { id: 'compact', title: 'Compact High-Density', desc: 'Tighter row height for high throughput boards' },
                        { id: 'roomy', title: 'Roomy Editorial', desc: 'Magazine-like airy layout with extra margin' }
                      ].map(d => (
                        <div
                          key={d.id}
                          onClick={() => setInterfaceDensity(d.id)}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between active:scale-[0.99] ${
                            interfaceDensity === d.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-[#FAF8F5] text-stone-800 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold">{d.title}</div>
                            <div className={`text-[11px] mt-0.5 ${interfaceDensity === d.id ? 'text-stone-300' : 'text-stone-500'}`}>{d.desc}</div>
                          </div>
                          {interfaceDensity === d.id && <Check size={16} className="text-lime-400 shrink-0 ml-2" />}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Typography Pairing */}
                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-2.5">
                      Typography Family
                    </label>
                    <div className="space-y-2">
                      {[
                        { id: 'editorial', title: 'Editorial Luxury (Serif + Urbanist)', desc: 'Haute-horlogerie Instrument Serif italic accents' },
                        { id: 'technical', title: 'Modern Technical (Inter / System)', desc: 'Clean geometric grotesque sans-serif for minimalists' },
                        { id: 'mono', title: 'Swiss Monospace (JetBrains Mono)', desc: 'Tabular monospaced numbers with fixed column width' }
                      ].map(font => (
                        <div
                          key={font.id}
                          onClick={() => setTypographyMode(font.id)}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between active:scale-[0.99] ${
                            typographyMode === font.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-[#FAF8F5] text-stone-800 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold">{font.title}</div>
                            <div className={`text-[11px] mt-0.5 ${typographyMode === font.id ? 'text-stone-300' : 'text-stone-500'}`}>{font.desc}</div>
                          </div>
                          {typographyMode === font.id && <Check size={16} className="text-lime-400 shrink-0 ml-2" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Kinetic Micro-Interactions & Haptic Physics */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100">
                  Motion Physics &amp; Haptic Feed
                </h3>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                  <div>
                    <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      <Volume2 size={14} className="text-stone-500" />
                      <span>Subtle Tactile Audio Feedback</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Plays a microscopic acoustic chime on task handoffs and completion.</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hapticSounds}
                    aria-label="Toggle haptic audio clicks"
                    onClick={() => {
                      setHapticSounds(!hapticSounds)
                      toast.success(hapticSounds ? 'Audio clicks silenced' : 'Audio clicks enabled!')
                    }}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
                      hapticSounds ? 'bg-lime-500' : 'bg-stone-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${hapticSounds ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                  <div>
                    <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      <Sliders size={14} className="text-stone-500" />
                      <span>Reduced Kinetic Motion Mode</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Replaces kinetic spring physics with instantaneous smooth opacity fades.</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reducedMotion}
                    aria-label="Toggle reduced motion"
                    onClick={() => {
                      setReducedMotion(!reducedMotion)
                      toast.success(reducedMotion ? 'Full kinetic physics restored' : 'Reduced motion activated')
                    }}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
                      reducedMotion ? 'bg-lime-500' : 'bg-stone-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${reducedMotion ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                {/* Default Landing View */}
                <div className="pt-2">
                  <label htmlFor="settings-default-landing" className="block text-xs font-bold text-stone-700 mb-1.5">Default Workspace Landing View</label>
                  <select
                    id="settings-default-landing"
                    value={defaultLanding}
                    onChange={e => {
                      setDefaultLanding(e.target.value)
                      toast.success(`Default landing set to ${e.target.options[e.target.selectedIndex].text}`)
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-2xl bg-[#FAF8F5] border border-stone-200 outline-none focus:border-stone-400 cursor-pointer"
                  >
                    <option value="board">Tasks Kanban Board (Default)</option>
                    <option value="overview">Executive Overview Dashboard</option>
                    <option value="calendar">Schedule &amp; 7-Day Sprint Timeline</option>
                    <option value="telemetry">Activity Telemetry &amp; Burn-up Chart</option>
                  </select>
                </div>
              </div>

            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* TAB 3: SECURITY, 2FA & DEVICE SESSIONS                     */}
          {/* ════════════════════════════════════════════════════════════ */}
          {activeTab === 'security' && (
            <div id="panel-security" role="tabpanel" aria-labelledby="tab-security" className="space-y-6 max-w-4xl animate-in fade-in duration-200">
              
              {/* Password Management Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="mb-5 pb-3 border-b border-stone-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Change Master Password</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Ensure your account is shielded with a strong, distinct passphrase.</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <ShieldCheck size={13} />
                    <span>Argon2 / Bcrypt Salting</span>
                  </span>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label htmlFor="settings-current-password" className="block text-xs font-bold text-stone-700 mb-1.5">Current Password</label>
                    <div className="relative">
                      <input
                        id="settings-current-password"
                        type={showCurrentPw ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-3.5 pr-10 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none font-mono"
                      />
                      <button
                        type="button"
                        aria-label={showCurrentPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowCurrentPw(!showCurrentPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1"
                      >
                        {showCurrentPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="settings-new-password" className="block text-xs font-bold text-stone-700 mb-1.5">New Passphrase</label>
                      <div className="relative">
                        <input
                          id="settings-new-password"
                          type={showNewPw ? 'text' : 'password'}
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full pl-3.5 pr-10 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none font-mono"
                        />
                        <button
                          type="button"
                          aria-label={showNewPw ? 'Hide password' : 'Show password'}
                          onClick={() => setShowNewPw(!showNewPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1"
                        >
                          {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>

                      {/* Password Strength Meter */}
                      {newPassword && (
                        <div className="mt-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                            <span className="text-stone-400">Strength:</span>
                            <span className="text-stone-800">{passwordStrength.label}</span>
                          </div>
                          <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden flex gap-1">
                            {[1, 2, 3, 4, 5].map(step => (
                              <div
                                key={step}
                                className={`h-full flex-1 rounded-full transition-all duration-300 ${
                                  step <= passwordStrength.score ? passwordStrength.color : 'bg-stone-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="settings-confirm-password" className="block text-xs font-bold text-stone-700 mb-1.5">Confirm New Passphrase</label>
                      <input
                        id="settings-confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Re-type new passphrase"
                        className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 focus:ring-2 focus:ring-stone-900/10 outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={changingPassword || !newPassword}
                      className="px-5 py-2.5 rounded-2xl bg-[#111318] hover:bg-black text-white text-xs font-bold shadow-md cursor-pointer transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                    >
                      {changingPassword ? 'Updating Master Password...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Two-Factor Authentication TOTP Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${twoFactorEnabled ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-stone-100 text-stone-500'}`}>
                      <QrCode size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-stone-900">Two-Factor Authentication (TOTP)</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${twoFactorEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                          {twoFactorEnabled ? 'PROTECTED' : 'UNCONFIGURED'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">Require a 6-digit cryptographic verification code from your authenticator app during login.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (twoFactorEnabled) {
                        setTwoFactorEnabled(false)
                        toast.success('2FA disabled on your account')
                      } else {
                        setSetup2faModalOpen(true)
                      }
                    }}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
                      twoFactorEnabled ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200' : 'bg-[#111318] text-white hover:bg-black shadow-xs'
                    }`}
                  >
                    {twoFactorEnabled ? 'Disable 2FA' : 'Setup Authenticator App'}
                  </button>
                </div>

                {twoFactorEnabled && (
                  <div className="mt-5 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                        <CheckCircle2 size={16} className="text-emerald-600" />
                        <span>2FA Protected with Authenticator (TOTP)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(recoveryCodes.join('\n'))
                          toast.success('8 emergency recovery codes copied to clipboard!')
                        }}
                        className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                      >
                        <Copy size={12} />
                        <span>Copy Recovery Codes</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] text-emerald-800 bg-white/80 p-3 rounded-xl border border-emerald-200/60">
                      {recoveryCodes.map((code, idx) => (
                        <div key={idx} className="text-center py-0.5 font-bold">{code}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Active Device Sessions Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-100">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Active Device Sessions</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Devices currently signed into your Meridian account.</p>
                  </div>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={handleRevokeOtherSessions}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-bold transition-all cursor-pointer active:scale-95"
                    >
                      Revoke Other Sessions
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {sessions.map(s => (
                    <div key={s.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-white border border-stone-200 text-stone-700 flex items-center justify-center shrink-0 shadow-2xs">
                          {s.type === 'desktop' ? <Laptop size={18} /> : <Smartphone size={18} />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-900 truncate">{s.device}</span>
                            {s.isCurrent && (
                              <span className="px-2 py-0.2 rounded-full text-[9px] font-bold bg-lime-400 text-stone-950 font-mono">
                                THIS DEVICE
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-stone-500 font-sans mt-0.5 truncate">
                            {s.browser} • {s.location} • <span className="font-mono">{s.ip}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] font-mono text-stone-400 hidden sm:inline">
                          {s.lastActive}
                        </span>
                        {!s.isCurrent && (
                          <button
                            type="button"
                            onClick={() => handleRevokeSingleSession(s.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                            title="Sign out this session"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security Audit Log */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100 mb-4">
                  Security Event Audit Log
                </h3>
                <div className="divide-y divide-stone-100 text-xs">
                  {AUDIT_LOGS.map(log => (
                    <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <div>
                          <div className="font-bold text-stone-800">{log.event}</div>
                          <div className="text-[11px] text-stone-400 font-mono">{log.date} • {log.location}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                        {log.ip}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* TAB 4: ALERTS, NOTIFICATIONS & WEBHOOKS                    */}
          {/* ════════════════════════════════════════════════════════════ */}
          {activeTab === 'notifications' && (
            <div id="panel-notifications" role="tabpanel" aria-labelledby="tab-notifications" className="space-y-6 max-w-4xl animate-in fade-in duration-200">
              
              {/* Delivery Channels */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100">
                  Notification Delivery Channels
                </h3>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                  <div>
                    <div className="text-xs font-bold text-stone-900">In-App Floating Capsule Alerts</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Real-time toasts in the top dynamic navigation bar.</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={inAppToasts}
                    onClick={() => setInAppToasts(!inAppToasts)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer active:scale-95 ${inAppToasts ? 'bg-lime-500' : 'bg-stone-300'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${inAppToasts ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                  <div>
                    <div className="text-xs font-bold text-stone-900">Desktop Push Notifications</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Receive native system alerts when Meridian is running in the background.</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={desktopPush}
                    onClick={() => {
                      setDesktopPush(!desktopPush)
                      toast.success(desktopPush ? 'Desktop push disabled' : 'Desktop push enabled!')
                    }}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer active:scale-95 ${desktopPush ? 'bg-lime-500' : 'bg-stone-300'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${desktopPush ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                {/* Email Digest Cadence */}
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                  <div className="text-xs font-bold text-stone-900 mb-1">Email Digest Cadence</div>
                  <div className="text-[11px] text-stone-500 mb-3">Choose how frequently you receive task and sprint status summaries via email.</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'instant', label: 'Instant', sub: 'On every action' },
                      { id: 'daily', label: 'Daily 9:00 AM', sub: 'Morning brief' },
                      { id: 'weekly', label: 'Weekly', sub: 'Monday morning' },
                      { id: 'none', label: 'Off', sub: 'Zero emails' }
                    ].map(cadence => (
                      <button
                        key={cadence.id}
                        type="button"
                        onClick={() => {
                          setEmailDigest(cadence.id)
                          toast.success(`Email cadence set to ${cadence.label}`)
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer active:scale-95 ${
                          emailDigest === cadence.id
                            ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                            : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
                        }`}
                      >
                        <div className="text-xs font-bold">{cadence.label}</div>
                        <div className={`text-[10px] mt-0.5 ${emailDigest === cadence.id ? 'text-stone-300' : 'text-stone-400'}`}>{cadence.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Slack & Webhooks Integration */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Slack &amp; Webhook Broadcasts</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Stream live sprint milestones, completed handoffs, and critical bug alerts directly to your team channel.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200">
                    SLACK BOT CONNECTED
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="settings-slack-webhook" className="block text-xs font-bold text-stone-700 mb-1">Incoming Webhook URL</label>
                    <input
                      id="settings-slack-webhook"
                      type="text"
                      value={slackWebhookUrl}
                      onChange={e => setSlackWebhookUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-mono rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-slack-channel" className="block text-xs font-bold text-stone-700 mb-1">Channel</label>
                    <input
                      id="settings-slack-channel"
                      type="text"
                      value={slackChannel}
                      onChange={e => setSlackChannel(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-bold rounded-2xl bg-[#FAF8F5] border border-stone-200 focus:border-stone-400 outline-none font-sans"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleTestSlackWebhook}
                    className="px-4 py-2 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 text-xs font-bold shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                  >
                    <span>⚡ Send Test Ping</span>
                  </button>
                </div>
              </div>

              {/* Event Triggers Matrix */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100">
                  Granular Activity Triggers
                </h3>

                {[
                  { title: 'When a deliverable is assigned to you', desc: 'Direct alerts when you become the primary owner.', state: notifyOnAssign, set: setNotifyOnAssign },
                  { title: 'When you are @mentioned in task notes', desc: 'Alerts when teammates request your review or answer.', state: notifyOnMentions, set: setNotifyOnMentions },
                  { title: 'Stage transitions (In progress → Review → Done)', desc: 'Notifications on tasks you created or subscribe to.', state: notifyOnStageMove, set: setNotifyOnStageMove },
                  { title: 'Due date countdown warnings (24 hours prior)', desc: 'Urgent reminder before a task passes its deadline.', state: notifyOnDueDates, set: setNotifyOnDueDates },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/60">
                    <div>
                      <div className="text-xs font-bold text-stone-900">{item.title}</div>
                      <div className="text-[11px] text-stone-500">{item.desc}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.state}
                      onClick={() => item.set(!item.state)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer active:scale-95 shrink-0 ml-4 ${item.state ? 'bg-lime-500' : 'bg-stone-300'}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${item.state ? 'translate-x-5' : ''}`} />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* TAB 5: DEVELOPER & API ACCESS                              */}
          {/* ════════════════════════════════════════════════════════════ */}
          {activeTab === 'developer' && (
            <div id="panel-developer" role="tabpanel" aria-labelledby="tab-developer" className="space-y-6 max-w-4xl animate-in fade-in duration-200">
              
              {/* Personal Access Tokens (PAT) Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Personal Access Tokens (PAT)</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Use bearer tokens to automate task syncing, CI/CD deploys, and webhook scripting.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGeneratedTokenSecret(null)
                      setNewTokenModalOpen(true)
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#111318] hover:bg-black text-white text-xs font-bold shadow-md transition-all cursor-pointer active:scale-95"
                  >
                    <PlusIcon size={14} strokeWidth={2.5} />
                    <span>Generate New Token</span>
                  </button>
                </div>

                <div className="space-y-3 mt-5">
                  {apiTokens.map(tok => (
                    <div key={tok.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-stone-900">{tok.name}</span>
                          <span className="font-mono text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-md">
                            {tok.prefix}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-stone-400 font-mono mt-1">
                          <span>Created {tok.created}</span>
                          <span>•</span>
                          <span>Last used {tok.lastUsed}</span>
                          <span>•</span>
                          <span className="text-amber-700 font-semibold">{tok.expires}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-2">
                          {tok.scopes.map(s => (
                            <span key={s} className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRevokeToken(tok.id)}
                        className="px-3 py-1.5 rounded-xl text-stone-500 hover:text-rose-700 hover:bg-rose-50 border border-stone-200 text-xs font-bold transition-all cursor-pointer self-start sm:self-auto active:scale-95"
                      >
                        Revoke Token
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Accounts & OAuth Provider Services */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100 mb-5">
                  Connected Tooling &amp; Integrations
                </h3>

                <div className="space-y-3">
                  {[
                    { name: 'Google Workspace', desc: 'Sync calendar deadlines & OAuth2 Single Sign-On', status: 'Connected', email: valEmail, icon: 'G' },
                    { name: 'GitHub Actions & Repos', desc: 'Link commits and auto-move tasks to Under Review on PR', status: 'Connected', email: '@lead-dev', icon: 'GH' },
                    { name: 'Figma Dev Mode', desc: 'Embed high-fidelity prototypes and design tokens directly in tasks', status: 'Available', email: null, icon: 'F' },
                    { name: 'Linear Issue Sync', desc: 'Two-way sync between Meridian deliverables and Linear issues', status: 'Available', email: null, icon: 'L' }
                  ].map(tool => (
                    <div key={tool.name} className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-white border border-stone-200 font-black text-xs text-stone-800 flex items-center justify-center shadow-2xs">
                          {tool.icon}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-900">{tool.name}</span>
                            {tool.status === 'Connected' && (
                              <span className="px-2 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800 font-mono">
                                CONNECTED
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-stone-500 mt-0.5">{tool.desc}</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toast.success(`${tool.name} configuration triggered`)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                          tool.status === 'Connected'
                            ? 'bg-stone-200 hover:bg-stone-300 text-stone-700'
                            : 'bg-[#111318] hover:bg-black text-white shadow-xs'
                        }`}
                      >
                        {tool.status === 'Connected' ? 'Manage' : 'Connect'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* TAB 6: WORKSPACE & DATA GOVERNANCE                         */}
          {/* ════════════════════════════════════════════════════════════ */}
          {activeTab === 'workspace' && (
            <div id="panel-workspace" role="tabpanel" aria-labelledby="tab-workspace" className="space-y-6 max-w-4xl animate-in fade-in duration-200">
              
              {/* Regional & Localization Preferences */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100 mb-5">
                  Regional &amp; Date Preferences
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="settings-timezone" className="block text-xs font-bold text-stone-700 mb-1.5">Primary Timezone</label>
                    <select
                      id="settings-timezone"
                      value={timezone}
                      onChange={e => setTimezone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 outline-none cursor-pointer focus:border-stone-400 font-sans"
                    >
                      <option>America/Los_Angeles (PST UTC-8)</option>
                      <option>America/New_York (EST UTC-5)</option>
                      <option>Europe/London (GMT UTC+0)</option>
                      <option>Europe/Berlin (CET UTC+1)</option>
                      <option>Asia/Kolkata (IST UTC+5:30)</option>
                      <option>Asia/Tokyo (JST UTC+9)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="settings-language" className="block text-xs font-bold text-stone-700 mb-1.5">Language Locale</label>
                    <select
                      id="settings-language"
                      value={language}
                      onChange={e => setLanguage(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 outline-none cursor-pointer focus:border-stone-400 font-sans"
                    >
                      <option>English (US - Metric &amp; Imperial)</option>
                      <option>English (UK)</option>
                      <option>Deutsch (Deutschland)</option>
                      <option>Français (France)</option>
                      <option>日本語 (Japan)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="settings-date-format" className="block text-xs font-bold text-stone-700 mb-1.5">Date Display Format</label>
                    <select
                      id="settings-date-format"
                      value={dateFormat}
                      onChange={e => setDateFormat(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 outline-none cursor-pointer focus:border-stone-400 font-mono"
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 31/10/2026)</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 10/31/2026)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (ISO 8601)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="settings-first-day" className="block text-xs font-bold text-stone-700 mb-1.5">First Day of Week</label>
                    <select
                      id="settings-first-day"
                      value={firstDayOfWeek}
                      onChange={e => setFirstDayOfWeek(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-medium rounded-2xl bg-[#FAF8F5] border border-stone-200 outline-none cursor-pointer focus:border-stone-400 font-sans"
                    >
                      <option value="monday">Monday (Standard Agile Sprint)</option>
                      <option value="sunday">Sunday</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Data Export & Backup Vault */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Data Portability &amp; Vault Backup</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Export all workspace entities, audit telemetry, task records, and notes in open standard JSON &amp; CSV.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportWorkspaceArchive}
                    disabled={exportingData}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#111318] hover:bg-black text-white text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50 active:scale-95 shrink-0"
                  >
                    <Download size={14} />
                    <span>{exportingData ? 'Compiling Vault...' : 'Download Full Export (ZIP)'}</span>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-stone-500 font-mono">
                  <span>Last automated vault snapshot: Oct 30, 2026 at 04:00 UTC</span>
                  <span className="text-emerald-700 font-bold">● 100% Data Integrity</span>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-200 shadow-2xs space-y-4">
                <div className="flex items-center gap-2.5 text-rose-700 font-bold text-base pb-3 border-b border-rose-100">
                  <ShieldAlert size={18} />
                  <span>Danger Zone &amp; Data Purge</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50/50 border border-rose-200/70">
                  <div>
                    <div className="text-xs font-bold text-rose-900">Transfer Workspace Ownership</div>
                    <div className="text-[11px] text-rose-700 mt-0.5">Relinquish organization governance and assign another team member as primary owner.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toast.success('Ownership transfer modal opened')}
                    className="px-4 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    Transfer Ownership
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50/50 border border-rose-200/70">
                  <div>
                    <div className="text-xs font-bold text-rose-900">Purge Account &amp; Irrevocable Archive</div>
                    <div className="text-[11px] text-rose-700 mt-0.5">Permanently delete your profile and revoke all issued personal access tokens.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDangerModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    Delete Account
                  </button>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* ── MODAL 1: 2FA TOTP Interactive Setup Flow ── */}
      {setup2faModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-md animate-in fade-in duration-200">
          <div role="dialog" aria-modal="true" aria-labelledby="modal-2fa-title" className="bg-[#FAF8F5] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-stone-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#111318] text-lime-400 flex items-center justify-center shadow-xs">
                  <QrCode size={16} />
                </div>
                <h3 id="modal-2fa-title" className="text-base font-bold text-stone-900">Setup Authenticator App</h3>
              </div>
              <button
                type="button"
                onClick={() => setSetup2faModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-600">
              <p>Scan this QR code with <strong>Google Authenticator</strong>, <strong>1Password</strong>, or <strong>Authy</strong>:</p>

              {/* Simulated Elegant SVG QR Code Canvas */}
              <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-2xs flex flex-col items-center justify-center">
                <div className="w-40 h-40 bg-stone-900 rounded-xl p-3 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div className="w-10 h-10 border-4 border-white rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 bg-lime-400 rounded-xs" />
                    </div>
                    <div className="w-10 h-10 border-4 border-white rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 bg-lime-400 rounded-xs" />
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-1 px-1">
                    <div className="h-2 bg-white rounded-xs" />
                    <div className="h-2 bg-lime-400 rounded-xs" />
                    <div className="h-2 bg-white rounded-xs" />
                    <div className="h-2 bg-white rounded-xs" />
                    <div className="h-2 bg-lime-400 rounded-xs" />
                    <div className="h-2 bg-white rounded-xs" />
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="w-10 h-10 border-4 border-white rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 bg-lime-400 rounded-xs" />
                    </div>
                    <div className="w-8 h-8 bg-white/20 rounded-md flex items-center justify-center text-lime-400 font-bold text-[10px]">
                      MRD
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-mono font-bold text-stone-500">
                  <span>MRDN-9482-KINETIC-77</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText('MRDN-9482-KINETIC-77')
                      toast.success('Manual secret key copied!')
                    }}
                    className="p-1 hover:text-stone-900"
                    title="Copy secret key"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              </div>

              {/* 6-Digit Code Verification */}
              <form onSubmit={handleVerifyTotp} className="space-y-3">
                <label className="block font-bold text-stone-800">
                  Enter 6-Digit Verification Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="000000"
                  value={totpInputCode}
                  onChange={e => setTotpInputCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full text-center tracking-widest text-lg font-mono font-bold py-2.5 rounded-2xl bg-white border border-stone-200 outline-none focus:border-stone-900"
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSetup2faModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-200/60 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#111318] hover:bg-black text-white font-bold shadow-xs active:scale-95"
                  >
                    Verify &amp; Activate
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 2: Personal Access Token Generation Modal ── */}
      {newTokenModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-md animate-in fade-in duration-200">
          <div role="dialog" aria-modal="true" aria-labelledby="modal-token-title" className="bg-[#FAF8F5] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-stone-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#111318] text-lime-400 flex items-center justify-center shadow-xs">
                  <Terminal size={16} />
                </div>
                <h3 id="modal-token-title" className="text-base font-bold text-stone-900">Generate Personal Access Token</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewTokenModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X size={18} />
              </button>
            </div>

            {generatedTokenSecret ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                  <div className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>Personal Access Token Created!</span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Make sure to copy your personal access token now. You won’t be able to see it again!
                  </p>
                  <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-300 font-mono text-[11px] break-all select-all">
                    <span className="flex-1 font-bold text-stone-900">{generatedTokenSecret}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(generatedTokenSecret)
                        toast.success('Token copied to clipboard!')
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-sans font-bold hover:bg-emerald-700 shrink-0 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setNewTokenModalOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-[#111318] text-white font-bold"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleGenerateToken} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-stone-800 mb-1">Token Description / Name</label>
                  <input
                    type="text"
                    placeholder="e.g. GitHub Actions CI/CD Script"
                    value={newTokenName}
                    onChange={e => setNewTokenName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-stone-200 outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-800 mb-1">Expiration Period</label>
                  <select
                    value={newTokenExpiry}
                    onChange={e => setNewTokenExpiry(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-stone-200 outline-none"
                  >
                    <option value="30d">30 days</option>
                    <option value="60d">60 days</option>
                    <option value="90d">90 days (Recommended)</option>
                    <option value="1y">1 year</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-800 mb-1.5">Select Scopes</label>
                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-stone-200">
                    {[
                      { id: 'tasks:read', label: 'tasks:read (Read all deliverables & stages)' },
                      { id: 'tasks:write', label: 'tasks:write (Create, move & close deliverables)' },
                      { id: 'org:admin', label: 'org:admin (Manage members & workspace settings)' },
                      { id: 'telemetry:read', label: 'telemetry:read (Query burndown & velocity API)' },
                    ].map(scope => (
                      <label key={scope.id} className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700 font-mono">
                        <input
                          type="checkbox"
                          checked={newTokenScopes.includes(scope.id)}
                          onChange={e => {
                            if (e.target.checked) setNewTokenScopes(prev => [...prev, scope.id])
                            else setNewTokenScopes(prev => prev.filter(s => s !== scope.id))
                          }}
                          className="rounded text-stone-900"
                        />
                        <span>{scope.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setNewTokenModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-200/60 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#111318] hover:bg-black text-white font-bold shadow-xs active:scale-95"
                  >
                    Generate Token
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL 3: Account Deletion Double Confirmation ── */}
      {dangerModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div role="dialog" aria-modal="true" aria-labelledby="modal-danger-title" className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-rose-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 id="modal-danger-title" className="text-lg font-bold text-stone-950">Irrevocable Account Deletion</h3>
              <p className="text-xs text-stone-500 mt-1">
                Are you sure you want to delete your profile? All active sessions, assigned tasks, and personal API tokens will be purged immediately.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono text-stone-600">
              Type <strong className="text-rose-600">DELETE</strong> to confirm this operation:
            </div>
            <input
              type="text"
              placeholder="Type DELETE to confirm"
              className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-white border border-stone-200 outline-none focus:border-rose-500"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDangerModalOpen(false)}
                className="px-4 py-2 rounded-xl text-stone-600 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setDangerModalOpen(false)
                  logout()
                  toast.success('Account purged. Redirecting...')
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs"
              >
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}

    </ProtectedRoute>
  )
}
