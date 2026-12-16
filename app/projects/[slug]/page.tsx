import { projects } from "@/data/site";
import { Tags } from "@/components/Sections";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
export const generateStaticParams = () =>
  projects.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
async function project({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { title, description } = await project(props);
  return { title, description, openGraph: { title, description } };
}
export default async function Case(props: Props) {
  const p = await project(props);
  return (
    <section>
      <Link href="/#projects">← Projects</Link>
      <h1 className="my-6 text-5xl font-bold">{p.title}</h1>
      <small>{p.status}</small>
      <p>{p.description}</p>
      <Tags list={p.stack} />
      <div className="flex gap-6 my-8">
        {p.repo && <a href={p.repo}>GitHub ↗</a>}
        {p.demo && <a href={p.demo}>Live demo ↗</a>}
      </div>
      <div className="grid sm:grid-cols-2 gap-6">
        {p.images.map(({ src, alt }, i) => (
          <Image
            key={src}
            src={src}
            alt={alt}
            width={i ? 450 : 1400}
            height={900}
            className={
              "rounded-xl h-auto mx-auto " +
              (i ? "max-h-[540px] w-auto" : "sm:col-span-2 w-full")
            }
          />
        ))}
      </div>
      {p.flow && <div className="card my-10">{p.flow.join(" → ")}</div>}
      {Object.entries(p.sections).map(([heading, body]) => (
        <div key={heading}>
          <h2 className="text-2xl mb-3">{heading}</h2>
          <p>{body}</p>
        </div>
      ))}
    </section>
  );
}
