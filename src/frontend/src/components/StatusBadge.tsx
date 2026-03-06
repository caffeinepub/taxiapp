import { DriverStatus, RideStatus } from "../backend.d";

interface RideStatusBadgeProps {
  status: RideStatus;
}

export function RideStatusBadge({ status }: RideStatusBadgeProps) {
  const map: Record<RideStatus, { label: string; cls: string }> = {
    [RideStatus.pending]: { label: "Pending", cls: "status-pending" },
    [RideStatus.assigned]: { label: "Assigned", cls: "status-assigned" },
    [RideStatus.in_progress]: {
      label: "In Progress",
      cls: "status-in-progress",
    },
    [RideStatus.completed]: { label: "Completed", cls: "status-completed" },
    [RideStatus.cancelled]: { label: "Cancelled", cls: "status-cancelled" },
  };

  const { label, cls } = map[status] ?? { label: String(status), cls: "" };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {label}
    </span>
  );
}

interface DriverStatusBadgeProps {
  status: DriverStatus;
}

export function DriverStatusBadge({ status }: DriverStatusBadgeProps) {
  const map: Record<DriverStatus, { label: string; cls: string }> = {
    [DriverStatus.available]: { label: "Available", cls: "driver-available" },
    [DriverStatus.busy]: { label: "Busy", cls: "driver-busy" },
    [DriverStatus.offline]: { label: "Offline", cls: "driver-offline" },
  };

  const { label, cls } = map[status] ?? { label: String(status), cls: "" };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {label}
    </span>
  );
}
