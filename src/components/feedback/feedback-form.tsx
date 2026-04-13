"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { Loader } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "../ui/skeleton";

const feedbackSchema = z.object({
  usability: z.string({ required_error: "Please rate the usability." }),
  effectiveness: z.string({
    required_error: "Please rate the effectiveness.",
  }),
  comments: z.string().optional(),
});

export default function FeedbackForm() {
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof feedbackSchema>>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      usability: "",
      effectiveness: "",
      comments: "",
    }
  });

  async function onSubmit(data: z.infer<typeof feedbackSchema>) {
    if (!user || !firestore) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be logged in to submit feedback.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const commonData = {
        userId: user.uid,
        comments: data.comments || "",
        submittedAt: serverTimestamp(),
        researchInstrument: "System Feedback Portal",
      };

      const feedbackItems = [
        {
          ...commonData,
          feedbackType: "usability",
          rating: parseInt(data.usability, 10),
        },
        {
          ...commonData,
          feedbackType: "effectiveness",
          rating: parseInt(data.effectiveness, 10),
        },
      ];
      
      const promises = feedbackItems.map((feedback) => {
        const docRef = doc(collection(firestore, "feedback"));
        const feedbackData = { ...feedback, id: docRef.id };
        return setDoc(docRef, feedbackData).catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'create',
                requestResourceData: feedbackData,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError; // Re-throw to be caught by Promise.all
        });
      });

      await Promise.all(promises);

      toast({
        title: "Feedback Submitted",
        description: "Thank you for your valuable input!",
      });
      form.reset({ usability: "", effectiveness: "", comments: "" });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "You may not have the required permissions.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const likertScale = [
    { value: "1", label: "Strongly Disagree" },
    { value: "2", label: "Disagree" },
    { value: "3", label: "Neutral" },
    { value: "4", label: "Agree" },
    { value: "5", label: "Strongly Agree" },
  ];

  if (isUserLoading) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-5 w-80" />
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-12">
            <Loader className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Please Log In</CardTitle>
          <CardDescription>
            You need to be logged in to provide feedback for our research.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login">Go to Login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>System Feedback Portal</CardTitle>
        <CardDescription>
          Help us improve VigiConnect by providing your feedback.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="usability"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>The system is easy to use.</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col md:flex-row md:justify-between space-y-2 md:space-y-0"
                      disabled={isSubmitting}
                    >
                      {likertScale.map((item) => (
                        <FormItem
                          key={item.value}
                          className="flex items-center space-x-3 space-y-0"
                        >
                          <FormControl>
                            <RadioGroupItem value={item.value} />
                          </FormControl>
                          <FormLabel className="font-normal">
                            {item.label}
                          </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="effectiveness"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>The color-coded system is effective in differentiating emergencies.</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col md:flex-row md:justify-between space-y-2 md:space-y-0"
                      disabled={isSubmitting}
                    >
                      {likertScale.map((item) => (
                        <FormItem
                          key={item.value}
                          className="flex items-center space-x-3 space-y-0"
                        >
                          <FormControl>
                            <RadioGroupItem value={item.value} />
                          </FormControl>
                          <FormLabel className="font-normal">
                            {item.label}
                          </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="comments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Comments</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us more about your experience..."
                      className="resize-none"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormDescription>
                    Your feedback on technical or operational challenges is highly valued.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full md:w-auto" disabled={isSubmitting}>
              {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
              Submit Feedback
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
