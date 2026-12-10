import { Sidebar } from '@/components/Sidebar'
import { ApiErrorToast } from '@/components/ApiErrorToast'
import { NotificationBell } from '@/components/NotificationBell'
import { EmailVerifyBanner } from '@/components/EmailVerifyBanner'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <ApiErrorToast />
      <div className="flex-1 min-w-0 md:ml-60 flex flex-col">
        <header className="sticky top-0 z-40 flex justify-end items-center px-4 md:px-8 py-3 bg-white/80 backdrop-blur-sm border-b border-gray-100">
          <NotificationBell />
        </header>
        <EmailVerifyBanner />
        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
