import { listBuilds, Build } from "@/lib/r2";

const DISTRO_INFO: Record<string, { label: string; icon: string }> = {
  ubuntu: { label: "Ubuntu 24.04", icon: "U" },
  debian: { label: "Debian 12", icon: "D" },
  fedora: { label: "Fedora 41", icon: "F" },
  alpine: { label: "Alpine 3.21", icon: "A" },
};

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

async function BuildsSection() {
  let builds: Build[] = [];
  let error = false;

  try {
    builds = await listBuilds();
  } catch {
    error = true;
  }

  if (error || builds.length === 0) {
    return (
      <div className="border border-surface-border rounded-lg p-8 text-center text-muted">
        No builds available yet. Push to master to trigger CI.
      </div>
    );
  }

  return (
    <div className="border border-surface-border rounded-lg overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-surface-border text-muted text-sm">
            <th className="text-left px-4 py-3 font-medium">Platform</th>
            <th className="text-left px-4 py-3 font-medium">Commit</th>
            <th className="text-left px-4 py-3 font-medium">Updated</th>
            <th className="text-right px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {builds.map((build) => {
            const info = DISTRO_INFO[build.distro] || {
              label: build.distro,
              icon: build.distro[0].toUpperCase(),
            };
            return (
              <tr
                key={build.distro}
                className="border-b border-surface-border last:border-0 hover:bg-surface-alt transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded bg-terminal-dark text-terminal text-sm font-bold flex items-center justify-center">
                      {info.icon}
                    </span>
                    <span className="font-medium">{info.label}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <code className="text-terminal-dim text-sm">{build.sha}</code>
                </td>
                <td className="px-4 py-3 text-muted text-sm">
                  {timeAgo(build.date)}
                </td>
                <td className="px-4 py-3 text-right">
                  <a
                    href={build.url}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded border border-terminal-dark text-terminal hover:bg-terminal-dark/30 transition-colors"
                  >
                    Download
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export const revalidate = 60;

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-2xl space-y-10">
        {/* Header */}
        <div className="border border-surface-border rounded-lg p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-terminal-dark text-terminal font-bold text-lg flex items-center justify-center">
              mc
            </div>
            <div>
              <h1 className="text-xl font-bold text-terminal">Midnight Commander</h1>
              <p className="text-muted text-sm">fork by Ilia Maslakov</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-neutral-400">
            Feature-rich visual file manager for Unix-like systems.
            This fork includes extended plugin support, SFTP improvements,
            and markdown rendering.
          </p>

          <div className="flex gap-3 pt-2">
            <a
              href="https://github.com/ilia-maslakov/mcdev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded border border-surface-border text-neutral-300 hover:text-terminal hover:border-terminal-dark transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </a>
          </div>
        </div>

        {/* Docker pull */}
        <div className="border border-surface-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">Docker</span>
            <code className="text-sm text-terminal-dim">
              docker pull registry.noapi.tech/root/mc:latest
            </code>
          </div>
        </div>

        {/* Builds */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-300">
            <span className="text-terminal">#</span> Builds
          </h2>
          <BuildsSection />
        </div>

        {/* Footer */}
        <footer className="text-center text-muted text-xs pt-4">
          CI/CD: GitLab + k3s + ArgoCD
        </footer>
      </div>
    </main>
  );
}
