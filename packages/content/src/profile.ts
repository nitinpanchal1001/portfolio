import type { Profile } from "./types";

export const profile: Profile = {
  name: "Nitin Panchal",
  role: "Full Stack AI Engineer",
  tagline:
    "I design and ship production AI systems — multi-tenant SaaS, LLM orchestration, RAG pipelines, and real-time voice agents.",
  location: "Gurugram, India",
  email: "panchalnitin1001@gmail.com",
  github: "https://github.com/nitinpanchal1001",
  linkedin: "https://www.linkedin.com/in/nitin-panchal1001",
  blocks: [
    {
      id: "profile-summary",
      section: "hero",
      title: "About Nitin",
      body: "Nitin Panchal is a Full Stack AI Engineer based in Gurugram, India, currently at M37 Labs. He specializes in production-grade AI systems: multi-tenant SaaS architecture, LLM orchestration across multiple providers, retrieval-augmented generation (RAG), and real-time voice + chat agents. He holds a B.Tech in Computer Science from Guru Gobind Singh Indraprastha University (CGPA 9.1/10, 2020–2024).",
      tags: ["about", "summary"],
    },
    {
      id: "profile-contact",
      section: "contact",
      title: "Contact",
      body: "Nitin can be reached by email at panchalnitin1001@gmail.com, on GitHub at nitinpanchal1001, and on LinkedIn at nitin-panchal1001. He is based in Gurugram, Haryana, India.",
      links: [
        { label: "Email", href: "mailto:panchalnitin1001@gmail.com" },
        { label: "GitHub", href: "https://github.com/nitinpanchal1001" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/nitin-panchal1001" },
      ],
      tags: ["contact"],
    },
    {
      id: "profile-education",
      section: "education",
      title: "Education",
      body: "Nitin completed a B.Tech in Computer Science and Engineering at Guru Gobind Singh Indraprastha University, Delhi (September 2020 – June 2024) with a CGPA of 9.1/10.",
      tags: ["education"],
    },
  ],
};
