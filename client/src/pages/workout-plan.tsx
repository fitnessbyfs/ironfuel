import { useState } from "react";
import Layout from "@/components/layout";
import { useLatestWorkoutPlan, useGenerateWorkoutPlan } from "@/hooks/use-workout-plans";
import { useProfile } from "@/hooks/use-profile";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, RefreshCw, Dumbbell, Timer, Flame, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function WorkoutPlanPage() {
  const { data: workoutPlan, isLoading } = useLatestWorkoutPlan();
  const { data: profile } = useProfile();
  const { mutate: generate, isPending: isGenerating } = useGenerateWorkoutPlan();
  const { toast } = useToast();
  const [activeDay, setActiveDay] = useState("Monday");

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </Layout>
    );
  }

  const handleGenerate = () => {
    generate(undefined, {
      onSuccess: () => {
        toast({ title: "Success", description: "New workout plan generated!" });
      },
      onError: (error) => {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    });
  };

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Training Schedule</h1>
          <p className="text-muted-foreground">Focus: {profile?.goal === 'muscle_gain' ? 'Hypertrophy' : 'Strength & Conditioning'}</p>
        </div>
        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating}
          className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          Generate New Routine
        </Button>
      </div>

      {!workoutPlan ? (
        <Card className="glass-card border-dashed border-white/20">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Dumbbell className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Workout Plan Found</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              Generate a custom strength training program tailored to your fitness level and available equipment.
            </p>
            <Button onClick={handleGenerate} disabled={isGenerating} size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold">
              {isGenerating ? "Generating..." : "Generate Routine Now"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs value={activeDay} onValueChange={setActiveDay} className="w-full">
          <div className="overflow-x-auto pb-4 scrollbar-hide">
            <TabsList className="bg-card/50 border border-white/5 p-1 inline-flex w-auto min-w-full md:min-w-0">
              {days.map(day => (
                <TabsTrigger 
                  key={day} 
                  value={day}
                  className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-lg"
                >
                  {day.slice(0, 3)}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {days.map(day => {
            const dayRoutine = (workoutPlan.plan as any)[day];
            const isRestDay = !dayRoutine || dayRoutine.exercises?.length === 0 || dayRoutine.isRestDay;

            return (
              <TabsContent key={day} value={day} className="mt-4 animate-in">
                {isRestDay ? (
                  <Card className="glass-card border-white/5 bg-card/30">
                    <CardContent className="py-12 flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">Active Recovery</h3>
                      <p className="text-muted-foreground max-w-sm">
                        Rest is when muscles grow. Take a walk, do some light stretching, or just relax today.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 mb-6">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 px-3 py-1">
                         {dayRoutine.focus || "Full Body"}
                       </Badge>
                       <span className="text-sm text-muted-foreground flex items-center gap-1">
                         <Timer className="w-4 h-4" /> {dayRoutine.duration || "45"} min
                       </span>
                    </div>

                    {dayRoutine.exercises?.map((exercise: any, i: number) => (
                      <Card key={i} className="glass-card border-white/5 hover:bg-card/60 transition-colors">
                        <CardContent className="p-6 flex flex-col md:flex-row gap-6 md:items-center">
                           <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                             <span className="text-lg font-bold text-white/50">{i + 1}</span>
                           </div>
                           
                           <div className="flex-1">
                             <h4 className="text-lg font-bold text-white mb-1">{exercise.name}</h4>
                             <p className="text-sm text-muted-foreground">{exercise.notes || "Focus on form and controlled movement."}</p>
                           </div>

                           <div className="flex items-center gap-6 shrink-0">
                             <div className="text-center">
                               <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Sets</p>
                               <p className="text-xl font-bold text-primary">{exercise.sets}</p>
                             </div>
                             <div className="text-center">
                               <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Reps</p>
                               <p className="text-xl font-bold text-white">{exercise.reps}</p>
                             </div>
                           </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </Layout>
  );
}
