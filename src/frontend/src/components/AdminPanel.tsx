import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Activity,
  Car,
  CheckCircle,
  Clock,
  LayoutDashboard,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Save,
  Trash2,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Driver } from "../backend.d";
import {
  DriverStatus,
  RideStatus,
  UserRole,
  useAddDriver,
  useAllRides,
  useAllUsers,
  useAssignRole,
  useDashboardStats,
  useDrivers,
  useRemoveDriver,
  useUpdateDriver,
  useUpdateRideStatus,
} from "../hooks/useQueries";
import { DriverStatusBadge, RideStatusBadge } from "./StatusBadge";

type AdminTab = "dashboard" | "rides" | "drivers" | "users";

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  const tabs = [
    { id: "dashboard" as AdminTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "rides" as AdminTab, label: "Rides", icon: MapPin },
    { id: "drivers" as AdminTab, label: "Drivers", icon: Car },
    { id: "users" as AdminTab, label: "Users", icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-bold mb-1">Admin Panel</h1>
        <p className="text-muted-foreground">
          Manage rides, drivers, and users
        </p>
      </motion.div>

      {/* Tab navigation */}
      <div className="flex gap-1 p-1 bg-secondary/50 rounded-xl border border-border/50 w-fit mb-8 flex-wrap">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.id}
            data-ocid={`admin.${tab.id}_tab`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-primary text-primary-foreground taxi-glow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === "dashboard" && <DashboardTab />}
        {activeTab === "rides" && <RidesTab />}
        {activeTab === "drivers" && <DriversTab />}
        {activeTab === "users" && <UsersTab />}
      </motion.div>
    </div>
  );
}

// ─── Dashboard Tab ────────────────────────────────────────────────────────────

function DashboardTab() {
  const { data: stats, isLoading } = useDashboardStats();

  const statCards = [
    {
      label: "Total Rides",
      value: stats ? String(stats.totalRides) : "—",
      icon: TrendingUp,
      color: "text-primary",
      bg: "bg-primary/15 border-primary/25",
    },
    {
      label: "Active Drivers",
      value: stats ? String(stats.activeDrivers) : "—",
      icon: Car,
      color: "text-emerald-400",
      bg: "bg-emerald-500/15 border-emerald-500/25",
    },
    {
      label: "Pending Bookings",
      value: stats ? String(stats.pendingBookings) : "—",
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/15 border-amber-500/25",
    },
    {
      label: "Completed Rides",
      value: stats ? String(stats.completedRides) : "—",
      icon: CheckCircle,
      color: "text-blue-400",
      bg: "bg-blue-500/15 border-blue-500/25",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="glass-card border-border/50">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.bg}`}
                  >
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mb-1" />
                ) : (
                  <p
                    className={`font-display text-3xl font-bold ${card.color}`}
                  >
                    {card.value}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {card.label}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass-card border-border/50">
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            System Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Your FastGo platform is running smoothly. Monitor rides, manage
            drivers, and assign user roles from the tabs above.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-sm text-emerald-400 font-medium">
              All systems operational
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Rides Tab ────────────────────────────────────────────────────────────────

function RidesTab() {
  const { data: rides, isLoading } = useAllRides();
  const { data: drivers } = useDrivers();
  const updateStatus = useUpdateRideStatus();

  const handleStatusChange = async (
    rideId: bigint,
    status: RideStatus,
    driverId: bigint | null,
  ) => {
    try {
      await updateStatus.mutateAsync({ rideId, status, driverId });
      toast.success("Ride status updated");
    } catch {
      toast.error("Failed to update ride status");
    }
  };

  const handleDriverAssign = async (
    rideId: bigint,
    currentStatus: RideStatus,
    driverId: bigint | null,
  ) => {
    try {
      await updateStatus.mutateAsync({
        rideId,
        status: currentStatus,
        driverId,
      });
      toast.success(driverId ? "Driver assigned" : "Driver unassigned");
    } catch {
      toast.error("Failed to assign driver");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">All Rides</h2>
        <span className="text-muted-foreground text-sm">
          {rides?.length ?? 0} total
        </span>
      </div>

      {isLoading ? (
        <div data-ocid="loading.loading_state" className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : !rides || rides.length === 0 ? (
        <Card className="glass-card border-border/50">
          <CardContent className="py-12 text-center">
            <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No rides yet</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <Table data-ocid="admin.rides_table">
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground">ID</TableHead>
                  <TableHead className="text-muted-foreground">
                    Pickup
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Dropoff
                  </TableHead>
                  <TableHead className="text-muted-foreground">Fare</TableHead>
                  <TableHead className="text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Driver
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rides.map((ride, index) => (
                  <TableRow
                    key={String(ride.id)}
                    data-ocid={`admin.rides_row.${index + 1}`}
                    className="border-border/50 hover:bg-secondary/30"
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{String(ride.id)}
                    </TableCell>
                    <TableCell className="max-w-[140px]">
                      <span
                        className="truncate block text-sm"
                        title={ride.pickupLocation}
                      >
                        {ride.pickupLocation}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[140px]">
                      <span
                        className="truncate block text-sm text-muted-foreground"
                        title={ride.dropoffLocation}
                      >
                        {ride.dropoffLocation}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium text-primary text-sm">
                      ₹{Number(ride.fareEstimate).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={ride.status}
                        onValueChange={(val) =>
                          handleStatusChange(
                            ride.id,
                            val as RideStatus,
                            ride.driverId ?? null,
                          )
                        }
                        disabled={updateStatus.isPending}
                      >
                        <SelectTrigger className="w-36 h-8 text-xs bg-secondary/50 border-border/70">
                          <SelectValue>
                            <RideStatusBadge status={ride.status} />
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(RideStatus).map((s) => (
                            <SelectItem key={s} value={s}>
                              <RideStatusBadge status={s} />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={
                          ride.driverId != null ? String(ride.driverId) : "none"
                        }
                        onValueChange={(val) =>
                          handleDriverAssign(
                            ride.id,
                            ride.status,
                            val === "none" ? null : BigInt(val),
                          )
                        }
                        disabled={updateStatus.isPending}
                      >
                        <SelectTrigger className="w-36 h-8 text-xs bg-secondary/50 border-border/70">
                          <SelectValue placeholder="Assign driver" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Unassigned</SelectItem>
                          {drivers?.map((d) => (
                            <SelectItem key={String(d.id)} value={String(d.id)}>
                              {d.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── Drivers Tab ──────────────────────────────────────────────────────────────

interface EditDriverForm {
  name: string;
  phone: string;
  vehicleModel: string;
  vehiclePlate: string;
  status: DriverStatus;
}

function DriversTab() {
  const { data: drivers, isLoading } = useDrivers();
  const addDriver = useAddDriver();
  const updateDriver = useUpdateDriver();
  const removeDriver = useRemoveDriver();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [newDriver, setNewDriver] = useState({
    name: "",
    phone: "",
    vehicleModel: "",
    vehiclePlate: "",
  });
  const [editForm, setEditForm] = useState<EditDriverForm>({
    name: "",
    phone: "",
    vehicleModel: "",
    vehiclePlate: "",
    status: DriverStatus.available,
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newDriver.name ||
      !newDriver.phone ||
      !newDriver.vehicleModel ||
      !newDriver.vehiclePlate
    ) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      await addDriver.mutateAsync(newDriver);
      toast.success("Driver added successfully!");
      setNewDriver({ name: "", phone: "", vehicleModel: "", vehiclePlate: "" });
      setShowAddForm(false);
    } catch {
      toast.error("Failed to add driver");
    }
  };

  const handleEditOpen = (driver: Driver) => {
    setEditingDriver(driver);
    setEditForm({
      name: driver.name,
      phone: driver.phone,
      vehicleModel: driver.vehicleModel,
      vehiclePlate: driver.vehiclePlate,
      status: driver.status,
    });
  };

  const handleUpdate = async () => {
    if (!editingDriver) return;
    try {
      await updateDriver.mutateAsync({
        id: editingDriver.id,
        ...editForm,
      });
      toast.success("Driver updated successfully!");
      setEditingDriver(null);
    } catch {
      toast.error("Failed to update driver");
    }
  };

  const handleRemove = async (id: bigint) => {
    try {
      await removeDriver.mutateAsync(id);
      toast.success("Driver removed");
    } catch {
      toast.error("Failed to remove driver");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Drivers</h2>
        <Button
          data-ocid="admin.add_driver_button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 taxi-glow-sm"
          size="sm"
        >
          {showAddForm ? (
            <X className="w-4 h-4" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {showAddForm ? "Cancel" : "Add Driver"}
        </Button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
        >
          <Card className="glass-card border-primary/25">
            <CardHeader>
              <CardTitle className="font-display text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                New Driver
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleAdd}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div className="space-y-2">
                  <Label className="text-sm">Full Name</Label>
                  <Input
                    data-ocid="admin.driver_name_input"
                    placeholder="e.g. Rahul Sharma"
                    value={newDriver.name}
                    onChange={(e) =>
                      setNewDriver((p) => ({ ...p, name: e.target.value }))
                    }
                    className="bg-secondary/50 border-border/70"
                    disabled={addDriver.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Phone Number</Label>
                  <Input
                    data-ocid="admin.driver_phone_input"
                    placeholder="e.g. 98765-43210"
                    value={newDriver.phone}
                    onChange={(e) =>
                      setNewDriver((p) => ({ ...p, phone: e.target.value }))
                    }
                    className="bg-secondary/50 border-border/70"
                    disabled={addDriver.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Vehicle Model</Label>
                  <Input
                    data-ocid="admin.driver_vehicle_model_input"
                    placeholder="e.g. Maruti Swift 2022"
                    value={newDriver.vehicleModel}
                    onChange={(e) =>
                      setNewDriver((p) => ({
                        ...p,
                        vehicleModel: e.target.value,
                      }))
                    }
                    className="bg-secondary/50 border-border/70"
                    disabled={addDriver.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Vehicle Plate</Label>
                  <Input
                    data-ocid="admin.driver_plate_input"
                    placeholder="e.g. ABC-123"
                    value={newDriver.vehiclePlate}
                    onChange={(e) =>
                      setNewDriver((p) => ({
                        ...p,
                        vehiclePlate: e.target.value,
                      }))
                    }
                    className="bg-secondary/50 border-border/70"
                    disabled={addDriver.isPending}
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button
                    data-ocid="admin.driver_submit_button"
                    type="submit"
                    disabled={addDriver.isPending}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
                  >
                    {addDriver.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {addDriver.isPending ? "Adding..." : "Save Driver"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Drivers list */}
      {isLoading ? (
        <div data-ocid="loading.loading_state" className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : !drivers || drivers.length === 0 ? (
        <Card className="glass-card border-border/50">
          <CardContent className="py-12 text-center">
            <Car className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No drivers registered yet</p>
          </CardContent>
        </Card>
      ) : (
        <div data-ocid="admin.drivers_list" className="space-y-3">
          {drivers.map((driver, index) => (
            <motion.div
              key={String(driver.id)}
              data-ocid={`admin.driver_item.${index + 1}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
                <Car className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold">{driver.name}</p>
                  <DriverStatusBadge status={driver.status} />
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {driver.phone} · {driver.vehicleModel} · {driver.vehiclePlate}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {String(driver.totalRides)} rides completed
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  data-ocid={`admin.driver_edit_button.${index + 1}`}
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditOpen(driver)}
                  className="border-border/70 hover:border-primary/50 hover:text-primary gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button
                  data-ocid={`admin.driver_delete_button.${index + 1}`}
                  variant="outline"
                  size="sm"
                  onClick={() => handleRemove(driver.id)}
                  disabled={removeDriver.isPending}
                  className="border-border/70 hover:border-destructive/50 hover:text-destructive gap-1"
                >
                  {removeDriver.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  Remove
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit Driver Dialog */}
      <Dialog
        open={!!editingDriver}
        onOpenChange={(open) => !open && setEditingDriver(null)}
      >
        <DialogContent className="bg-card border-border/70 text-foreground">
          <DialogHeader>
            <DialogTitle className="font-display">Edit Driver</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">Name</Label>
                <Input
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="bg-secondary/50 border-border/70"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Phone</Label>
                <Input
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="bg-secondary/50 border-border/70"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Vehicle Model</Label>
                <Input
                  value={editForm.vehicleModel}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, vehicleModel: e.target.value }))
                  }
                  className="bg-secondary/50 border-border/70"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Plate Number</Label>
                <Input
                  value={editForm.vehiclePlate}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, vehiclePlate: e.target.value }))
                  }
                  className="bg-secondary/50 border-border/70"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Status</Label>
              <Select
                value={editForm.status}
                onValueChange={(val) =>
                  setEditForm((p) => ({ ...p, status: val as DriverStatus }))
                }
              >
                <SelectTrigger className="bg-secondary/50 border-border/70">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={DriverStatus.available}>
                    Available
                  </SelectItem>
                  <SelectItem value={DriverStatus.busy}>Busy</SelectItem>
                  <SelectItem value={DriverStatus.offline}>Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingDriver(null)}
              data-ocid="admin.driver.cancel_button"
              className="border-border/70"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateDriver.isPending}
              data-ocid="admin.driver.save_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
            >
              {updateDriver.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {updateDriver.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Users Tab ────────────────────────────────────────────────────────────────

function UsersTab() {
  const { data: users, isLoading } = useAllUsers();
  const assignRole = useAssignRole();

  const handleRoleChange = async (principal: unknown, role: UserRole) => {
    try {
      await assignRole.mutateAsync({
        user: principal as Parameters<typeof assignRole.mutateAsync>[0]["user"],
        role,
      });
      toast.success("User role updated");
    } catch {
      toast.error("Failed to update role");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Users</h2>
        <span className="text-muted-foreground text-sm">
          {users?.length ?? 0} registered
        </span>
      </div>

      {isLoading ? (
        <div data-ocid="loading.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : !users || users.length === 0 ? (
        <Card className="glass-card border-border/50">
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No users registered yet</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <Table data-ocid="admin.users_table">
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground">ID</TableHead>
                  <TableHead className="text-muted-foreground">Name</TableHead>
                  <TableHead className="text-muted-foreground">
                    Principal
                  </TableHead>
                  <TableHead className="text-muted-foreground">Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user, index) => (
                  <TableRow
                    key={String(user.id)}
                    data-ocid={`admin.users_row.${index + 1}`}
                    className="border-border/50 hover:bg-secondary/30"
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{String(user.id)}
                    </TableCell>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground max-w-[140px]">
                      <span
                        className="truncate block"
                        title={user.principal?.toString?.() ?? ""}
                      >
                        {user.principal?.toString?.()?.slice(0, 16) ?? "—"}...
                      </span>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={UserRole.user}
                        onValueChange={(val) =>
                          handleRoleChange(user.principal, val as UserRole)
                        }
                        disabled={assignRole.isPending}
                      >
                        <SelectTrigger className="w-28 h-8 text-xs bg-secondary/50 border-border/70">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={UserRole.admin}>Admin</SelectItem>
                          <SelectItem value={UserRole.user}>User</SelectItem>
                          <SelectItem value={UserRole.guest}>Guest</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
