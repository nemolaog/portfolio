import { Button } from "./ui/button";
import { projects, profile } from "@/data/site";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ProjectCarousel } from "./ProjectCarousel";
export function Links() {
  return (
    <div className="flex gap-3 flex-wrap">
      {Object.entries({
        GitHub: profile.github,
        LinkedIn: profile.linkedin,
        Resume: profile.resume,
      }).map(
        ([name, url]) =>
          url && (
            <Button variant="outline" asChild key={name}>
              <a href={url}>
                {name}
                <ArrowUpRight size={17} />
              </a>
            </Button>
          ),
      )}
    </div>
  );
}
export function About({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="about">
      <Heading className="section-heading">About me</Heading>
      <p>
        My background in e-commerce and business shapes how I approach software.
        I start with a problem someone encounters, like understanding why a
        store recommends a particular product. Then I work through the
        interface, API and data model to find a solution. I keep learning by
        building and testing those pieces together.
      </p>
    </section>
  );
}
export function Contact({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="contact">
      <Heading className="section-heading">Get in touch</Heading>
      {profile.email && (
        <p>
          <a
            className="underline underline-offset-4"
            tabIndex={0}
            href={"mailto:" + profile.email}
          >
            {profile.email}
          </a>
        </p>
      )}
      <Links />
    </section>
  );
}
export function Projects({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  const Title = standalone ? "h2" : "h3";
  const cards = projects.map((p) => (
    <article
      className="card lg:grid-cols-2 grid gap-8 items-center"
      key={p.slug}
    >
      <div>
        <span className="status">{p.status}</span>
        <Title
          className="project-title focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400"
          tabIndex={projects.length > 1 ? -1 : undefined}
        >
          {p.title}
        </Title>
        <p>{p.description}</p>
        <Tags list={p.stack} />
        <div className="flex flex-wrap gap-6 mt-7 font-bold">
          <Link tabIndex={0} href={"/projects/" + p.slug}>
            View case study ↗
          </Link>
          {p.repo && <a href={p.repo}>GitHub ↗</a>}
          {p.demo && <a href={p.demo}>Live demo ↗</a>}
        </div>
      </div>
      {p.images[0] && (
        <Link
          href={"/projects/" + p.slug}
          className="relative aspect-[1.6] overflow-hidden rounded-xl"
        >
          <Image
            src={p.images[0].src}
            alt={p.images[0].alt}
            fill
            sizes="(min-width:1024px) 520px, 90vw"
            className="object-cover object-top hover:scale-105 transition duration-500"
          />
        </Link>
      )}
    </article>
  ));
  return (
    <section id="projects">
      <small>Selected work</small>
      <Heading className="section-heading">Featured projects</Heading>
      {cards.length > 1 ? (
        <ProjectCarousel count={cards.length}>{cards}</ProjectCarousel>
      ) : (
        cards
      )}
    </section>
  );
}
export function Tags({ list }: { list: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((t) => (
        <span className="tag" key={t}>
          {t}
        </span>
      ))}
    </div>
  );
}
