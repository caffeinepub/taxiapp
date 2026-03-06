import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Ride {
    id: bigint;
    status: RideStatus;
    driverId?: bigint;
    fareEstimate: bigint;
    dropoffLocation: string;
    userId: bigint;
    createdAt: Time;
    updatedAt: Time;
    pickupLocation: string;
}
export interface Driver {
    id: bigint;
    status: DriverStatus;
    vehiclePlate: string;
    name: string;
    createdAt: Time;
    vehicleModel: string;
    phone: string;
    totalRides: bigint;
}
export interface User {
    id: bigint;
    principal: Principal;
    name: string;
    createdAt: Time;
}
export interface DashboardStats {
    pendingBookings: bigint;
    completedRides: bigint;
    activeDrivers: bigint;
    totalRides: bigint;
}
export interface UserProfile {
    name: string;
}
export enum DriverStatus {
    busy = "busy",
    available = "available",
    offline = "offline"
}
export enum RideStatus {
    assigned = "assigned",
    cancelled = "cancelled",
    pending = "pending",
    in_progress = "in_progress",
    completed = "completed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDriver(name: string, phone: string, vehicleModel: string, vehiclePlate: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookRide(pickupLocation: string, dropoffLocation: string): Promise<void>;
    estimateFare(pickupLocation: string, dropoffLocation: string): Promise<bigint>;
    getAllRides(): Promise<Array<Ride>>;
    getAllUsers(): Promise<Array<User>>;
    getAvailableDrivers(): Promise<Array<Driver>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<DashboardStats>;
    getDrivers(): Promise<Array<Driver>>;
    getMyProfile(): Promise<User | null>;
    getMyRides(): Promise<Array<Ride>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    registerUser(name: string): Promise<void>;
    removeDriver(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDriver(id: bigint, name: string, phone: string, vehicleModel: string, vehiclePlate: string, status: DriverStatus): Promise<void>;
    updateRideStatus(rideId: bigint, status: RideStatus, driverId: bigint | null): Promise<void>;
}
