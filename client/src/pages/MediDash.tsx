import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useAddXp } from "@/hooks/use-gamification";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Trophy, Zap, ArrowLeft, Info } from "lucide-react";
import { Link } from "wouter";
import { SdgIcon } from "@/components/SdgIcon";

export default function MediDash() {
  const { user } = useAuth();
  const { mutateAsync: addXp } = useAddXp();
  const { toast } = useToast();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [gameResult, setGameResult] = useState<{
    won: boolean; score: number; treated: number; total: number; xpGained: number;
  } | null>(null);
  const [xpAwarded, setXpAwarded] = useState(false);

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.data?.type !== 'MEDI_DASH_GAME_OVER') return;
      const { won, score, treated, total } = event.data;
      const xpGained = won ? 75 : 15;

      if (!xpAwarded) {
        setXpAwarded(true);
        setGameResult({ won, score, treated, total, xpGained });
        try {
          await addXp(xpGained);
          toast({
            title: won ? "🏥 All Patients Treated!" : "⏱️ Time's Up!",
            description: `Score: ${score} · +${xpGained} XP added to your profile!`,
          });
        } catch {
          toast({
            title: won ? "Mission Complete!" : "Game Over",
            description: `Score: ${score} · ${xpGained} XP earned.`,
          });
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [xpAwarded]);

  // Reset xpAwarded when iframe sends a new game start (play again)
  useEffect(() => {
    const handleReset = (event: MessageEvent) => {
      if (event.data?.type === 'MEDI_DASH_GAME_OVER') {
        // After a new game starts inside the iframe, re-enable xp awarding
        setTimeout(() => setXpAwarded(false), 2000);
      }
    };
    window.addEventListener('message', handleReset);
    return () => window.removeEventListener('message', handleReset);
  }, []);

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
            <Link href="/gamification"><ArrowLeft className="w-4 h-4 mr-1" />Back to Impact Zone</Link>
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <SdgIcon id={3} size="sm" />
          <Badge className="bg-green-100 text-green-700 border-green-200 font-semibold">SDG 3 — Good Health</Badge>
        </div>
      </div>

      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-500" />
          MediDash
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Drive the ambulance, deliver medicine, and save the community — earn XP for SDG 3!
        </p>
      </div>

      {/* XP Info */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 text-sm bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg px-3 py-1.5">
          <Zap className="w-4 h-4" />
          <span><strong>+75 XP</strong> for treating all patients</span>
        </div>
        <div className="flex items-center gap-2 text-sm bg-muted border border-border text-muted-foreground rounded-lg px-3 py-1.5">
          <Trophy className="w-4 h-4" />
          <span><strong>+15 XP</strong> for participating</span>
        </div>
        <div className="flex items-center gap-2 text-sm bg-blue-50 border border-blue-200 text-blue-700 rounded-lg px-3 py-1.5">
          <Info className="w-4 h-4" />
          <span>Click on the game first to enable keyboard controls</span>
        </div>
      </div>

      {/* Game Result Banner */}
      {gameResult && (
        <div className={`flex items-center justify-between p-4 rounded-xl border ${
          gameResult.won
            ? 'bg-green-50 border-green-200'
            : 'bg-orange-50 border-orange-200'
        }`} data-testid="card-game-result">
          <div>
            <div className={`font-bold text-lg ${gameResult.won ? 'text-green-700' : 'text-orange-700'}`}>
              {gameResult.won ? '🏥 All Patients Treated!' : '⏱️ Time\'s Up!'}
            </div>
            <div className="text-sm text-muted-foreground">
              {gameResult.treated}/{gameResult.total} patients · Score: {gameResult.score}
            </div>
          </div>
          <Badge className={`text-base px-3 py-1 ${gameResult.won ? 'bg-green-500' : 'bg-orange-400'} text-white border-0`}>
            +{gameResult.xpGained} XP
          </Badge>
        </div>
      )}

      {/* Game Canvas */}
      <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
        <CardContent className="p-0">
          <div className="bg-[#050f1a] w-full flex justify-center" style={{ minHeight: '520px' }}>
            <iframe
              ref={iframeRef}
              src="/games/medi-dash.html"
              className="w-full border-0"
              style={{ minHeight: '520px', maxWidth: '740px' }}
              title="MediDash - SDG 3 Game"
              allow="autoplay"
              data-testid="iframe-medi-dash"
            />
          </div>
        </CardContent>
      </Card>

      {/* SDG Info */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <SdgIcon id={3} size="md" />
            <div>
              <h3 className="font-bold text-green-800 mb-1">About SDG 3: Good Health & Well-Being</h3>
              <p className="text-sm text-green-700 leading-relaxed">
                SDG 3 aims to ensure healthy lives and promote well-being for all at all ages. Key targets include ending
                preventable deaths of newborns and children, combating communicable diseases, achieving universal health
                coverage, and supporting research for vaccines and medicines for all.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {['Universal Healthcare', 'Vaccination Programs', 'Mental Health', 'Disease Prevention', 'Medical Research'].map(tag => (
                  <Badge key={tag} variant="outline" className="text-green-700 border-green-300 text-xs">{tag}</Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
