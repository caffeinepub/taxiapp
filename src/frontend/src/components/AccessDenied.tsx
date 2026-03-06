import { Button } from "@/components/ui/button";
import { ShieldX } from "lucide-react";
import { motion } from "motion/react";

interface AccessDeniedProps {
  onBack: () => void;
}

export default function AccessDenied({ onBack }: AccessDeniedProps) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="text-center max-w-md"
        data-ocid="error.error_state"
      >
        <div className="w-20 h-20 rounded-2xl bg-destructive/15 border border-destructive/30 flex items-center justify-center mx-auto mb-6">
          <ShieldX className="w-10 h-10 text-destructive" />
        </div>
        <h1 className="font-display text-3xl font-bold mb-3">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          You don't have permission to access the Admin Panel. Please contact an
          administrator if you believe this is an error.
        </p>
        <Button
          onClick={onBack}
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
        >
          Go Back Home
        </Button>
      </motion.div>
    </div>
  );
}
