import { Sidebar } from '@/components/Sidebar'
import { ApiErrorToast } from '@/components/ApiErrorToast'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm flex min-h-screen">
      <Sidebar />
      <ApiErrorToast />
      <main className="flex-1 min-w-0 md:ml-60 p-4 md:p-8 pt-16 md:pt-8">
        {children}
      </main>
    </div>
  )
}
