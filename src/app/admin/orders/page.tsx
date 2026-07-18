import { OrdersBoard } from "@/components/admin/orders-board"

export default function AdminOrdersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Drag orders across status columns or use the action buttons
        </p>
      </div>
      <OrdersBoard />
    </div>
  )
}
