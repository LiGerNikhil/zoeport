import { SettingsForm } from "@/components/admin/settings-form"

export default function AdminSettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure your store preferences
        </p>
      </div>
      <SettingsForm />
    </div>
  )
}
