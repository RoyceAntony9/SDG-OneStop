import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Globe, Users, TrendingUp } from "lucide-react";
import { SdgIcon } from "@/components/SdgIcon";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SdgIcon id={17} size="sm" />
            <span className="font-display font-bold text-xl tracking-tight">SDG One-Stop</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Log In</Link>
            </Button>
            <Button asChild className="shadow-lg shadow-primary/20">
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
          <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-t from-secondary/5 to-transparent rounded-tr-full" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl lg:text-7xl font-display font-bold leading-[1.1] text-foreground">
                Turn Global Goals into <span className="text-gradient">Local Action</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                Connect with changemakers, launch impactful projects, and track your contribution to the United Nations Sustainable Development Goals.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="text-lg h-14 px-8 shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-0.5" asChild>
                  <Link href="/login">
                    Start Your Journey <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="text-lg h-14 px-8 border-2 hover:bg-muted/50" asChild>
                  <a href="#features">Explore Features</a>
                </Button>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="grid grid-cols-4 gap-4 animate-in fade-in slide-in-from-right-12 duration-1000">
                {Array.from({ length: 16 }, (_, i) => i + 1).map((id) => (
                  <div key={id} className="transform transition-transform hover:scale-110 hover:z-10">
                    <SdgIcon id={id} size="lg" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div id="features" className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">Everything you need to make an impact</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform provides the tools to connect, collaborate, and measure your success.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">SDG Repository</h3>
              <p className="text-muted-foreground">
                Browse projects categorized by the 17 Sustainable Development Goals and find where you fit in.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Collaboration Hub</h3>
              <p className="text-muted-foreground">
                Find partners, form teams, and combine resources to amplify your project's reach.
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent mb-6">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Impact Tracking</h3>
              <p className="text-muted-foreground">
                Visualize your progress with data-driven dashboards and earn badges for your contributions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
