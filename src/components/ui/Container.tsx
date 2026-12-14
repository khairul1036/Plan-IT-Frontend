import { cn } from "@/lib/cn";

export default function Container({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-5 sm:px-6", className)} {...rest} />;
}
