import { useProfile } from "@/hooks/use-profile";
import { useWeightLogs, useCreateWeightLog } from "@/hooks/use-weight-logs";
import { useLatestWorkoutPlan } from "@/hooks/use-workout-plans";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, TrendingUp, TrendingDown, Minus, Plus } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function DashboardPage() {
  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const { data: weightLogs, isLoading: isLogsLoading } = useWeightLogs();
  const { data: workoutPlan } = useLatestWorkoutPlan();
  const { mutate: logWeight, isPending: isLogging } = useCreateWeightLog();
  const { toast } = useToast();
  const [newWeight, setNewWeight] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Loading state
  if (isProfileLoading || isLogsLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </Layout>
    );
  }

  // If no profile, redirect prompt handled by App routing logic or manual check
  if (!profile) {
    window.location.href = "/profile";
    return null;
  }

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = parseFloat(newWeight);
    if (isNaN(weight)) return;

    logWeight(
      { weight, date: new Date().toISOString() },
      {
        onSuccess: () => {
          toast({ title: "Logged!", description: "Weight entry added." });
          setIsOpen(false);
          setNewWeight("");
        },
      }
    );
  };

  // Prepare chart data
  const chartData = weightLogs 
    ? [...weightLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map(log => ({
          date: format(new Date(log.date), "MMM d"),
          weight: log.weight
        }))
    : [];

  const currentWeight = weightLogs?.[0]?.weight ?? profile.weight;
  const startWeight = weightLogs?.[weightLogs.length - 1]?.weight ?? profile.weight;
  const weightDiff = currentWeight - startWeight;

  return (
    <Layout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-black text-white mb-2">
            Welcome back, <span className="text-primary">Athlete</span>
          </h1>
          <p className="text-muted-foreground">Here's your progress overview for this week.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/25 rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Log Weight
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Log Body Weight</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleLogWeight} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Current Weight (kg)</Label>
                <Input 
                  type="number" 
                  step="0.1"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="bg-background/50 border-white/10"
                  placeholder="e.g. 75.5"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isLogging}>
                {isLogging ? "Saving..." : "Save Entry"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Metric Cards */}
        <Card className="glass-card bg-gradient-to-br from-card to-card/50">
          <CardHeader className="pb-2">
            <CardDescription>Current Goal</CardDescription>
            <CardTitle className="text-2xl font-bold capitalize text-white flex items-center gap-2">
              {profile.goal.replace("_", " ")}
              {profile.goal === 'muscle_gain' ? <TrendingUp className="text-green-500 w-5 h-5" /> : 
               profile.goal === 'fat_loss' ? <TrendingDown className="text-primary w-5 h-5" /> : 
               <Minus className="text-blue-500 w-5 h-5" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Target: {profile.goal === 'muscle_gain' ? 'Hypertrophy & Strength' : 'Caloric Deficit'}</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-card to-card/50">
          <CardHeader className="pb-2">
            <CardDescription>Current Weight</CardDescription>
            <CardTitle className="text-3xl font-bold text-white">
              {currentWeight} <span className="text-lg text-muted-foreground font-normal">kg</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm">
              <span className={weightDiff > 0 ? "text-green-500" : "text-primary"}>
                {weightDiff > 0 ? "+" : ""}{weightDiff.toFixed(1)} kg
              </span>
              <span className="text-muted-foreground">since start</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-card to-card/50">
          <CardHeader className="pb-2">
            <CardDescription>Active Plan</CardDescription>
            <CardTitle className="text-2xl font-bold text-white">
              {workoutPlan ? "Week 1" : "No Active Plan"}
            </CardTitle>
          </CardHeader>
          <CardContent>
             <Button variant="link" className="px-0 text-primary h-auto p-0" onClick={() => window.location.href = "/workout-plan"}>
               View Details &rarr;
             </Button>
          </CardContent>
        </Card>
      </div>

      {/* Chart Section */}
      <Card className="glass-card border-white/5 mb-8">
        <CardHeader>
          <CardTitle>Weight Progress</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  domain={['dataMin - 1', 'dataMax + 1']}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#fff" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Not enough data to display chart
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
