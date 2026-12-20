import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-5 py-8 text-foreground sm:px-8">
      <p className="text-sm font-bold tracking-tight">SkillSwap</p>

      <main className="mx-auto w-full max-w-6xl py-16 lg:py-24">
        <p className="text-[7rem] font-extrabold leading-none text-primary motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 duration-700 sm:text-[10rem] lg:text-[13rem]">
          404
        </p>
        <div className="mt-2 h-3 w-24 bg-accent sm:w-40" aria-hidden="true" />
        <h1 className="mt-8 max-w-xl text-3xl font-bold leading-tight sm:text-5xl">
          Oops! This page isn’t here.
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">
          The link may be broken, or the page may have moved.
        </p>
        <Button asChild size="lg" className="mt-10 h-12 px-7 text-base">
          <a href="/">Return to home</a>
        </Button>
      </main>
    </div>
  );
};

export default NotFound;
