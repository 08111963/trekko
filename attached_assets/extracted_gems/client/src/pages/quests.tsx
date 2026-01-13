import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Users, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { QuestCard } from "@/components/quest-card";
import type { Quest, Region } from "@shared/schema";

const INTERESTS = ["Hiking", "Photography", "Beach", "Culture", "Food", "Adventure", "Relaxation", "Wildlife"];
const LANGUAGES = ["English", "Spanish", "Italian", "French", "German", "Portuguese", "Norwegian", "Greek"];

const createQuestSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  country: z.string().min(2, "Country is required"),
  region: z.string().min(2, "Region is required"),
  date: z.string().optional(),
  budgetPerPerson: z.coerce.number().min(0).optional(),
  interests: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  createdBy: z.string().min(2, "Name is required"),
});

type CreateQuestForm = z.infer<typeof createQuestSchema>;

export default function Quests() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: quests, isLoading } = useQuery<Quest[]>({
    queryKey: ["/api/quests"],
  });

  const { data: regions } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  const form = useForm<CreateQuestForm>({
    resolver: zodResolver(createQuestSchema),
    defaultValues: {
      title: "",
      country: "",
      region: "",
      date: "",
      budgetPerPerson: 0,
      interests: [],
      languages: [],
      createdBy: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateQuestForm) => {
      return apiRequest("POST", "/api/quests", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quests"] });
      setDialogOpen(false);
      form.reset();
      toast({
        title: "Quest created!",
        description: "Your travel quest has been posted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create quest. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredQuests = quests?.filter((quest) =>
    quest.title.toLowerCase().includes(search.toLowerCase()) ||
    quest.country.toLowerCase().includes(search.toLowerCase()) ||
    quest.region.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const onSubmit = (data: CreateQuestForm) => {
    createMutation.mutate(data);
  };

  const toggleInterest = (interest: string) => {
    const current = form.getValues("interests");
    if (current.includes(interest)) {
      form.setValue("interests", current.filter((i) => i !== interest));
    } else {
      form.setValue("interests", [...current, interest]);
    }
  };

  const toggleLanguage = (language: string) => {
    const current = form.getValues("languages");
    if (current.includes(language)) {
      form.setValue("languages", current.filter((l) => l !== language));
    } else {
      form.setValue("languages", [...current, language]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Quest Board</h1>
              <p className="text-muted-foreground">
                Find travel companions for your next adventure
              </p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" data-testid="button-create-quest">
                  <Plus className="h-4 w-4" />
                  Create Quest
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create a Travel Quest</DialogTitle>
                  <DialogDescription>
                    Post a quest to find travel companions for your next adventure
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quest Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Seeking hiking partners for Trolltunga"
                              {...field}
                              data-testid="input-quest-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Norway" {...field} data-testid="input-quest-country" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="region"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Region</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-quest-region">
                                  <SelectValue placeholder="Select region" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {regions?.map((region) => (
                                  <SelectItem key={region.name} value={region.name}>
                                    {region.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Travel Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} data-testid="input-quest-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="budgetPerPerson"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Budget/Person</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="e.g., 150"
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                                data-testid="input-quest-budget"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="interests"
                      render={() => (
                        <FormItem>
                          <FormLabel>Interests</FormLabel>
                          <div className="flex flex-wrap gap-2">
                            {INTERESTS.map((interest) => (
                              <Button
                                key={interest}
                                type="button"
                                variant={form.watch("interests").includes(interest) ? "default" : "outline"}
                                size="sm"
                                onClick={() => toggleInterest(interest)}
                                data-testid={`button-interest-${interest.toLowerCase()}`}
                              >
                                {interest}
                              </Button>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="languages"
                      render={() => (
                        <FormItem>
                          <FormLabel>Languages</FormLabel>
                          <div className="flex flex-wrap gap-2">
                            {LANGUAGES.map((language) => (
                              <Button
                                key={language}
                                type="button"
                                variant={form.watch("languages").includes(language) ? "default" : "outline"}
                                size="sm"
                                onClick={() => toggleLanguage(language)}
                                data-testid={`button-language-${language.toLowerCase()}`}
                              >
                                {language}
                              </Button>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="createdBy"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., AdventureSeeker" {...field} data-testid="input-quest-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createMutation.isPending}
                      data-testid="button-submit-quest"
                    >
                      {createMutation.isPending ? "Creating..." : "Create Quest"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search quests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-quests"
          />
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredQuests.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No quests found</h3>
            <p className="text-muted-foreground mb-4">
              Be the first to create a travel quest!
            </p>
            <Button onClick={() => setDialogOpen(true)}>Create Quest</Button>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
