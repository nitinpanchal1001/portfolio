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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--skeu-edge)] bg-[linear-gradient(180deg,var(--skeu-raise-top),var(--skeu-raise-bot))] shadow-[inset_0_1px_0_var(--skeu-hi-strong),0_3px_12px_-3px_var(--skeu-drop)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5 sm:px-10">
        <a
          href="#"
          className="skeu-emboss font-mono text-xs tracking-widest text-foreground uppercase"
        >
          nitin<span className="text-accent">.dev</span>
        </a>

        <nav className="hidden items-center gap-7 sm:flex" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="skeu-etch font-mono text-xs text-muted transition-colors hover:text-accent"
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
