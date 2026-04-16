import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { SDG_LIST } from "@shared/sdgData";

const SDG_COLORS: Record<number, string> = {
  1: "#E5243B", 2: "#DDA63A", 3: "#4C9F38", 4: "#C5192D",
  5: "#FF3A21", 6: "#26BDE2", 7: "#FCC30B", 8: "#A21942",
  9: "#FD6925", 10: "#DD1367", 11: "#FD9D24", 12: "#BF8B2E",
  13: "#3F7E44", 14: "#0A97D9", 15: "#56C02B", 16: "#00689D",
  17: "#19486A",
};

const SDG_ICONS: Record<number, string> = {
  1: "🏠", 2: "🍽️", 3: "❤️", 4: "📚", 5: "⚖️", 6: "💧", 7: "⚡",
  8: "💼", 9: "🏗️", 10: "🤝", 11: "🏙️", 12: "♻️", 13: "🌍",
  14: "🐟", 15: "🌳", 16: "☮️", 17: "🤲",
};

export default function Sdgs() {
  const { data: projectCounts } = useQuery({
    queryKey: ["/api/sdg-projects"],
    queryFn: async () => {
      const res = await fetch("/api/sdg-projects", { credentials: "include" });
      if (!res.ok) return [];
      const projects = await res.json();
      const counts: Record<number, number> = {};
      projects.forEach((p: any) => {
        counts[p.sdgId] = (counts[p.sdgId] || 0) + 1;
      });
      return counts;
    },
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          🌍 United Nations
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4"
          style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
          The 17 Sustainable Development Goals
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          The Sustainable Development Goals are a universal call to action to end poverty,
          protect the planet, and ensure that all people enjoy peace and prosperity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {SDG_LIST.map((sdg) => {
          const color = SDG_COLORS[sdg.id] || "#333";
          const icon = SDG_ICONS[sdg.id] || "🌱";
          const count = (projectCounts as Record<number, number>)?.[sdg.id] || 0;

          return (
            <Link key={sdg.id} href={`/sdgs/${sdg.id}`}>
              <div
                className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-5 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col"
              >
                {/* Color accent bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 transition-all duration-300 group-hover:h-1.5"
                  style={{ backgroundColor: color }}
                />

                {/* SDG number badge + icon */}
                <div className="flex items-start justify-between mb-3 mt-1">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-xl text-white font-bold text-sm shadow-md transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: color }}
                  >
                    {sdg.id}
                  </div>
                  <span className="text-2xl opacity-80 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110">
                    {icon}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-base leading-tight text-foreground mb-2 group-hover:text-primary transition-colors">
                  {sdg.title}
                </h3>

                {/* Description */}
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1 mb-3">
                  {sdg.description}
                </p>

                {/* Project count */}
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className="text-xs text-muted-foreground">
                    {count} {count === 1 ? "project" : "projects"}
                  </span>
                  <span className="text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    View Details →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
