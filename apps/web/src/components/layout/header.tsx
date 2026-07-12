import { ChatTrigger } from "@/components/chat/chat-trigger";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const NAV = [
  { label: "projects", href: "#projects" },
  { label: "experience", href: "#experience" },
  { label: "skills", href: "#skills" },
  { label: "contact", href: "#contact" },
];

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border-subtle bg-overlay backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5 sm:px-10">
        <a href="#" className="font-mono text-xs tracking-widest text-foreground uppercase">
          nitin<span className="text-accent">.dev</span>
        </a>

        <nav className="hidden items-center gap-7 sm:flex" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-mono text-xs text-muted transition-colors hover:text-accent"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ChatTrigger />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
