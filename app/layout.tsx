import { Suspense } from 'react';
import { auth } from '@/auth'
import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Footer } from '@/components/Footer';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { io } from 'next/cache';

export const metadata: Metadata = {
  title: 'DEEPAK.CMS',
  description: 'Personal content management system',
  robots: 'noindex, nofollow',
};

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

async function NavbarWithAuth() {
  await io()
  const session = await auth()
  const isAdmin = Boolean(session?.user?.email === process.env.ADMIN_EMAIL)
  return <Navbar isAdmin={isAdmin} />
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col text-slate-900 antialiased">
        <Suspense fallback={<div className="h-16 bg-linear-to-r from-sky-700 via-teal-600 to-emerald-600" />}>
          <NavbarWithAuth />
        </Suspense>

        <div className="flex flex-1 bg-linear-to-br from-sky-200 via-teal-100 to-emerald-200">
          <Suspense
            fallback={
              <aside className="hidden md:flex w-60 shrink-0 bg-linear-to-b from-slate-900 via-teal-950 to-emerald-950" />
            }
          >
            <Sidebar />
          </Suspense>
          <main className="flex-1 p-6 sm:p-8">{children}</main>
        </div>

        <Footer />
      </body>
    </html>
  );
}

// [
//   {
//     "id": "github-actions-ci",
//     "title": "CI Pipeline & SAST",
//     "description": "Automated builds, unit testing, and OIDC authentication to AWS via GitHub Actions.",
//     "status": "live",
//     "category": "CI/CD",
//     "icon": "workflow",
//     "repoUrl": "https://github.com"
//   },
//   {
//     "id": "trivy-scanning",
//     "title": "Container & IaC Vulnerability Scanning",
//     "description": "Automated CVE scanning on ECR container images and Terraform misconfiguration checks via Trivy.",
//     "status": "live",
//     "category": "Security",
//     "icon": "shield-check",
//     "repoUrl": "https://github.com"
//   },
//   {
//     "id": "terraform-aws",
//     "title": "AWS Infrastructure as Code",
//     "description": "Declarative VPC networking, IAM roles, and S3/DynamoDB remote state locking with Terraform.",
//     "status": "in-progress",
//     "category": "AWS / IaC",
//     "icon": "layers",
//     "repoUrl": "https://github.com"
//   },
//   {
//     "id": "ansible-hardening",
//     "title": "EC2 Configuration & CIS Hardening",
//     "description": "Automated instance bootstrapping, SSH hardening, and patch management via Ansible.",
//     "status": "planned",
//     "category": "Configuration",
//     "icon": "terminal",
//     "repoUrl": ""
//   },
//   {
//     "id": "aws-eks",
//     "title": "Amazon EKS & Ingress Controller",
//     "description": "Managed Kubernetes cluster with IRSA (IAM Roles for Service Accounts), ALB Ingress, and Network Policies.",
//     "status": "planned",
//     "category": "Orchestration",
//     "icon": "boxes",
//     "repoUrl": ""
//   },
//   {
//     "id": "aws-elasticache-redis",
//     "title": "ElastiCache Redis & Rate Limiting",
//     "description": "Managed Redis cluster for distributed session caching and API rate-limit protection.",
//     "status": "planned",
//     "category": "Data & Caching",
//     "icon": "database",
//     "repoUrl": ""
//   },
//   {
//     "id": "aws-secrets-manager",
//     "title": "Secrets Management & KMS",
//     "description": "Automated credential rotation and External Secrets Operator sync via AWS Secrets Manager.",
//     "status": "planned",
//     "category": "Security",
//     "icon": "key-round",
//     "repoUrl": ""
//   },
//   {
//     "id": "prometheus-grafana",
//     "title": "EKS Observability & Alerting",
//     "description": "Cluster telemetry, custom service dashboards, and CloudWatch/SNS alerts via Prometheus & Grafana.",
//     "status": "planned",
//     "category": "Observability",
//     "icon": "activity",
//     "repoUrl": ""
//   },
//   {
//     "id": "argocd-gitops",
//     "title": "GitOps Continuous Delivery",
//     "description": "Declarative EKS deployment sync and automated drift detection powered by ArgoCD.",
//     "status": "planned",
//     "category": "CI/CD",
//     "icon": "git-branch",
//     "repoUrl": ""
//   }
// ]


// components/FeatureRoadmap.tsx
// import React from 'react';

// type FeatureStatus = 'live' | 'in-progress' | 'planned';

// interface Feature {
//   id: string;
//   title: string;
//   description: string;
//   status: FeatureStatus;
//   category: string;
// }

// const statusConfig: Record<FeatureStatus, { label: string; styles: string; dot: string }> = {
//   live: {
//     label: 'Live',
//     styles: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
//     dot: 'bg-emerald-400',
//   },
//   'in-progress': {
//     label: 'In Progress',
//     styles: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
//     dot: 'bg-amber-400 animate-pulse',
//   },
//   planned: {
//     label: 'Planned',
//     styles: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
//     dot: 'bg-slate-400',
//   },
// };

// export default function FeatureRoadmap({ features }: { features: Feature[] }) {
//   return (
//     <section className="w-full max-w-3xl mx-auto my-8">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-lg font-semibold text-slate-100">Project Roadmap & Features</h2>
//         <span className="text-xs text-slate-400">
//           {features.filter((f) => f.status === 'live').length} / {features.length} Implemented
//         </span>
//       </div>

//       <div className="space-y-3">
//         {features.map((feature) => {
//           const badge = statusConfig[feature.status];
//           return (
//             <div
//               key={feature.id}
//               className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-slate-700 transition-colors"
//             >
//               <div className="space-y-1">
//                 <div className="flex items-center gap-2">
//                   <h3 className="font-medium text-slate-200">{feature.title}</h3>
//                   <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
//                     {feature.category}
//                   </span>
//                 </div>
//                 <p className="text-sm text-slate-400">{feature.description}</p>
//               </div>

//               <div
//                 className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shrink-0 self-start sm:self-center ${badge.styles}`}
//               >
//                 <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
//                 {badge.label}
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </section>
//   );
// }
// npm install lucide - react
// import React from 'react';
// import {
//   Workflow,
//   ShieldCheck,
//   Layers,
//   Terminal,
//   Boxes,
//   Database,
//   KeyRound,
//   Activity,
//   GitBranch,
//   Github,
//   ExternalLink,
//   Code2,
// } from 'lucide-react';

// type FeatureStatus = 'live' | 'in-progress' | 'planned';

// export interface Feature {
//   id: string;
//   title: string;
//   description: string;
//   status: FeatureStatus;
//   category: string;
//   icon: string;
//   repoUrl?: string;
// }

// const iconMap: Record<string, React.ReactNode> = {
//   workflow: <Workflow className="w-5 h-5 text-sky-400" />,
//   'shield-check': <ShieldCheck className="w-5 h-5 text-emerald-400" />,
//   layers: <Layers className="w-5 h-5 text-purple-400" />,
//   terminal: <Terminal className="w-5 h-5 text-amber-400" />,
//   boxes: <Boxes className="w-5 h-5 text-blue-400" />,
//   database: <Database className="w-5 h-5 text-rose-400" />,
//   'key-round': <KeyRound className="w-5 h-5 text-yellow-400" />,
//   activity: <Activity className="w-5 h-5 text-orange-400" />,
//   'git-branch': <GitBranch className="w-5 h-5 text-indigo-400" />,
// };

// const statusConfig: Record<FeatureStatus, { label: string; styles: string; dot: string }> = {
//   live: {
//     label: 'Live',
//     styles: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
//     dot: 'bg-emerald-400',
//   },
//   'in-progress': {
//     label: 'In Progress',
//     styles: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
//     dot: 'bg-amber-400 animate-pulse',
//   },
//   planned: {
//     label: 'Planned',
//     styles: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
//     dot: 'bg-slate-400',
//   },
// };

// export default function FeatureRoadmap({ features }: { features: Feature[] }) {
//   const liveCount = features.filter((f) => f.status === 'live').length;

//   return (
//     <section className="w-full max-w-3xl mx-auto my-8">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-lg font-semibold text-slate-100">DevSecOps Architecture & Roadmap</h2>
//         <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700/50">
//           {liveCount} / {features.length} Live
//         </span>
//       </div>

//       <div className="space-y-3">
//         {features.map((feature) => {
//           const badge = statusConfig[feature.status];
//           const icon = iconMap[feature.icon] || <Code2 className="w-5 h-5 text-slate-400" />;

//           return (
//             <div
//               key={feature.id}
//               className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-slate-700 transition-colors"
//             >
//               <div className="flex items-start gap-3.5">
//                 <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/50 shrink-0 mt-0.5">
//                   {icon}
//                 </div>

//                 <div className="space-y-1">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <h3 className="font-medium text-slate-200">{feature.title}</h3>
//                     <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
//                       {feature.category}
//                     </span>
//                   </div>
//                   <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
//                 </div>
//               </div>

//               <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center ml-12 sm:ml-0">
//                 {feature.repoUrl && (
//                   <a
//                     href={feature.repoUrl}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     title="View implementation on GitHub"
//                     className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 transition-colors"
//                   >
//                     <Github className="w-3.5 h-3.5" />
//                     <span>Code</span>
//                     <ExternalLink className="w-3 h-3 text-slate-400" />
//                   </a>
//                 )}

//                 <div
//                   className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${badge.styles}`}
//                 >
//                   <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
//                   {badge.label}
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </section>
//   );
// }
// import FeatureRoadmap, { Feature } from '@/components/FeatureRoadmap';
// import featuresData from '@/data/features.json';

// export default function ProjectPage() {
//   return (
//     <main className="p-6">
//       {/* Your existing project details */}
//       <FeatureRoadmap features={featuresData as Feature[]} />
//     </main>
//   );
// }

// Put in labs.deepakpun.com

// Title and subtitle
// Infrastructure & DevSecOps Roadmap(Top Pick)	Clean, recruiter - friendly clarity	Under - the - hood architecture, security scans, and upcoming AWS milestones for SnipScale.
