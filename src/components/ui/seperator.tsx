import { cn } from "@/lib/utils";
import { Separator as UISeparator } from "@ui-sdk/react/separator";

function Separator({ className }: { className?: string }) {
  return (
    <UISeparator
      decorative
      className={cn(
        // self-auto undoes web.css's `align-self: center` on [data-slot="separator"].
        "self-auto mb-4 w-full h-px bg-transparent bg-gradient-to-r from-primary to-secondary rounded-full",
        className
      )}
    />
  );
}

export default Separator;
