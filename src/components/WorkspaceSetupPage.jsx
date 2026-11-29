"use client"

import Sidebar from '@/components/sidebar'
import ProtectedRoute from '@/components/ProtectedRoute'
import DynamicHeader from '@/components/DynamicHeader'
import OrgOnboarding from '@/components/OrgOnboarding'

export default function WorkspaceSetupPage() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full bg-[#FAF8F5]">
        <Sidebar />
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 overflow-y-auto pt-[calc(4rem+env(safe-area-inset-top))] lg:pt-6">
          <DynamicHeader />
          <OrgOnboarding />
        </main>
      </div>
    </ProtectedRoute>
  )
}
