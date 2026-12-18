import { Contact } from "@/components/Sections";
const title = "Contact",
  description =
    "Contact Mohan Ni by email or find his software projects on GitHub.";
export const metadata = {
  title,
  description,
  openGraph: { title: title + " | Mohan Ni", description, type: "website" },
};
export default function Page() {
  return <Contact standalone />;
}
