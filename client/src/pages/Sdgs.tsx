import { SdgIcon } from "@/components/SdgIcon";
import { Link } from "wouter";

const SDG_TITLES = {
  1: "No Poverty",
  2: "Zero Hunger",
  3: "Good Health and Well-being",
  4: "Quality Education",
  5: "Gender Equality",
  6: "Clean Water and Sanitation",
  7: "Affordable and Clean Energy",
  8: "Decent Work and Economic Growth",
  9: "Industry, Innovation and Infrastructure",
  10: "Reduced Inequalities",
  11: "Sustainable Cities and Communities",
  12: "Responsible Consumption and Production",
  13: "Climate Action",
  14: "Life Below Water",
  15: "Life on Land",
  16: "Peace, Justice and Strong Institutions",
  17: "Partnerships for the Goals",
};

export default function Sdgs() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl font-display font-bold mb-4">
          The 17 Goals
        </h1>
        <p className="text-lg text-muted-foreground">
          The Sustainable Development Goals are a call for action by all countries to promote prosperity while protecting the planet.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 17 }, (_, i) => i + 1).map((id) => (
          <Link key={id} href={`/projects?sdg=${id}`}>
            <div className="group cursor-pointer flex flex-col items-center p-4 rounded-xl hover:bg-muted/50 transition-colors text-center h-full">
              <div className="relative mb-3 transition-transform duration-300 group-hover:scale-110">
                <SdgIcon id={id} size="xl" />
              </div>
              <h3 className="font-bold text-sm leading-tight text-foreground/80 group-hover:text-primary transition-colors">
                {SDG_TITLES[id as keyof typeof SDG_TITLES]}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
