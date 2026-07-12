import type { Experience } from "./types";

export const experience: Experience[] = [
  {
    id: "m37-labs",
    company: "M37 Labs",
    role: "Full Stack AI Engineer",
    location: "Gurugram, Haryana, India",
    start: "2025-10-01",
    end: null,
    blocks: [
      {
        id: "m37-risk-dashboard",
        section: "experience",
        title: "Risk-Monitoring Dashboard",
        body: "At M37 Labs, Nitin architected and delivered an intelligent risk-monitoring dashboard for public-relations firms, owning end-to-end system design, backend development, and AI integration. The platform serves 10+ client organizations and 600+ users in production.",
        metrics: [
          { label: "client orgs", value: "10+" },
          { label: "production users", value: "600+" },
        ],
        tags: ["backend", "system design", "AI integration"],
      },
      {
        id: "m37-multi-tenant",
        section: "experience",
        title: "Multi-Tenant Architecture",
        body: "Nitin designed a multi-tenant architecture with strict tenant isolation, scoped RBAC, policy-driven permissions, and configurable organization hierarchies. Automated isolation testing enforces zero cross-tenant data access.",
        tags: ["multi-tenancy", "RBAC", "security"],
      },
      {
        id: "m37-model-router",
        section: "experience",
        title: "LLM Model-Orchestration Layer",
        body: "Nitin built a model-orchestration layer routing inference across 4 LLM providers — OpenAI, Anthropic, Google, and local open-source models — based on task type, latency SLA, and cost constraints. The router was engineered to cut inference spend 40% by tiering requests, with local models handling privacy-sensitive workloads on-prem.",
        metrics: [
          { label: "LLM providers", value: "4" },
          { label: "inference spend", value: "-40%" },
        ],
        tags: ["LLM orchestration", "cost optimization", "LiteLLM"],
      },
      {
        id: "m37-voice-agent",
        section: "experience",
        title: "Voice + Chat Agent",
        body: "Nitin developed FastAPI microservices and Celery-based distributed task queues powering a unified voice + chat agent with multi-turn memory, tool calling, and streaming STT/LLM/TTS. The system was designed for sub-second (~800ms) first-response latency and 50+ concurrent sessions.",
        metrics: [
          { label: "first-response latency", value: "~800ms" },
          { label: "concurrent sessions", value: "50+" },
        ],
        tags: ["voice", "streaming", "FastAPI", "Celery"],
      },
      {
        id: "m37-clienteling",
        section: "experience",
        title: "Clienteling Backend",
        body: "Nitin owns the backend of a clienteling application for a leading Indian jewellery brand, designing and shipping FastAPI services and managing Azure deployments via Jenkins CI/CD.",
        tags: ["FastAPI", "Azure", "CI/CD"],
      },
    ],
  },
  {
    id: "aventiq",
    company: "AventIQ",
    role: "Software Developer",
    location: "Delhi, India",
    start: "2024-11-01",
    end: "2025-10-01",
    blocks: [
      {
        id: "aventiq-ems",
        section: "experience",
        title: "Employee Management System",
        body: "At AventIQ, Nitin built a full-stack MERN Employee Management System with modules for onboarding, attendance, leave, asset tracking, and task management, integrating Microsoft Graph APIs to auto-provision employees in Azure AD. He also developed role-based dashboards for employees and HR using React and Tailwind CSS with real-time insights into attendance, performance, and pending tasks.",
        tags: ["MERN", "Microsoft Graph", "Azure AD"],
      },
      {
        id: "aventiq-healthcare",
        section: "experience",
        title: "Serverless Healthcare Platform",
        body: "Nitin integrated Razorpay payments and AWS Cognito authentication into a serverless senior-citizen healthcare application, reducing server maintenance costs by 30%.",
        metrics: [{ label: "maintenance costs", value: "-30%" }],
        tags: ["serverless", "AWS Cognito", "payments"],
      },
      {
        id: "aventiq-admin-dashboard",
        section: "experience",
        title: "University Admin Dashboard",
        body: "Nitin developed a React-based admin dashboard on AWS with IAM RBAC to manage student records and university appointments, optimizing MySQL stored procedures for a 20% query performance gain.",
        metrics: [{ label: "query performance", value: "+20%" }],
        tags: ["React", "AWS", "MySQL"],
      },
    ],
  },
];
