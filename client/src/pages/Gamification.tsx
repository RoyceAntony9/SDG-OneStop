import { useLeaderboard, useProfile } from "@/hooks/use-profile";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Medal, Star, Award, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Mock quizzes
const QUIZZES = [
  { id: 1, title: "SDG Basics", points: 50, difficulty: "Easy" },
  { id: 2, title: "Climate Action Hero", points: 100, difficulty: "Medium" },
  { id: 3, title: "Sustainable Cities", points: 150, difficulty: "Hard" },
];

export default function Gamification() {
  const { data: leaderboard } = useLeaderboard();
  const { data: profile } = useProfile();
  const { toast } = useToast();
  const [completedQuizzes, setCompletedQuizzes] = useState<number[]>([]);

  const handleQuiz = (id: number) => {
    // Mock quiz completion
    toast({
      title: "Quiz Completed!",
      description: "You've earned 50 points and a new badge.",
    });
    setCompletedQuizzes([...completedQuizzes, id]);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Impact Zone</h1>
          <p className="text-muted-foreground mt-1">
            Learn, earn points, and climb the leaderboard.
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-yellow-50 p-4 rounded-2xl border border-yellow-200">
          <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-medium text-yellow-800">Your Rank</div>
            <div className="text-2xl font-bold text-yellow-900">Top 10%</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" /> 
                Leaderboard
              </CardTitle>
              <CardDescription>Top contributors this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaderboard?.map((user, index) => (
                  <div 
                    key={user.id} 
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm
                        ${index === 0 ? 'bg-yellow-400 text-white ring-2 ring-yellow-200' : 
                          index === 1 ? 'bg-slate-300 text-white ring-2 ring-slate-200' : 
                          index === 2 ? 'bg-orange-400 text-white ring-2 ring-orange-200' : 
                          'bg-muted text-muted-foreground'}
                      `}>
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">User {user.userId.slice(0, 8)}...</div>
                        <div className="text-xs text-muted-foreground">{user.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary">{user.points}</div>
                      <div className="text-xs text-muted-foreground">points</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-semibold">Daily Challenges</h3>
          
          {QUIZZES.map((quiz) => (
            <Card key={quiz.id} className="overflow-hidden">
              <div className="flex items-center justify-between p-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{quiz.title}</h4>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                      {quiz.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">Test your knowledge and earn {quiz.points} pts</p>
                </div>
                <Button 
                  onClick={() => handleQuiz(quiz.id)}
                  disabled={completedQuizzes.includes(quiz.id)}
                  variant={completedQuizzes.includes(quiz.id) ? "outline" : "default"}
                >
                  {completedQuizzes.includes(quiz.id) ? "Completed" : "Start Quiz"}
                </Button>
              </div>
              <Progress value={completedQuizzes.includes(quiz.id) ? 100 : 0} className="h-1" />
            </Card>
          ))}

          <div className="pt-6">
            <h3 className="text-xl font-semibold mb-4">Your Badges</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col items-center p-4 bg-card border rounded-xl shadow-sm text-center opacity-100">
                <Medal className="w-8 h-8 text-yellow-500 mb-2" />
                <span className="text-xs font-medium">Early Adopter</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-card border rounded-xl shadow-sm text-center opacity-50">
                <Star className="w-8 h-8 text-blue-500 mb-2" />
                <span className="text-xs font-medium">1000 Points</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-card border rounded-xl shadow-sm text-center opacity-50">
                <Award className="w-8 h-8 text-green-500 mb-2" />
                <span className="text-xs font-medium">Project Master</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
