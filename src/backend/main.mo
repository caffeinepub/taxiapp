import Text "mo:core/Text";
import Int "mo:core/Int";
import List "mo:core/List";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  //------------------- Types -------------------//
  type DriverStatus = {
    #available;
    #busy;
    #offline;
  };

  module DriverStatus {
    public func compare(a : DriverStatus, b : DriverStatus) : Order.Order {
      switch (a, b) {
        case (#available, #available) { #equal };
        case (#available, _) { #less };
        case (#busy, #available) { #greater };
        case (#busy, #busy) { #equal };
        case (#busy, #offline) { #less };
        case (#offline, #offline) { #equal };
        case (#offline, _) { #greater };
      };
    };
  };

  type RideStatus = {
    #pending;
    #assigned;
    #in_progress;
    #completed;
    #cancelled;
  };

  module RideStatus {
    public func compare(a : RideStatus, b : RideStatus) : Order.Order {
      switch (a, b) {
        case (#pending, #pending) { #equal };
        case (#pending, _) { #less };
        case (#assigned, #pending) { #greater };
        case (#assigned, #assigned) { #equal };
        case (#assigned, _) { #less };
        case (#in_progress, #in_progress) { #equal };
        case (#in_progress, #completed) { #greater };
        case (#in_progress, #cancelled) { #greater };
        case (#in_progress, _) { #less };
        case (#completed, #completed) { #equal };
        case (#completed, #cancelled) { #less };
        case (#completed, _) { #greater };
        case (#cancelled, #cancelled) { #equal };
        case (#cancelled, _) { #greater };
      };
    };
  };

  public type User = {
    id : Nat;
    name : Text;
    principal : Principal;
    createdAt : Time.Time;
  };

  module User {
    public func compare(a : User, b : User) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  public type Driver = {
    id : Nat;
    name : Text;
    phone : Text;
    vehicleModel : Text;
    vehiclePlate : Text;
    status : DriverStatus;
    totalRides : Nat;
    createdAt : Time.Time;
  };

  module Driver {
    public func compare(a : Driver, b : Driver) : Order.Order {
      Nat.compare(a.id, b.id);
    };

    public func compareByStatus(a : Driver, b : Driver) : Order.Order {
      switch (DriverStatus.compare(a.status, b.status)) {
        case (#equal) {
          Nat.compare(a.id, b.id);
        };
        case (other) { other };
      };
    };
  };

  public type Ride = {
    id : Nat;
    userId : Nat;
    driverId : ?Nat;
    pickupLocation : Text;
    dropoffLocation : Text;
    fareEstimate : Nat;
    status : RideStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  module Ride {
    public func compare(a : Ride, b : Ride) : Order.Order {
      Nat.compare(a.id, b.id);
    };

    public func compareByStatus(a : Ride, b : Ride) : Order.Order {
      switch (RideStatus.compare(a.status, b.status)) {
        case (#equal) {
          Nat.compare(a.id, b.id);
        };
        case (other) { other };
      };
    };
  };

  public type UserProfile = {
    name : Text;
  };

  public type DashboardStats = {
    totalRides : Nat;
    activeDrivers : Nat;
    pendingBookings : Nat;
    completedRides : Nat;
  };

  //------------------- Persistent Storage -------------------//
  var nextUserId = 1;
  var nextDriverId = 1;
  var nextRideId = 1;

  let users = Map.empty<Nat, User>();
  let drivers = Map.empty<Nat, Driver>();
  let rides = Map.empty<Nat, Ride>();
  let principalToUserId = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  //------------------- Helper Functions -------------------//
  func getUserIdFromPrincipal(p : Principal) : ?Nat {
    principalToUserId.get(p);
  };

  func getUserByPrincipal(p : Principal) : ?User {
    switch (getUserIdFromPrincipal(p)) {
      case (?userId) { users.get(userId) };
      case (null) { null };
    };
  };

  //------------------- User Profile Methods -------------------//
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  //------------------- Public Methods -------------------//
  public shared ({ caller }) func registerUser(name : Text) : async () {
    if (getUserByPrincipal(caller) != null) {
      Runtime.trap("User already registered");
    };

    let userId = nextUserId;
    nextUserId += 1;

    let user : User = {
      id = userId;
      name;
      principal = caller;
      createdAt = Time.now();
    };

    users.add(userId, user);
    principalToUserId.add(caller, userId);
    
    // Assign user role
    AccessControl.assignRole(accessControlState, caller, caller, #user);
    
    // Initialize user profile
    let profile : UserProfile = {
      name;
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getMyProfile() : async ?User {
    getUserByPrincipal(caller);
  };

  public query ({ caller }) func isAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public shared ({ caller }) func bookRide(pickupLocation : Text, dropoffLocation : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can book rides");
    };

    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        let rideId = nextRideId;
        nextRideId += 1;

        let ride : Ride = {
          id = rideId;
          userId;
          driverId = null;
          pickupLocation;
          dropoffLocation;
          fareEstimate = (pickupLocation.size() + dropoffLocation.size()) * 100;
          status = #pending;
          createdAt = Time.now();
          updatedAt = Time.now();
        };

        rides.add(rideId, ride);
      };
      case (null) { Runtime.trap("User not registered") };
    };
  };

  public query ({ caller }) func getMyRides() : async [Ride] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view their rides");
    };

    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        let userRides = List.empty<Ride>();
        for (ride in rides.values()) {
          if (ride.userId == userId) {
            userRides.add(ride);
          };
        };
        userRides.toArray().sort();
      };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getAllRides() : async [Ride] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all rides");
    };
    rides.values().toArray().sort();
  };

  public query ({ caller }) func getAllUsers() : async [User] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    users.values().toArray().sort();
  };

  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view dashboard stats");
    };

    var totalRides = 0;
    var activeDrivers = 0;
    var pendingBookings = 0;
    var completedRides = 0;

    for (ride in rides.values()) {
      totalRides += 1;
      switch (ride.status) {
        case (#pending) { pendingBookings += 1 };
        case (#completed) { completedRides += 1 };
        case (_) {};
      };
    };

    for (driver in drivers.values()) {
      if (driver.status == #available or driver.status == #busy) {
        activeDrivers += 1;
      };
    };

    {
      totalRides;
      activeDrivers;
      pendingBookings;
      completedRides;
    };
  };

  // Admin-only functions
  public shared ({ caller }) func updateRideStatus(rideId : Nat, status : RideStatus, driverId : ?Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update ride status");
    };

    switch (rides.get(rideId)) {
      case (?ride) {
        let updatedRide : Ride = {
          id = ride.id;
          userId = ride.userId;
          driverId;
          pickupLocation = ride.pickupLocation;
          dropoffLocation = ride.dropoffLocation;
          fareEstimate = ride.fareEstimate;
          status;
          createdAt = ride.createdAt;
          updatedAt = Time.now();
        };

        rides.add(rideId, updatedRide);
      };
      case (null) { Runtime.trap("Ride not found") };
    };
  };

  public shared ({ caller }) func addDriver(name : Text, phone : Text, vehicleModel : Text, vehiclePlate : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add drivers");
    };

    let driverId = nextDriverId;
    nextDriverId += 1;

    let driver : Driver = {
      id = driverId;
      name;
      phone;
      vehicleModel;
      vehiclePlate;
      status = #offline;
      totalRides = 0;
      createdAt = Time.now();
    };

    drivers.add(driverId, driver);
  };

  public shared ({ caller }) func updateDriver(id : Nat, name : Text, phone : Text, vehicleModel : Text, vehiclePlate : Text, status : DriverStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update drivers");
    };

    switch (drivers.get(id)) {
      case (?driver) {
        let updatedDriver : Driver = {
          id;
          name;
          phone;
          vehicleModel;
          vehiclePlate;
          status;
          totalRides = driver.totalRides;
          createdAt = driver.createdAt;
        };

        drivers.add(id, updatedDriver);
      };
      case (null) { Runtime.trap("Driver not found") };
    };
  };

  public shared ({ caller }) func removeDriver(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove drivers");
    };

    drivers.remove(id);
  };

  // Public driver queries (no authorization needed - all users can view)
  public query ({ caller }) func getDrivers() : async [Driver] {
    drivers.values().toArray().sort();
  };

  public query ({ caller }) func getAvailableDrivers() : async [Driver] {
    let availableDrivers = List.empty<Driver>();
    for (driver in drivers.values()) {
      if (driver.status == #available) {
        availableDrivers.add(driver);
      };
    };
    availableDrivers.toArray().sort(Driver.compareByStatus);
  };

  public query ({ caller }) func estimateFare(pickupLocation : Text, dropoffLocation : Text) : async Nat {
    (pickupLocation.size() + dropoffLocation.size()) * 100;
  };
};
