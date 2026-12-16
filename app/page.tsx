import { ArrowDownRight, MapPin } from "lucide-react";
import { profile, skills, experience } from "@/data/site";
import { About, Contact, Projects, Links, Tags } from "@/components/Sections";
import { IntroAnimation } from "@/components/IntroAnimation";
import { Button } from "@/components/ui/button";
export default function Home() {
  return (
    <>
      <IntroAnimation />
      <section id="home" className="hero">
        <div className="art" aria-hidden />
        <div className="relative">
          <div className="flex gap-2 items-center text-sm font-medium text-[var(--muted)]">
            <MapPin size={17} color="var(--accent)" />
            {profile.location}
          </div>
          <h1>
            Mohan <span>Ni</span>
          </h1>
          <div className="role">{profile.role}</div>
          <p>
            Building thoughtful digital experiences through software
            engineering, modern web technologies, and continuous learning.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a href="#projects">
                View My Work <ArrowDownRight size={18} />
              </a>
            </Button>
            <Links />
          </div>
        </div>
      </section>
      <Projects />
      <About />
      <section id="skills">
        <h2>Technical skills</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(skills).map(
            ([name, list]) =>
              list.length > 0 && (
                <div key={name} className="card">
                  <h3>{name}</h3>
                  <Tags list={list} />
                </div>
              ),
          )}
        </div>
      </section>
      {experience.length > 0 && (
        <section id="experience">
          <h2>Experience</h2>
          {experience.map((e) => (
            <article key={e.dates} className="border-l pl-6 py-5">
              <small>{e.dates}</small>
              <h3>
                {e.role} · {e.company}
              </h3>
              <p>{e.summary}</p>
            </article>
          ))}
        </section>
      )}
      <Contact />
    </>
  );
}
