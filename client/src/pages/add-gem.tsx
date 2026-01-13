import { Link, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { HiddenScore } from "@/components/hidden-score";
import type { Region } from "@shared/schema";

const GEM_TYPES = ["Beach", "Nature", "Cultural", "Adventure", "Urban"];
const DIFFICULTIES = ["Easy", "Moderate", "Challenging", "Expert"];
const BUDGETS = ["Low", "Medium", "High", "Luxury"];
const SEASONS = ["Year-round", "Spring", "Summer", "Fall", "Winter", "March-May", "June-August", "September-November", "December-February", "May-September", "April-October"];

const addGemSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  country: z.string().min(2, "Country is required"),
  region: z.string().min(2, "Region is required"),
  type: z.string().min(1, "Type is required"),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  hiddenScore: z.coerce.number().min(1).max(5),
  bestSeason: z.string().optional(),
  difficulty: z.string().optional(),
  budget: z.string().optional(),
  accessibility: z.string().optional(),
  description: z.string().min(20, "Description must be at least 20 characters"),
  contributor: z.string().min(2, "Your name is required"),
});

type AddGemForm = z.infer<typeof addGemSchema>;

export default function AddGem() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: regions } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  const form = useForm<AddGemForm>({
    resolver: zodResolver(addGemSchema),
    defaultValues: {
      name: "",
      country: "",
      region: "",
      type: "",
      lat: 0,
      lng: 0,
      hiddenScore: 3,
      bestSeason: "",
      difficulty: "",
      budget: "",
      accessibility: "",
      description: "",
      contributor: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: AddGemForm) => {
      return apiRequest("POST", "/api/gems", data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/gems"] });
      queryClient.invalidateQueries({ queryKey: ["/api/regions"] });
      toast({
        title: "Gem added!",
        description: "Thank you for sharing this hidden gem.",
      });
      setLocation("/discover");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add gem. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AddGemForm) => {
    createMutation.mutate(data);
  };

  const hiddenScore = form.watch("hiddenScore");

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-3xl px-4 md:px-6 py-8">
          <Link href="/discover">
            <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Add a Hidden Gem</h1>
              <p className="text-muted-foreground">
                Share an extraordinary destination with the community
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 md:px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Gem Details</CardTitle>
            <CardDescription>
              Tell us about this hidden destination
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Cala Goloritzé"
                          {...field}
                          data-testid="input-gem-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Italy"
                            {...field}
                            data-testid="input-gem-country"
                          />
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
                        <FormControl>
                          <Input
                            placeholder="e.g., Sardinia"
                            {...field}
                            data-testid="input-gem-region"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-gem-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {GEM_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="lat"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Latitude</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="any"
                            placeholder="e.g., 40.1089"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-gem-lat"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="lng"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Longitude</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="any"
                            placeholder="e.g., 9.6661"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-gem-lng"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="hiddenScore"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between mb-2">
                        <FormLabel>Hidden Score</FormLabel>
                        <HiddenScore score={hiddenScore} size="md" showLabel />
                      </div>
                      <FormControl>
                        <Slider
                          value={[field.value]}
                          onValueChange={([value]) => field.onChange(value)}
                          min={1}
                          max={5}
                          step={1}
                          data-testid="slider-gem-hidden-score"
                        />
                      </FormControl>
                      <FormDescription>
                        1 = Very Popular, 5 = Secret/Undiscovered
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="bestSeason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Best Season</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gem-season">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {SEASONS.map((season) => (
                              <SelectItem key={season} value={season}>
                                {season}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="difficulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Difficulty</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gem-difficulty">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DIFFICULTIES.map((diff) => (
                              <SelectItem key={diff} value={diff}>
                                {diff}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gem-budget">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {BUDGETS.map((budget) => (
                              <SelectItem key={budget} value={budget}>
                                {budget}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="accessibility"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accessibility</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Wheelchair accessible, Hiking required"
                          {...field}
                          data-testid="input-gem-accessibility"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what makes this place special..."
                          className="min-h-32 resize-none"
                          {...field}
                          data-testid="input-gem-description"
                        />
                      </FormControl>
                      <FormDescription>
                        Share details about the location, what to expect, and tips for visitors.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contributor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Marco"
                          {...field}
                          data-testid="input-gem-contributor"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-gem"
                >
                  <MapPin className="h-5 w-5" />
                  {createMutation.isPending ? "Adding Gem..." : "Add Hidden Gem"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
