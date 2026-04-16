/**
 * Static SDG definitions and seed project data.
 * This file is the single source of truth for all 17 SDGs and their predefined projects.
 */

export interface SdgDefinition {
  id: number;
  title: string;
  description: string;
}

export interface SeedProject {
  sdgId: number;
  title: string;
  description: string;
  location: string;
}

export const SDG_LIST: SdgDefinition[] = [
  { id: 1, title: "No Poverty", description: "End poverty in all its forms everywhere." },
  { id: 2, title: "Zero Hunger", description: "End hunger, achieve food security and improved nutrition and promote sustainable agriculture." },
  { id: 3, title: "Good Health and Well-being", description: "Ensure healthy lives and promote well-being for all at all ages." },
  { id: 4, title: "Quality Education", description: "Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all." },
  { id: 5, title: "Gender Equality", description: "Achieve gender equality and empower all women and girls." },
  { id: 6, title: "Clean Water and Sanitation", description: "Ensure availability and sustainable management of water and sanitation for all." },
  { id: 7, title: "Affordable and Clean Energy", description: "Ensure access to affordable, reliable, sustainable and modern energy for all." },
  { id: 8, title: "Decent Work and Economic Growth", description: "Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all." },
  { id: 9, title: "Industry, Innovation and Infrastructure", description: "Build resilient infrastructure, promote inclusive and sustainable industrialization and foster innovation." },
  { id: 10, title: "Reduced Inequalities", description: "Reduce inequality within and among countries." },
  { id: 11, title: "Sustainable Cities and Communities", description: "Make cities and human settlements inclusive, safe, resilient and sustainable." },
  { id: 12, title: "Responsible Consumption and Production", description: "Ensure sustainable consumption and production patterns." },
  { id: 13, title: "Climate Action", description: "Take urgent action to combat climate change and its impacts." },
  { id: 14, title: "Life Below Water", description: "Conserve and sustainably use the oceans, seas and marine resources for sustainable development." },
  { id: 15, title: "Life on Land", description: "Protect, restore and promote sustainable use of terrestrial ecosystems, sustainably manage forests, combat desertification, and halt and reverse land degradation and halt biodiversity loss." },
  { id: 16, title: "Peace, Justice and Strong Institutions", description: "Promote peaceful and inclusive societies for sustainable development, provide access to justice for all and build effective, accountable and inclusive institutions at all levels." },
  { id: 17, title: "Partnerships for the Goals", description: "Strengthen the means of implementation and revitalize the Global Partnership for Sustainable Development." },
];

export const SEED_PROJECTS: SeedProject[] = [
  {
    sdgId: 1,
    title: "Community Food Distribution Drive",
    description: "Distribute essential food supplies to low-income families.",
    location: "Mumbai, Maharashtra",
  },
  {
    sdgId: 2,
    title: "Midday Meal Volunteering",
    description: "Assist in preparing and serving meals in government schools.",
    location: "Delhi",
  },
  {
    sdgId: 3,
    title: "Free Health Checkup Camp",
    description: "Organize basic health screenings for underserved communities.",
    location: "Pune, Maharashtra",
  },
  {
    sdgId: 4,
    title: "Slum Teaching Initiative",
    description: "Teach basic literacy and numeracy to children in slum areas.",
    location: "Dharavi, Mumbai",
  },
  {
    sdgId: 5,
    title: "Women Skill Development Workshop",
    description: "Train women in employable skills and financial literacy.",
    location: "Jaipur, Rajasthan",
  },
  {
    sdgId: 6,
    title: "Water Conservation Awareness Campaign",
    description: "Educate communities about water-saving practices.",
    location: "Chennai, Tamil Nadu",
  },
  {
    sdgId: 7,
    title: "Solar Lamp Distribution",
    description: "Provide solar-powered lamps to rural households.",
    location: "Rural Maharashtra",
  },
  {
    sdgId: 8,
    title: "Local Artisan Support Program",
    description: "Promote and assist local artisans in selling their products.",
    location: "Kutch, Gujarat",
  },
  {
    sdgId: 9,
    title: "Rural Technology Awareness Camp",
    description: "Introduce basic digital tools and internet usage in villages.",
    location: "Karnataka",
  },
  {
    sdgId: 10,
    title: "NGO Inclusion Drive",
    description: "Support marginalized groups through outreach programs.",
    location: "Hyderabad, Telangana",
  },
  {
    sdgId: 11,
    title: "Beach Cleanup Drive",
    description: "Organize coastal cleanups to reduce pollution.",
    location: "Mumbai, Maharashtra",
  },
  {
    sdgId: 12,
    title: "Plastic-Free Campaign",
    description: "Promote sustainable alternatives to single-use plastics.",
    location: "Bangalore, Karnataka",
  },
  {
    sdgId: 13,
    title: "Tree Plantation Drive",
    description: "Plant and maintain trees in urban and semi-urban areas.",
    location: "Delhi NCR",
  },
  {
    sdgId: 14,
    title: "Coastal Cleanup Initiative",
    description: "Remove waste from beaches and marine ecosystems.",
    location: "Goa",
  },
  {
    sdgId: 15,
    title: "Forest Awareness Program",
    description: "Educate communities on biodiversity conservation.",
    location: "Madhya Pradesh",
  },
  {
    sdgId: 16,
    title: "Legal Awareness Camp",
    description: "Educate citizens about basic legal rights.",
    location: "Lucknow, Uttar Pradesh",
  },
  {
    sdgId: 17,
    title: "Inter-College SDG Collaboration Event",
    description: "Bring institutions together to collaborate on SDG initiatives.",
    location: "Mumbai, Maharashtra",
  },
];
