import { Link } from "wouter";
import { MapPin, Calendar, Users, MessageSquare, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Quest } from "@shared/schema";

interface QuestCardProps {
  quest: Quest;
  messageCount?: number;
}

export function QuestCard({ quest, messageCount = 0 }: QuestCardProps) {
  const initials = quest.createdBy
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Link href={`/quest/${quest.id}`}>
      <Card 
        className="group cursor-pointer hover-elevate active-elevate-2 transition-transform duration-200 h-full"
        data-testid={`card-quest-${quest.id}`}
      >
        <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-3">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold leading-tight group-hover:text-primary transition-colors line-clamp-2">
              {quest.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              by {quest.createdBy}
            </p>
          </div>
        </CardHeader>

        <CardContent className="pt-0 space-y-3">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0 text-primary/70" />
            <span className="truncate">{quest.region}, {quest.country}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {quest.date && (
              <Badge variant="outline" className="gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(quest.date)}
              </Badge>
            )}
            {quest.budgetPerPerson > 0 && (
              <Badge variant="outline" className="gap-1">
                <Wallet className="h-3 w-3" />
                {quest.budgetPerPerson}/person
              </Badge>
            )}
            {messageCount > 0 && (
              <Badge variant="secondary" className="gap-1">
                <MessageSquare className="h-3 w-3" />
                {messageCount}
              </Badge>
            )}
          </div>

          {quest.interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {quest.interests.slice(0, 3).map((interest) => (
                <Badge key={interest} variant="secondary" className="text-xs">
                  {interest}
                </Badge>
              ))}
              {quest.interests.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{quest.interests.length - 3}
                </Badge>
              )}
            </div>
          )}

          {quest.languages.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>{quest.languages.join(", ")}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
