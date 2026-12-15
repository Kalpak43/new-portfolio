import { Variants } from "motion/react";

export const blurFadeIn: Variants = {
  hidden: { opacity: 0, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    // Drop the filter when done: any filter (even blur(0)) blocks backdrop-blur inside.
    transitionEnd: { filter: "none" },
    transition: {
      type: "ease-in",
    },
  },
};
