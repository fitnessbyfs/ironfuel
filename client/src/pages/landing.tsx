import { Link } from "wouter";
import { Dumbbell, ArrowRight, Zap, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (  
    <div className="min-h-screen bg-background flex flex-col font-sans selection:bg-primary/30">
      {/* Navigation */}
      <nav className="border-b border-white/5 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center transform -rotate-12 shadow-lg shadow-primary/20">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold font-display tracking-tight text-white">
              IRON<span className="text-primary">FUEL</span>
            </span>
          </div>
          <Button
            className="bg-white/10 hover:bg-white/20 text-white border-0 backdrop-blur-md rounded-full px-6 font-semibold"
            onClick={() => (window.location.href = "/api/login")}
          >
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="relative pt-20 pb-32 overflow-hidden">
          {/* Background Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black font-display tracking-tighter text-white mb-6 leading-[1.1]">
              FORGE YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400 text-glow">
                ULTIMATE FORM
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
              AI-powered nutrition and strength training plans tailored
              specifically to your biology and goals. Stop guessing, start
              transforming.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 text-white font-bold shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/40 transition-all duration-300 hover:-translate-y-1 w-full sm:w-auto"
                onClick={() => (window.location.href = "/api/login")}
              >
                Start Your Journey
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-14 px-8 text-lg rounded-full border-white/10 bg-white/5 hover:bg-white/10 text-white backdrop-blur-sm font-semibold w-full sm:w-auto"
              >
                View Demo
              </Button>
            </div>

            {/* Feature Grid */}
            <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              {[
                {
                  icon: Zap,
                  title: "Smart Nutrition",
                  desc: "Weekly meal plans generated based on your caloric needs and dietary preferences.",
                },
                {
                  icon: Activity,
                  title: "Adaptive Training",
                  desc: "Strength programs that evolve as you get stronger and progress towards your goals.",
                },
                {
                  icon: Dumbbell,
                  title: "Progress Tracking",
                  desc: "Visual analytics to track your weight, body composition, and strength gains over time.",
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="bg-card/50 border border-white/5 p-8 rounded-3xl hover:bg-card/80 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 font-display">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 text-center text-muted-foreground">
          <p>© {new Date().getFullYear()} IronFuel. Built for strength.</p>
        </div>
      </footer>
    </div>
  );
}
