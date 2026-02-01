import { useState } from "react";
import Layout from "@/components/layout";
import { useLatestMealPlan, useGenerateMealPlan } from "@/hooks/use-meal-plans";
import { useProfile } from "@/hooks/use-profile";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Utensils, RefreshCw, ChefHat, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MealPlanPage() {
  const { data: mealPlan, isLoading } = useLatestMealPlan();
  const { data: profile } = useProfile();
  const { mutate: generate, isPending: isGenerating } = useGenerateMealPlan();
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
        toast({ title: "Success", description: "New meal plan generated!" });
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
          <h1 className="text-3xl font-display font-bold mb-2">Nutrition Plan</h1>
          <p className="text-muted-foreground">Fuel your body for {profile?.goal.replace("_", " ")}.</p>
        </div>
        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating}
          className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          Generate New Plan
        </Button>
      </div>

      {!mealPlan ? (
        <Card className="glass-card border-dashed border-white/20">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ChefHat className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Meal Plan Found</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              Generate your first AI-powered meal plan based on your dietary preferences and caloric needs.
            </p>
            <Button onClick={handleGenerate} disabled={isGenerating} size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold">
              {isGenerating ? "Generating..." : "Generate Plan Now"}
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
            const dayPlan = (mealPlan.plan as any)[day];
            
            if (!dayPlan) return null;

            return (
              <TabsContent key={day} value={day} className="space-y-6 mt-4 animate-in">
                {/* Breakfast */}
                <MealCard title="Breakfast" icon={Utensils} data={dayPlan.breakfast} />
                
                {/* Lunch */}
                <MealCard title="Lunch" icon={Utensils} data={dayPlan.lunch} />
                
                {/* Dinner */}
                <MealCard title="Dinner" icon={Utensils} data={dayPlan.dinner} />
                
                {/* Snacks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Array.isArray(dayPlan.snacks) ? dayPlan.snacks.map((snack: any, i: number) => (
                     <MealCard 
                       key={i}   
                       title={`Snack ${i+1}`} 
                       icon={Utensils} 
                       data={snack} 
                       small 
                      />
                  )) : null}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </Layout>
  );
}

function MealCard({ title, icon: Icon, data, small }: { title: string, icon: any, data: any, small?: boolean }) {
  if (!data) return null;
  
  return (
    <Card className={`glass-card border-white/5 hover:border-primary/30 transition-colors ${small ? 'bg-card/30' : ''}`}>
      <CardHeader className="pb-3 flex flex-row items-center gap-4 space-y-0">
        <div className={`rounded-lg bg-primary/10 flex items-center justify-center ${small ? 'w-8 h-8' : 'w-10 h-10'}`}>
          <Icon className={`${small ? 'w-4 h-4' : 'w-5 h-5'} text-primary`} />
        </div>
        <div>
          <CardTitle className="text-lg font-bold text-white">{title}</CardTitle>
          <CardDescription className="text-xs uppercase tracking-wider font-semibold text-primary/80">
            {data.calories} kcal • P: {data.protein}g • C: {data.carbs}g • F: {data.fats}g
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <h4 className="font-semibold text-white mb-2">{data.name}</h4>
        <ul className="space-y-1">
           {data.ingredients?.map((ing: string, i: number) => (
             <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
               <span className="w-1 h-1 rounded-full bg-white/20" />
               {ing}
             </li>
           ))}
        </ul>
        {data.instructions && (
           <p className="mt-4 text-sm text-muted-foreground border-t border-white/5 pt-3">
             <span className="text-white font-medium block mb-1">Instructions:</span>
             {data.instructions}
           </p>
        )}
      </CardContent>
    </Card>
  );
}
