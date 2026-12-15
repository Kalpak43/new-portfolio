"use client";

import React, { useEffect, useState } from "react";
import Container from "./ui/container";
import Button from "./ui/button";
import { FaCode, FaHouse, FaList } from "react-icons/fa6";
import { IoDocumentTextOutline } from "react-icons/io5";
import { TbUserSquare } from "react-icons/tb";
import { motion, type Variants } from "motion/react";
import { blurFadeIn } from "@/lib/variants";
import useMediaQuery from "@/hooks/use-media-query";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@ui-sdk/react/navigation-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";

// Same order as the sections on the page.
const links = [
  {
    name: "About",
    icon: <FaHouse aria-hidden="true" />,
    link: "",
  },
  {
    name: "Experience",
    icon: <TbUserSquare aria-hidden="true" />,
    link: "#experience",
  },
  {
    name: "Projects",
    icon: <FaCode aria-hidden="true" />,
    link: "#projects",
  },
  {
    name: "Skills",
    icon: <FaList aria-hidden="true" />,
    link: "#skills",
  },
  {
    name: "Blogs",
    icon: <IoDocumentTextOutline aria-hidden="true" />,
    link: "#blogs",
  },
];

type NavLinkData = (typeof links)[number];

const staggerList: Variants = {
  visible: {
    transition: {
      staggerChildren: 0.1, // adjust for faster/slower stagger
    },
  },
};

// web.css gives navigation-menu-link a fixed 2rem height and weight 500; reset them so Button's sizing wins.
const linkReset = "h-auto font-normal text-sm text-gray-600";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      setIsScrolled(scrollTop > 200); // Adjust threshold as needed
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {isScrolled ? <CompactNavbar /> : <MainNavbar />}
      {/* <MainNavbar /> */}
    </>
  );
}

function NavLinks({
  size,
  showLabel,
  tooltipDisabled,
}: {
  size: "icon" | "md";
  showLabel: boolean;
  tooltipDisabled: boolean;
}) {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList
        className="flex flex-nowrap items-center justify-between gap-0"
        render={
          <motion.ul initial="hidden" animate="visible" variants={staggerList} />
        }
      >
        {links.map((link) => (
          <NavigationMenuItem
            key={link.name}
            render={<motion.li variants={blurFadeIn} />}
          >
            <NavLink
              link={link}
              size={size}
              showLabel={showLabel}
              tooltipDisabled={tooltipDisabled}
            />
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function NavLink({
  link,
  size,
  showLabel,
  tooltipDisabled,
}: {
  link: NavLinkData;
  size: "icon" | "md";
  showLabel: boolean;
  tooltipDisabled: boolean;
}) {
  return (
    <Tooltip type="label" disabled={tooltipDisabled}>
      <Button size={size} variant="tertiary" className={linkReset} asChild>
        <TooltipTrigger
          render={
            <NavigationMenuLink href={link.link} aria-label={link.name} />
          }
        >
          {link.icon}
          {showLabel && <span className="max-xl:hidden">{link.name}</span>}
        </TooltipTrigger>
      </Button>
      <TooltipContent
        side="bottom"
        sideOffset={8}
        className="rounded-md bg-primary px-2 py-1 text-xs text-white"
      >
        {link.name}
      </TooltipContent>
    </Tooltip>
  );
}

export function MainNavbar() {
  const isNotXl = useMediaQuery("(max-width: 1024px)");
  const labelsHidden = useMediaQuery("(max-width: 1279.98px)");

  return (
    <motion.header layoutId="navbar" className="max-md:hidden">
      <Container className="xl:px-2">
        <NavLinks
          size={isNotXl ? "icon" : "md"}
          showLabel
          tooltipDisabled={!labelsHidden}
        />
      </Container>
    </motion.header>
  );
}

export function CompactNavbar() {
  return (
    <motion.header
      layoutId="navbar"
      className="fixed top-0 right-0 w-fit z-50 m-4 backdrop-blur-2xl rounded-xl  max-md:hidden"
    >
      <Container className="xl:px-2">
        <NavLinks size="md" showLabel={false} tooltipDisabled={false} />
      </Container>
    </motion.header>
  );
}
