import Container from "@/components/ui/container";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { FaRegCalendar } from "react-icons/fa6";
import Button from "@/components/ui/button";
import Link from "next/link";
import React from "react";
import { motion } from "motion/react";
import { blurFadeIn } from "@/lib/variants";

const volunteering = [
  {
    title: "Core Team Member",
    company: "Google Developer Student Clubs, GHRCE",
    duration: "Aug, 2023 - Aug, 2024",
    contribution:
      "Here, I lead the web development team and developed different types of event websites.",
  },
  {
    title: "Web Developer",
    company: "IEEE CS GHRCE",
    duration: "June, 2023 - Aug, 2023",
    contribution: "Developed the home page and event page during the tenure.",
  },
];

type Entry = { title: string; company: string; duration: string };

/** Same quiet hover as the Blogs and Projects rows: frosted highlight + gradient title. */
function TimelineEntry({ title, company, duration }: Entry) {
  return (
    <div className="group w-full rounded-2xl px-3 py-4 transition-all duration-300 hover:bg-white/40 hover:shadow-[0px_0px_1px_rgba(0,0,0,0.2),0px_4px_20px_rgba(0,78,146,0.08)]">
      <div className="space-y-1">
        <div className="flex max-md:flex-col md:items-center justify-between gap-1">
          <h4 className="font-[500] text-primary-font bg-gradient-to-r from-primary to-secondary bg-clip-text transition-colors duration-300 group-hover:text-transparent">
            {title}
          </h4>
          <p className="text-xs flex items-center text-gray-600">
            <FaRegCalendar className="inline mr-2" />
            {duration}
          </p>
        </div>
        <p className="text-sm text-gray-600">{company}</p>
      </div>
    </div>
  );
}

function About() {
  return (
    <section id="about" className="grid grid-cols-1 xl:grid-cols-12 gap-x-8 gap-y-8">
      <Container className="xl:col-span-6 flex flex-col justify-between gap-6">
        <div className="space-y-2">
          <motion.h2
            variants={blurFadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="text-4xl font-[500] text-primary-font"
          >
            Contact me
          </motion.h2>
          <motion.p
            variants={blurFadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
          >
            Get in touch with me for collaborations, opportunities, or just to say hello!
          </motion.p>
        </div>
        <motion.div
          className="md:text-right"
          variants={blurFadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
        >
          <Button variant="primary" className="text-sm" asChild>
            <Link href="mailto:kalpakgoshikwar123@gmail.com">kalpakgoshikwar123@gmail.com</Link>
          </Button>
        </motion.div>
      </Container>
      <Container className="xl:col-span-6">
        <div className="space-y-8">
          <div className="space-y-2">
            <motion.h2
              variants={blurFadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="text-4xl font-[500] text-primary-font"
            >
              Volunteering
            </motion.h2>
          </div>
          <div className="px-2">
            <Timeline>
              {volunteering.map((vol) => (
                <TimelineItem key={vol.duration}>
                  <TimelineEntry {...vol} />
                </TimelineItem>
              ))}
            </Timeline>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default About;
