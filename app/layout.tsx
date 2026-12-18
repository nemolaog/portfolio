import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { Header } from "@/components/Header";
import { nav, profile } from "@/data/site";
import { IntroAnimation } from "@/components/IntroAnimation";
import Link from "next/link";
const title = profile.name + " | " + profile.role;
const description =
  "Full-stack development in the Greater Toronto Area. Explore Mohan Ni’s software projects and engineering decisions.";
export const metadata = {
  title: { default: title, template: "%s | Mohan Ni" },
  description,
  openGraph: { title, description, type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
        >
          <IntroAnimation />
          <Header />
          <main className="wrap">{children}</main>
          <footer className="wrap flex flex-wrap gap-5 py-10 text-sm">
            <span className="mr-auto">
              © {new Date().getFullYear()} {profile.name}
            </span>
            {nav.map((n) => (
              <Link key={n} tabIndex={0} href={"/#" + n.toLowerCase()}>
                {n}
              </Link>
            ))}
            <a href={profile.github}>GitHub ↗</a>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
