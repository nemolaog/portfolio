import { About } from "@/components/Sections";
const title = "About",
  description =
    "Learn how Mohan Ni approaches full-stack development and e-commerce problems.";
export const metadata = {
  title,
  description,
  openGraph: { title: title + " | Mohan Ni", description, type: "website" },
};
export default function Page() {
  return <About standalone />;
}
