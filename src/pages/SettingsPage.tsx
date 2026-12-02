import { useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { resetStaffPassword } from '../lib/staffApi'

export default function SettingsPage() {
  const { user } = useAuth()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!user?.id) {
      toast.error('You are not signed in.')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.')
      return
    }

    setSubmitting(true)
    try {
      await resetStaffPassword(user.id, newPassword)
      toast.success('Password updated.')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      toast.error('Could not update password. Try again or contact a Super Admin.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage your admin account. Additional settings (privacy thresholds,
          feature flags) will be added post-launch.
        </p>
      </div>

      <form
        onSubmit={(e) => void onSubmit(e)}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        data-testid="settings-change-password-form"
      >
        <h3 className="text-sm font-semibold text-slate-900">
          Change my password
        </h3>
        <p className="text-xs text-slate-500">
          Signed in as {user?.email ?? '—'}. Uses the staff password-reset API
          for your own account.
        </p>

        <div>
          <label
            htmlFor="settings-new-password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            New password
          </label>
          <input
            id="settings-new-password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            data-testid="settings-new-password"
          />
        </div>

        <div>
          <label
            htmlFor="settings-confirm-password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Confirm new password
          </label>
          <input
            id="settings-confirm-password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            data-testid="settings-confirm-password"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !user?.id}
          className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white hover:bg-rodwork-blue/90 disabled:opacity-60"
          data-testid="settings-password-submit"
        >
          {submitting ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </div>
  )
}
