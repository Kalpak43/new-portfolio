"use client";

import { cn } from "@/lib/utils";
import React from "react";
import { motion, Variants } from "motion/react";
import {
  Timeline as TimelineRoot,
  TimelineItem as TimelineItemRoot,
  TimelineMarker,
  TimelineConnector,
  TimelineTitle,
  TimelineTime,
  TimelineDescription,
  type TimelineStatus,
} from "@ui-sdk/react/timeline";

const timelineContainerVariants: Variants = {
  hidden: { opacity: 0, filter: "blur(100px)" },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    // Drop the filter when done: any filter (even blur(0)) blocks backdrop-blur inside.
    transitionEnd: { filter: "none" },
    transition: {
      duration: 0.5,
      delayChildren: 0.1,
      staggerChildren: 0.2,
    },
  },
};

const timelineItemRowVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
};

const lineSegmentVariants: Variants = {
  hidden: { scaleY: 0 }, // Start with no height
  visible: {
    scaleY: 1, // Animate to full height
    transition: { duration: 0.4, ease: "easeOut", delay: 0.5 }, // Line draws after the item row starts appearing
  },
};

const dotVariants: Variants = {
  hidden: { scale: 0, opacity: 0 }, // Start scaled down and faded out
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 250,
      damping: 10,
      delay: 0.35, // Dot pops in after the line starts drawing or item row appears
    },
  },
};

const timelineItemContentVariants: Variants = {
  hidden: { opacity: 0, x: -30, filter: "blur(20px)" }, // Start to the left and faded out
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    // Drop the filter when done: any filter (even blur(0)) blocks backdrop-blur inside.
    transitionEnd: { filter: "none" },
    x: 0,
    transition: {
      type: "spring",
      stiffness: 90,
      damping: 12,
      delay: 0.3, // Content animates slightly after its parent row and dot/line elements
    },
  },
};

interface TimelineProps {
  children: React.ReactNode;
  className?: string;
  /** Accessible name for the list of events, e.g. "Experience". */
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * Vertical timeline built on the UI SDK Timeline (role="list", roving focus,
 * arrow keys between events). The root is rendered as a motion element so the
 * whole list blurs/fades in when scrolled into view and staggers its items.
 */
function Timeline({ children, className, ...aria }: TimelineProps) {
  return (
    <TimelineRoot
      {...aria}
      className={cn("relative", className)}
      render={
        <motion.div
          variants={timelineContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
        />
      }
    >
      {children}
    </TimelineRoot>
  );
}

interface TimelineItemProps {
  children?: React.ReactNode;
  /** Applied to the content box (right of the marker), as before. */
  className?: string;
  /** Optional SDK item value, for a timeline controller's focus(). */
  value?: string;
  /** Optional SDK status; "current" sets aria-current="step". */
  status?: TimelineStatus;
}

/**
 * One event: the SDK item (role="listitem", focusable) rendered as the
 * animated row, with the SDK marker (dot) and connector (line) on the left and
 * the content on the right.
 */
function TimelineItem({ children, className, value, status }: TimelineItemProps) {
  return (
    <TimelineItemRoot
      value={value}
      status={status}
      className="group/item flex items-center relative pb-4 rounded-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      render={<motion.div variants={timelineItemRowVariants} />}
    >
      <div className="absolute top-1 left-0 h-full w-3 flex flex-col items-center">
        {/* Animated dot and line (both aria-hidden by the SDK) */}
        <TimelineMarker
          className="h-3 w-3 border-2 border-primary bg-secondary shadow-[0px_0px_2px_rgba(0,0,0,0.56),0px_0px_6px_rgba(44,44,44,0.61)] rounded-full z-10 transition-shadow duration-300 group-hover/item:ring-4 group-hover/item:ring-secondary/15"
          render={<motion.div variants={dotVariants} />}
        />
        <TimelineConnector
          className="w-1 bg-primary rounded-full shadow-[0px_0px_1px_rgba(0,0,0,0.56),0px_0px_3px_rgba(44,44,44,0.61)] my-1 flex-grow"
          render={
            <motion.div style={{ originY: 0 }} variants={lineSegmentVariants} />
          }
        />
      </div>
      <div className="ml-6 w-full">
        <motion.div
          className={cn("w-full", className)}
          data-timeline-content=""
          variants={timelineItemContentVariants}
        >
          {children}
        </motion.div>
      </div>
    </TimelineItemRoot>
  );
}

TimelineItem.displayName = "TimelineItem";

export {
  Timeline,
  TimelineItem,
  // Re-exported SDK parts so consumers can name/describe each event
  // (e.g. <TimelineTitle render={<h4 />}>), which feeds aria-labelledby /
  // aria-describedby on the focusable item.
  TimelineTitle,
  TimelineTime,
  TimelineDescription,
};
