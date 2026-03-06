import { Button } from "@/components/ui/button";
import { Car, Clock, LogIn, MapPin, Shield, Star, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const features = [
  {
    icon: MapPin,
    title: "Real-Time Tracking",
    description:
      "Track your ride live with precision GPS — know exactly where your driver is.",
  },
  {
    icon: Clock,
    title: "Always On Time",
    description:
      "Book instantly or schedule ahead. Our drivers are ready 24/7 for you.",
  },
  {
    icon: Shield,
    title: "Safe & Secure",
    description:
      "Every ride is protected. Verified drivers, insured journeys, total peace of mind.",
  },
  {
    icon: Zap,
    title: "Instant Booking",
    description:
      "A few taps and your ride is confirmed. No waiting, no hassle.",
  },
  {
    icon: Star,
    title: "Top-Rated Drivers",
    description:
      "Our drivers are handpicked and highly rated for exceptional service.",
  },
  {
    icon: Car,
    title: "Premium Fleet",
    description: "Clean, comfortable vehicles ranging from economy to luxury.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

interface LandingPageProps {
  onLogin: () => void;
}

export default function LandingPage({ onLogin: _ }: LandingPageProps) {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center">
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/generated/taxi-hero.dim_1200x600.jpg"
            alt="City night taxi"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        {/* Decorative glow */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-primary/8 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-6"
            >
              <Zap className="w-3.5 h-3.5" />
              India's Premier Taxi Service
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-6"
            >
              Your Ride, <br />
              <span className="gradient-text">Your Way.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-muted-foreground text-lg sm:text-xl leading-relaxed mb-10 max-w-xl"
            >
              Book reliable, affordable rides across India in seconds.
              Professional drivers, transparent fares, and seamless journeys —
              every time.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                onClick={login}
                disabled={isLoggingIn}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base px-8 h-12 taxi-glow gap-2 transition-all"
                data-ocid="nav.login_button"
              >
                <Car className="w-5 h-5" />
                {isLoggingIn ? "Connecting..." : "Login to Book a Ride"}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-border/70 text-muted-foreground hover:text-foreground h-12 px-8"
              >
                Learn More
              </Button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex gap-8 mt-12 pt-8 border-t border-border/50"
            >
              {[
                { value: "50K+", label: "Rides Completed" },
                { value: "500+", label: "Verified Drivers" },
                { value: "4.9★", label: "Average Rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-display font-bold gradient-text">
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Why Choose <span className="gradient-text">FastGo</span>?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We've built the most reliable, safe, and convenient taxi platform
              for India.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="glass-card rounded-xl p-6 hover:border-primary/25 transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center mb-4 group-hover:bg-primary/25 transition-colors">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-bold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-12"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto mb-6 taxi-glow-sm">
              <Car className="w-8 h-8 text-primary" />
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Ready to Ride?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Join thousands of satisfied passengers. Login now and book your
              first ride in under 30 seconds.
            </p>
            <Button
              onClick={login}
              disabled={isLoggingIn}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base px-10 h-12 taxi-glow gap-2"
            >
              <LogIn className="w-5 h-5" />
              {isLoggingIn ? "Connecting..." : "Get Started Now"}
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
