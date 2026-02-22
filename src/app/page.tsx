import { redirectToClioAuthorize } from './actions'
import { ConnectOrDashboard } from '@/components/ConnectOrDashboard'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-800">Clio Integration</h1>
        <p className="mt-2 text-slate-600">
          Connect your Clio account to access your data via the API.
        </p>
        <ConnectOrDashboard redirectAction={redirectToClioAuthorize} />
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">
        Authorization — redirect to Clio to grant access
      </p>
    </div>
  )
}
