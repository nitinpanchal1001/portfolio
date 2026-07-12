import type { ContentBlock, SkillGroup } from "./types";

export const skills: SkillGroup[] = [
  {
    id: "skills-ai-ml",
    category: "AI / ML",
    items: [
      "RAG",
      "Agentic Workflows",
      "LLM Fine-tuning",
      "OpenAI Agents SDK",
      "LiteLLM",
      "Qdrant",
      "Ollama",
      "Hugging Face",
    ],
  },
  {
    id: "skills-backend",
    category: "Backend",
    items: ["FastAPI", "Node.js", "Express.js", "RESTful APIs", "Celery", "Redis"],
  },
  {
    id: "skills-languages",
    category: "Languages",
    items: ["Python", "JavaScript", "TypeScript", "C++", "C"],
  },
  {
    id: "skills-frontend",
    category: "Frontend",
    items: ["React.js", "Next.js", "Tailwind CSS", "HTML5", "CSS3", "Redux"],
  },
  {
    id: "skills-databases",
    category: "Databases",
    items: ["PostgreSQL", "MongoDB", "MySQL"],
  },
  {
    id: "skills-cloud",
    category: "Cloud",
    items: [
      "AWS Cognito",
      "API Gateway",
      "Lambda",
      "S3",
      "EC2",
      "IAM",
      "RDS",
      "SES",
      "CloudWatch",
      "Secrets Manager",
      "SQS",
      "CloudFront",
      "Azure",
    ],
  },
  {
    id: "skills-tools",
    category: "Tools",
    items: ["Docker", "Git", "GitHub", "Jenkins", "Postman", "Vercel", "Netlify"],
  },
];

/** Skills flattened into a single citable block for retrieval. */
export const skillsBlock: ContentBlock = {
  id: "skills-summary",
  section: "skills",
  title: "Skills",
  body: `Nitin's skills span: ${skills
    .map((g) => `${g.category}: ${g.items.join(", ")}`)
    .join(". ")}.`,
  tags: ["skills"],
};
