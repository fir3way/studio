import { ScanLine, LogOut, LogIn } from "lucide-react";
import { useAuth, useUser } from "@/firebase";
import { Button } from "@/components/ui/button";

export default function AppHeader() {
  const auth = useAuth();
  const { user } = useUser();

  const handleSignOut = () => {
    auth.signOut();
  };

  const handleSignIn = () => {
    // This function will be handled by a dialog in the parent component
    // For now, we can leave it empty or log a message.
    console.log("Sign in clicked, parent should open a dialog.");
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <ScanLine className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-headline">
            Web Scraper 4.0
          </h1>
        </div>
        <div className="flex items-center gap-4">
            {user ? (
            <>
                <span className="text-sm text-muted-foreground hidden sm:block">{user.email}</span>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
                </Button>
            </>
            ) : (
                <span className="text-sm text-muted-foreground">Please sign in to scrape.</span>
            )}
        </div>
      </div>
    </header>
  );
}
