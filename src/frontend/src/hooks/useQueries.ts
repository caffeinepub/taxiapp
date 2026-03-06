import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type DashboardStats,
  type Driver,
  DriverStatus,
  type Ride,
  RideStatus,
  type User,
  type UserProfile,
  UserRole,
} from "../backend.d";
import { useActor } from "./useActor";

// ── Profile & Auth ──────────────────────────────────────────────────────────

export function useMyProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<User | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerUser(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

// ── Rides ───────────────────────────────────────────────────────────────────

export function useMyRides() {
  const { actor, isFetching } = useActor();
  return useQuery<Ride[]>({
    queryKey: ["myRides"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyRides();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllRides() {
  const { actor, isFetching } = useActor();
  return useQuery<Ride[]>({
    queryKey: ["allRides"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRides();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEstimateFare() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      pickup,
      dropoff,
    }: {
      pickup: string;
      dropoff: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.estimateFare(pickup, dropoff);
    },
  });
}

export function useBookRide() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      pickup,
      dropoff,
    }: {
      pickup: string;
      dropoff: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.bookRide(pickup, dropoff);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myRides"] });
      queryClient.invalidateQueries({ queryKey: ["allRides"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateRideStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      rideId,
      status,
      driverId,
    }: {
      rideId: bigint;
      status: RideStatus;
      driverId: bigint | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateRideStatus(rideId, status, driverId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allRides"] });
      queryClient.invalidateQueries({ queryKey: ["myRides"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

// ── Drivers ─────────────────────────────────────────────────────────────────

export function useDrivers() {
  const { actor, isFetching } = useActor();
  return useQuery<Driver[]>({
    queryKey: ["drivers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDrivers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAvailableDrivers() {
  const { actor, isFetching } = useActor();
  return useQuery<Driver[]>({
    queryKey: ["availableDrivers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableDrivers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddDriver() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      phone,
      vehicleModel,
      vehiclePlate,
    }: {
      name: string;
      phone: string;
      vehicleModel: string;
      vehiclePlate: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addDriver(name, phone, vehicleModel, vehiclePlate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["availableDrivers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateDriver() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      phone,
      vehicleModel,
      vehiclePlate,
      status,
    }: {
      id: bigint;
      name: string;
      phone: string;
      vehicleModel: string;
      vehiclePlate: string;
      status: DriverStatus;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateDriver(
        id,
        name,
        phone,
        vehicleModel,
        vehiclePlate,
        status,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["availableDrivers"] });
    },
  });
}

export function useRemoveDriver() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.removeDriver(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["availableDrivers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

// ── Users ────────────────────────────────────────────────────────────────────

export function useAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<User[]>({
    queryKey: ["allUsers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: {
      user: Principal;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}

// ── Dashboard ────────────────────────────────────────────────────────────────

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats | null>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Re-exports for convenience ───────────────────────────────────────────────
export { DriverStatus, RideStatus, UserRole };
