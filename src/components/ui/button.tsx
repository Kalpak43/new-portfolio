import { cn } from "@/lib/utils";
import { Button as UIButton } from "@ui-sdk/react/button";
import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  size?: "icon" | "md";
  className?: string;
  variant?: "primary" | "secondary" | "tertiary";
  asChild?: boolean;
}

type UIButtonProps = React.ComponentProps<typeof UIButton>;

// Neutralises the default look @ui-sdk/core/web.css gives [data-slot="button"]
// (fixed height, centered content, 1px border, nowrap, font-weight 500,
// user-select: none, 1rem icons, icon-button square sizing) so the design
// below renders exactly as it did on a plain <button>/<a>. Utilities live in a
// later cascade layer than web.css, so these win without !important.
const reset =
  "h-auto w-auto justify-start border-0 whitespace-normal [font-weight:inherit] select-auto cursor-auto [&>svg]:size-[1em]";

function Button({
  children,
  size = "md",
  variant = "primary",
  asChild = false,
  className,
  onClick,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center gap-2 rounded-full text-center relative overflow-hidden transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-background";

  const sizes = {
    icon: "p-2 text-base",
    md: "py-2 px-6 text-base",
  };

  const variants = {
    primary:
      "text-white bg-transparent shadow-[0px_0px_2px_rgba(0,0,0,0.56),0px_0px_6px_rgba(44,44,44,0.61)] bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] hover:bg-[position:100%_center] active:bg-[position:100%_center]",
    secondary:
      "text-secondary border-2 border-secondary bg-transparent hover:bg-secondary active:bg-secondary hover:text-white active:text-white shadow-[0px_0px_2px_rgba(0,78,146,0.3),0px_0px_6px_rgba(0,78,146,0.2)] hover:shadow-[0px_0px_2px_rgba(0,0,0,0.56),0px_0px_6px_rgba(44,44,44,0.61)] active:shadow-[0px_0px_2px_rgba(0,0,0,0.56),0px_0px_6px_rgba(44,44,44,0.61)]",
    tertiary:
      "text-secondary bg-transparent hover:bg-secondary/10 active:bg-secondary/10 transition-colors duration-200 hover:shadow-none",
  };

  const buttonClasses = cn(reset, base, sizes[size], variants[variant]);

  const uiOnClick = onClick as UIButtonProps["onClick"];

  if (asChild) {
    // Render the child element itself (a real <a> / next/link <Link>) through
    // UI SDK's `render` prop. Its own children become the button content; its
    // className is merged with tailwind-merge so it overrides like before.
    const child = React.Children.only(children) as React.ReactElement<
      Record<string, unknown> & { className?: string; children?: React.ReactNode }
    >;
    const {
      children: childChildren,
      className: childClassName,
      ...childProps
    } = child.props;

    return (
      <UIButton
        {...rest}
        onClick={uiOnClick}
        className={cn(buttonClasses, className, childClassName)}
        render={React.createElement(child.type, childProps)}
      >
        {childChildren}
      </UIButton>
    );
  }

  return (
    <UIButton
      {...rest}
      onClick={uiOnClick}
      className={cn(buttonClasses, className)}
    >
      {children}
    </UIButton>
  );
}

export default Button;
