"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { FirebaseError } from "firebase/app";

const formSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

const signUpSchema = formSchema.extend({
    confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});


type Action = "login" | "signup";

type AuthDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onLoginSuccess: () => void;
}

export default function AuthDialog({ open, onOpenChange, onLoginSuccess }: AuthDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [action, setAction] = useState<Action>("login");
  const auth = useAuth();
  const { toast } = useToast();

  const currentSchema = action === 'login' ? formSchema : signUpSchema;

  const form = useForm<z.infer<typeof currentSchema>>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      email: "",
      password: "",
      ...(action === 'signup' && { confirmPassword: "" }),
    },
  });

  async function onSubmit(values: z.infer<typeof currentSchema>) {
    setIsLoading(true);
    try {
      if (action === "login") {
        await signInWithEmailAndPassword(auth, values.email, values.password);
      } else {
        await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
      }
      onLoginSuccess();
    } catch (error) {
      console.error(error);
      let description = "An unexpected error occurred. Please try again.";
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/user-not-found":
            description = "No account found with this email. Please sign up.";
            break;
          case "auth/wrong-password":
            description = "Incorrect password. Please try again.";
            break;
          case "auth/email-already-in-use":
            description = "This email is already in use. Please log in.";
            break;
          case "auth/weak-password":
            description = "The password is too weak. Please use at least 6 characters.";
            break;
          case "auth/invalid-email":
            description = "Please enter a valid email address.";
            break;
          default:
            description = error.message;
        }
      }
      toast({
        variant: "destructive",
        title: action === "login" ? "Login Failed" : "Sign Up Failed",
        description,
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handlePasswordReset = async () => {
    const email = form.getValues("email");
    if (!email) {
        form.setError("email", { type: "manual", message: "Please enter your email to reset the password." });
        return;
    }
    setIsLoading(true);
    try {
        await sendPasswordResetEmail(auth, email);
        toast({
            title: "Password Reset Email Sent",
            description: "Check your inbox for instructions to reset your password.",
        });
    } catch (error) {
        console.error(error);
         toast({
            variant: "destructive",
            title: "Password Reset Failed",
            description: "Could not send reset email. Please check the address and try again.",
        });
    } finally {
        setIsLoading(false);
    }
  }

  const toggleAction = (newAction: Action) => {
    setAction(newAction);
    form.reset();
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>{action === 'login' ? 'Login' : 'Create an Account'}</DialogTitle>
                <DialogDescription>
                    {action === 'login' ? 'Sign in to your account to start scraping.' : 'You need an account to scrape websites.'}
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
                <div className="flex border-b">
                    <button
                        onClick={() => toggleAction("login")}
                        disabled={isLoading}
                        className={`flex-1 py-3 text-sm font-medium transition-colors ${action === 'login' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Login
                    </button>
                    <button
                        onClick={() => toggleAction("signup")}
                        disabled={isLoading}
                        className={`flex-1 py-3 text-sm font-medium transition-colors ${action === 'signup' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Sign Up
                    </button>
                </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                        <Input
                            placeholder="you@example.com"
                            {...field}
                            disabled={isLoading}
                            autoComplete="email"
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                        <Input
                            type="password"
                            placeholder="••••••••"
                            {...field}
                            disabled={isLoading}
                            autoComplete={action === 'login' ? "current-password" : "new-password"}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                {action === 'signup' && (
                     <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                {...field}
                                disabled={isLoading}
                                autoComplete="new-password"
                            />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                )}
                {action === 'login' && (
                    <div className="text-right">
                        <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={handlePasswordReset} disabled={isLoading}>
                            Forgot password?
                        </Button>
                    </div>
                )}
                <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                    {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : action === "login" ? (
                    <LogIn className="mr-2 h-4 w-4" />
                    ) : (
                    <UserPlus className="mr-2 h-4 w-4" />
                    )}
                    {isLoading ? "Processing..." : action === "login" ? "Login" : "Sign Up"}
                </Button>
                </form>
            </Form>
            </div>
        </DialogContent>
    </Dialog>
  );
}
