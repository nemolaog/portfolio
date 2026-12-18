import { Projects } from "@/components/Sections";
const title = "Projects",
  description =
    "Browse published software projects and engineering case studies by Mohan Ni.";
export const metadata = {
  title,
  description,
  openGraph: { title: title + " | Mohan Ni", description, type: "website" },
};
export default function Page() {
  return <Projects standalone />;
}
