import { Button } from "./ui/button";
import { projects, profile } from "@/data/site";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
export function Links() {
  return (
    <div className="flex gap-3 flex-wrap">
      {Object.entries({
        GitHub: profile.github,
        LinkedIn: profile.linkedin,
        Email: profile.email && "mailto:" + profile.email,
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
export function About() {
  return (
    <section id="about">
      <h2>About me</h2>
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
export function Contact() {
  return (
    <section id="contact">
      <h2>Get in touch</h2>
      <Links />
    </section>
  );
}
export function Projects() {
  return (
    <section id="projects">
      <small>Selected work</small>
      <h2>Featured projects</h2>
      <div className="grid md:grid-cols-2 gap-5">
        {projects.map((p) => (
          <article
            className="card first:md:col-span-2 first:lg:grid-cols-2 grid gap-8 items-center"
            key={p.slug}
          >
            <div>
              <span className="status">{p.status}</span>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <Tags list={p.stack} />
              <div className="flex flex-wrap gap-6 mt-7 font-bold">
                <Link href={"/projects/" + p.slug}>View case study ↗</Link>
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
                  {...p.images[0]}
                  alt={p.images[0].alt}
                  fill
                  sizes="(min-width:1024px) 520px, 90vw"
                  className="object-cover object-top hover:scale-105 transition duration-500"
                />
              </Link>
            )}
          </article>
        ))}
      </div>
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
