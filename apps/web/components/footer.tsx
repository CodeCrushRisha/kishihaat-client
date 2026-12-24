import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai", label: "AI Assistant" },
  { href: "/about", label: "About" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

const CROP_CATEGORIES = [
  "Himsagar Mango",
  "Chinigura Rice",
  "Lychee",
  "Sundarbans Honey",
  "Potato",
  "Tomato",
  "Jackfruit",
  "Tea Leaf",
];

function SocialX() {
  return (
    <a
      href="https://x.com/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="KrishiHaat on X"
      className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted"
    >
      {/* The new X logo (not the old Twitter bird) */}
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    </a>
  );
}

function SocialFacebook() {
  return (
    <a
      href="https://facebook.com/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="KrishiHaat on Facebook"
      className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted"
    >
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    </a>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}

/** Site footer: logo + tagline, quick links, crop categories, contact info, X logo, copyright. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Pre-order this season&apos;s harvest straight from the farmer — fresh
            produce, fair prices and no middlemen.
          </p>
          <div className="mt-5 flex gap-2">
            <SocialX />
            <SocialFacebook />
          </div>
        </div>

        <FooterColumn title="Quick Links">
          {QUICK_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="transition-colors hover:text-green-700">
                {link.label}
              </Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Crop Categories">
          {CROP_CATEGORIES.map((crop) => (
            <li key={crop}>
              <Link href="/batches" className="transition-colors hover:text-green-700">
                {crop}
              </Link>
            </li>
          ))}
        </FooterColumn>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
              <a href="mailto:hello@krishihaat.com" className="transition-colors hover:text-green-700">
                hello@krishihaat.com
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
              <a href="tel:+8801700000000" className="transition-colors hover:text-green-700">
                +880 1700-000000
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
              <span>KrishiHaat HQ, Banani, Dhaka 1213, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>© {year} KrishiHaat. All rights reserved.</p>
          <p>
            Grown in Bangladesh <span aria-hidden>🌱</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
