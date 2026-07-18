import { useCallback, useEffect, useState } from 'react';

export interface Project {
  id: number;
  fileName: string;
  fileSizeBytes: number;
  publicKey: string;
  uploadedAt: string;
}

export function useProjects(isAuthenticated: boolean) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) { setProjects([]); return; }
    setIsLoading(true);
    try {
      const res = await fetch('/api/projects', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json() as { projects: Project[] };
        setProjects(data.projects);
      }
    } catch {}
    setIsLoading(false);
  }, [isAuthenticated]);

  useEffect(() => { refresh(); }, [refresh]);

  const saveProject = useCallback(async (payload: {
    fileName: string;
    fileSizeBytes: number;
    publicKey: string;
  }) => {
    if (!isAuthenticated) return;
    try {
      await fetch('/api/projects', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      await refresh();
    } catch {}
  }, [isAuthenticated, refresh]);

  return { projects, isLoading, saveProject, refresh };
}
