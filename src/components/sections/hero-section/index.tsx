import React from "react";
import Container from "../../ui/container";
import IntroCard from "./intro-card";
import Navbar from "@/components/Navbar";
import Typewriter from "@/components/ui/typewriter";
import { motion } from "motion/react";
import { blurFadeIn } from "@/lib/variants";

function Hero() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-8">
      <IntroCard />
      <div className="md:col-span-5 xl:col-span-6 flex flex-col gap-8">
        <Navbar />
        <Container className="flex-1 flex items-center justify-center min-h-[140px]">
          <motion.h4
            variants={blurFadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            transition={{ delay: 1.5, staggerChildren: 0.5 }}
            className="text-4xl sm:text-5xl md:text-5xl xl:text-6xl text-center font-[500] font-ibm-mono text-secondary"
          >
            <Typewriter texts={["FRONTEND", "BACKEND", "DEVOPS", "CLOUD", "DATABASE"]} />
          </motion.h4>
        </Container>
      </div>
    </section>
  );
}

export default Hero;
