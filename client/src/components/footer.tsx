import { Link } from "wouter";
import { Map, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50 mt-auto">
      <div className="mx-auto max-w-7xl px-4 md:px-6 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                  <Map className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold tracking-tight">Trekko</span>
              </div>
            </Link>
            <p className="text-muted-foreground max-w-sm">
              Discover extraordinary hidden travel destinations around the world. 
              Connect with fellow travelers. Explore the unexplored.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Explore</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="/discover" className="hover:text-foreground transition-colors">
                  Discover Gems
                </Link>
              </li>
              <li>
                <Link href="/quests" className="hover:text-foreground transition-colors">
                  Quest Board
                </Link>
              </li>
              <li>
                <Link href="/offline" className="hover:text-foreground transition-colors">
                  Offline Kit
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Community</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="/add-gem" className="hover:text-foreground transition-colors">
                  Add a Gem
                </Link>
              </li>
              <li>
                <Link href="/quests" className="hover:text-foreground transition-colors">
                  Find Travel Buddies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border/50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            2026 Trekko. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 text-destructive fill-destructive" /> for travelers
          </p>
        </div>
      </div>
    </footer>
  );
}
