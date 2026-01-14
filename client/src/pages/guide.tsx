import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Compass, 
  Map, 
  Users, 
  Download, 
  Plus, 
  Sun, 
  Moon,
  Camera,
  CheckCircle2,
  Search,
  Filter,
  MapPin,
  MessageCircle,
  Wifi,
  WifiOff,
  Phone,
  DollarSign
} from "lucide-react";

export default function Guide() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 md:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">User Guide</h1>
          <p className="text-muted-foreground text-lg">
            Everything you need to know about using Trekko to discover hidden travel gems.
          </p>
        </div>

        <div className="space-y-8">
          <Section 
            icon={Compass} 
            title="Getting Started"
            id="getting-started"
          >
            <p className="mb-4">
              Trekko is a travel discovery platform designed to help you find extraordinary hidden destinations 
              that most tourists never see. The app features:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>42 curated hidden gems</strong> across Europe, Asia, and Africa</li>
              <li><strong>Interactive maps</strong> with clustering for easy exploration</li>
              <li><strong>Quest Board</strong> to connect with fellow travelers</li>
              <li><strong>Offline Kit</strong> to download travel packs for use without internet</li>
              <li><strong>Photo verification</strong> using GPS and timestamp data</li>
            </ul>
          </Section>

          <Section 
            icon={Search} 
            title="Discover Page"
            id="discover"
          >
            <p className="mb-4">
              The Discover page is your main hub for exploring hidden gems.
            </p>
            
            <h4 className="font-semibold mb-2">Search and Filters</h4>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground mb-4">
              <li><strong>Search bar:</strong> Type a destination name, country, or keyword</li>
              <li><strong>Region filter:</strong> Select a specific region</li>
              <li><strong>Type filter:</strong> Filter by category (Beach, Nature, Cultural, Adventure, Urban)</li>
              <li><strong>Hidden Score:</strong> Filter by how "hidden" a place is (1-5 scale)</li>
              <li><strong>Near Me:</strong> Enable location access to find gems within a specified distance</li>
            </ul>

            <h4 className="font-semibold mb-2">View Modes</h4>
            <div className="flex gap-2 mb-4">
              <Badge variant="secondary">List View</Badge>
              <Badge variant="secondary">Map View</Badge>
            </div>
            <p className="text-muted-foreground">
              Switch between a traditional card grid and an interactive map with clustered markers.
            </p>
          </Section>

          <Section 
            icon={MapPin} 
            title="Gem Details"
            id="gem-details"
          >
            <p className="mb-4">
              Click on any gem card to view its full details including:
            </p>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground mb-4">
              <li>Full-width location photo with verification badge</li>
              <li>Detailed description of the destination</li>
              <li>Hidden Score, Best Season, Difficulty, and Budget</li>
              <li>Transport information (from, cost, departures, notes)</li>
              <li>Community photos uploaded by other travelers</li>
            </ul>
          </Section>

          <Section 
            icon={Users} 
            title="Quest Board"
            id="quest-board"
          >
            <p className="mb-4">
              The Quest Board helps you connect with other travelers who share your interests.
            </p>
            
            <h4 className="font-semibold mb-2">Creating a Quest</h4>
            <p className="text-muted-foreground mb-4">
              Click "Post a Quest" to create your own travel request with:
            </p>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground mb-4">
              <li>Title and destination (country/region)</li>
              <li>Travel date and budget per person</li>
              <li>Your interests and languages you speak</li>
            </ul>

            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Messaging
            </h4>
            <p className="text-muted-foreground">
              Click on any quest to view details and send messages to connect with the quest creator.
            </p>
          </Section>

          <Section 
            icon={Download} 
            title="Offline Kit"
            id="offline-kit"
          >
            <p className="mb-4">
              Download travel packs to access essential information without internet connection.
            </p>
            
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <WifiOff className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Region Packs</p>
                    <p className="text-sm text-muted-foreground">Gems & photos</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Currency Rates</p>
                    <p className="text-sm text-muted-foreground">Exchange info</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Emergency</p>
                    <p className="text-sm text-muted-foreground">Local contacts</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <p className="text-muted-foreground">
              Go to the Offline Kit page, browse available regions, and click Download. 
              Access content anytime, even without internet.
            </p>
          </Section>

          <Section 
            icon={Plus} 
            title="Adding a New Gem"
            id="add-gem"
          >
            <p className="mb-4">
              Contribute to the community by adding your own hidden gem discoveries.
            </p>
            
            <h4 className="font-semibold mb-2">Required Information</h4>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground mb-4">
              <li>Name, Country, and Region</li>
              <li>Coordinates (latitude/longitude)</li>
              <li>Type, Hidden Score, Best Season</li>
              <li>Difficulty, Budget, Accessibility</li>
              <li>Description and your name</li>
            </ul>

            <h4 className="font-semibold mb-2">Tips for Great Submissions</h4>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
              <li>Be specific about transport options</li>
              <li>Include local costs in local currency</li>
              <li>Mention any permits or restrictions</li>
              <li>Share insider tips only locals would know</li>
            </ul>
          </Section>

          <Section 
            icon={Sun} 
            title="Theme Toggle"
            id="theme"
          >
            <p className="mb-4">
              Trekko supports both light and dark modes for comfortable viewing.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 p-3 rounded-md bg-card border">
                <Sun className="h-5 w-5" />
                <span>Light Mode</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-md bg-card border">
                <Moon className="h-5 w-5" />
                <span>Dark Mode</span>
              </div>
            </div>
            <p className="text-muted-foreground mt-4">
              Click the sun/moon icon in the top navigation bar to toggle. Your preference is saved automatically.
            </p>
          </Section>

          <Section 
            icon={Camera} 
            title="Photo Verification"
            id="photo-verification"
          >
            <p className="mb-4">
              Trekko uses a verification system to ensure photos are authentic and taken at the actual location.
            </p>
            
            <div className="flex items-center gap-2 mb-4">
              <Badge className="bg-emerald-500/90 text-white flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Verificata
              </Badge>
              <span className="text-muted-foreground">= Verified authentic photo</span>
            </div>

            <h4 className="font-semibold mb-2">Verification Criteria</h4>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground mb-4">
              <li><strong>GPS verification:</strong> Photo was taken within 300 meters of the gem location</li>
              <li><strong>Timestamp verification:</strong> Photo was taken within a plausible timeframe (2015-present)</li>
            </ul>

            <p className="text-muted-foreground">
              This system ensures all photos are genuine, location-specific images that travelers can trust.
            </p>
          </Section>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4">Quick Tips</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Download className="h-5 w-5 mt-0.5 text-primary" />
                  <span>Download offline packs before your trip for areas with limited connectivity</span>
                </li>
                <li className="flex items-start gap-2">
                  <Filter className="h-5 w-5 mt-0.5 text-primary" />
                  <span>Check the Hidden Score — higher scores mean fewer tourists but possibly harder access</span>
                </li>
                <li className="flex items-start gap-2">
                  <Map className="h-5 w-5 mt-0.5 text-primary" />
                  <span>Read transport notes carefully — local transport can be irregular</span>
                </li>
                <li className="flex items-start gap-2">
                  <Users className="h-5 w-5 mt-0.5 text-primary" />
                  <span>Connect via Quest Board — companions can enhance the experience</span>
                </li>
                <li className="flex items-start gap-2">
                  <Plus className="h-5 w-5 mt-0.5 text-primary" />
                  <span>Contribute your discoveries — help grow the community by adding new gems</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <div className="text-center py-8 text-muted-foreground">
            <p className="text-lg font-medium">Happy exploring!</p>
            <p className="italic mt-2">Trekko — Discover the Unexplored</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SectionProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  id: string;
  children: React.ReactNode;
}

function Section({ icon: Icon, title, id, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-20">
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            {title}
          </h3>
          {children}
        </CardContent>
      </Card>
    </section>
  );
}
