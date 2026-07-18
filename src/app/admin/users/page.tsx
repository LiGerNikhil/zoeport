import { UsersList } from "@/components/admin/users-list"

export default function AdminUsersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage registered customers and administrators
        </p>
      </div>
      <UsersList />
    </div>
  )
}
