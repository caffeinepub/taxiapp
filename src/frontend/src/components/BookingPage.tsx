import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calculator,
  Car,
  CheckCircle,
  Clock,
  Loader2,
  MapPin,
  Navigation,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useBookRide,
  useEstimateFare,
  useMyProfile,
  useMyRides,
  useRegisterUser,
} from "../hooks/useQueries";
import { RideStatusBadge } from "./StatusBadge";

type Page = "home" | "booking" | "admin";

interface BookingPageProps {
  onNavigate: (page: Page) => void;
}

function formatDate(time: bigint) {
  const ms = Number(time / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatFare(fare: bigint) {
  return `₹${Number(fare).toLocaleString()}`;
}

export default function BookingPage({ onNavigate: _ }: BookingPageProps) {
  const { data: profile, isLoading: profileLoading } = useMyProfile();

  if (profileLoading) {
    return (
      <div
        data-ocid="loading.loading_state"
        className="max-w-4xl mx-auto px-4 py-12 space-y-4"
      >
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!profile) {
    return <RegisterForm />;
  }

  return <BookingForm profile={profile} />;
}

// ─── Registration Form ────────────────────────────────────────────────────────

function RegisterForm() {
  const [name, setName] = useState("");
  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      await registerMutation.mutateAsync(name.trim());
      toast.success("Welcome to FastGo! You're all set.");
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="glass-card border-border/50">
          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto mb-4 taxi-glow-sm">
              <Car className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="font-display text-2xl">
              Welcome Aboard!
            </CardTitle>
            <p className="text-muted-foreground text-sm mt-1">
              Tell us your name to get started
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label htmlFor="reg-name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="reg-name"
                  data-ocid="register.name_input"
                  placeholder="e.g. Rahul Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-secondary/50 border-border/70 focus:border-primary/50"
                  disabled={registerMutation.isPending}
                />
              </div>
              <Button
                data-ocid="register.submit_button"
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold taxi-glow-sm"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Let's Go!
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Booking Form ─────────────────────────────────────────────────────────────

interface BookingFormProps {
  profile: { id: bigint; name: string; principal: unknown; createdAt: bigint };
}

function BookingForm({ profile }: BookingFormProps) {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [fareEstimate, setFareEstimate] = useState<bigint | null>(null);

  const estimateMutation = useEstimateFare();
  const bookMutation = useBookRide();
  const { data: rides, isLoading: ridesLoading } = useMyRides();

  // Reset fare estimate when inputs change
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on input change
  useEffect(() => {
    setFareEstimate(null);
  }, [pickup, dropoff]);

  const handleEstimate = async () => {
    if (!pickup.trim() || !dropoff.trim()) {
      toast.error("Please fill in both pickup and dropoff locations");
      return;
    }
    try {
      const fare = await estimateMutation.mutateAsync({
        pickup: pickup.trim(),
        dropoff: dropoff.trim(),
      });
      setFareEstimate(fare);
      toast.success(`Fare estimated: ${formatFare(fare)}`);
    } catch {
      toast.error("Could not estimate fare. Please try again.");
    }
  };

  const handleBook = async () => {
    if (!pickup.trim() || !dropoff.trim()) {
      toast.error("Please fill in both locations");
      return;
    }
    try {
      await bookMutation.mutateAsync({
        pickup: pickup.trim(),
        dropoff: dropoff.trim(),
      });
      toast.success(
        "Ride booked successfully! A driver will be assigned shortly.",
      );
      setPickup("");
      setDropoff("");
      setFareEstimate(null);
    } catch {
      toast.error("Booking failed. Please try again.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold mb-1">Book a Ride</h1>
        <p className="text-muted-foreground">
          Welcome back,{" "}
          <span className="text-foreground font-medium">{profile.name}</span>!
          Where are you headed?
        </p>
      </motion.div>

      {/* Booking Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Navigation className="w-5 h-5 text-primary" />
              Plan Your Journey
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="pickup"
                  className="flex items-center gap-1.5 text-sm"
                >
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  Pickup Location
                </Label>
                <Input
                  id="pickup"
                  data-ocid="booking.pickup_input"
                  placeholder="e.g. Connaught Place, Delhi"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  className="bg-secondary/50 border-border/70 focus:border-primary/50"
                  disabled={bookMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="dropoff"
                  className="flex items-center gap-1.5 text-sm"
                >
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  Dropoff Location
                </Label>
                <Input
                  id="dropoff"
                  data-ocid="booking.dropoff_input"
                  placeholder="e.g. Bandra, Mumbai"
                  value={dropoff}
                  onChange={(e) => setDropoff(e.target.value)}
                  className="bg-secondary/50 border-border/70 focus:border-primary/50"
                  disabled={bookMutation.isPending}
                />
              </div>
            </div>

            {/* Fare estimate display */}
            {fareEstimate !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/25"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Car className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Estimated Fare
                  </p>
                  <p className="font-display text-xl font-bold text-primary">
                    {formatFare(fareEstimate)}
                  </p>
                </div>
              </motion.div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                data-ocid="booking.estimate_button"
                variant="outline"
                onClick={handleEstimate}
                disabled={estimateMutation.isPending || bookMutation.isPending}
                className="flex-1 border-border/70 hover:border-primary/50 hover:text-primary gap-1.5"
              >
                {estimateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Calculator className="w-4 h-4" />
                )}
                {estimateMutation.isPending ? "Estimating..." : "Estimate Fare"}
              </Button>
              <Button
                data-ocid="booking.submit_button"
                onClick={handleBook}
                disabled={bookMutation.isPending || estimateMutation.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-1.5 taxi-glow-sm"
              >
                {bookMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
                {bookMutation.isPending ? "Booking..." : "Book Ride"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* My Rides */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          My Rides
        </h2>

        {ridesLoading ? (
          <div data-ocid="loading.loading_state" className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : !rides || rides.length === 0 ? (
          <Card
            data-ocid="booking.rides_list"
            className="glass-card border-border/50"
          >
            <CardContent className="py-12 text-center">
              <Car className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">
                No rides yet. Book your first ride above!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div data-ocid="booking.rides_list" className="space-y-3">
            {rides.map((ride, index) => (
              <motion.div
                key={String(ride.id)}
                data-ocid={`booking.ride_item.${index + 1}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    <p className="text-sm font-medium truncate">
                      {ride.pickupLocation}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                    <p className="text-sm text-muted-foreground truncate">
                      {ride.dropoffLocation}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-primary">
                      {formatFare(ride.fareEstimate)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(ride.createdAt)}
                    </p>
                  </div>
                  <RideStatusBadge status={ride.status} />
                </div>
                <div className="flex items-center gap-3 sm:hidden">
                  <p className="text-sm font-semibold text-primary">
                    {formatFare(ride.fareEstimate)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(ride.createdAt)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
