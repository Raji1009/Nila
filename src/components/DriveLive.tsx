import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

const FOLDER = '19FT_yQ8_b6sxESmrPtYiWeMqTmDHh0_Z';
type DriveFile = { id: string; title: string; viewUrl: string; modifiedTime: string };

export function DriveLive() {
  const { activeTab } = useApp();
  const [files, setFiles] = useState<DriveFile[] | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    const claude = (window as any).claude;
    if (!claude?.use) { setNote('Open the folder to see the latest files.'); return; }
    claude.use('mcp').then((mcp: any) => {
      if (gone) return;
      if (!mcp) { setNote('Live list is not available here. Open the folder instead.'); return; }
      stop = mcp.watchTool('Google Drive', 'search_files',
        { query: `parentId = '${FOLDER}'`, pageSize: 50, excludeContentSnippets: true },
        (e: any) => {
          if (e.type === 'data') {
            const list = (e.result.payload as { files?: DriveFile[] })?.files;
            if (Array.isArray(list)) { setFiles([...list].sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime))); setNote(''); }
            else setNote('Drive sent no file list. Open the folder instead.');
            return;
          }
          const code = e.error.code;
          if (['needs_reauth', 'server_not_connected', 'not_granted', 'approval_required', 'blocked_by_policy'].includes(code)) {
            setFiles(null);
            setNote(code === 'server_not_connected' ? 'Connect Google Drive in Claude to see live files.' : code === 'needs_reauth' ? 'Reconnect Google Drive in Claude, then reload.' : 'Allow Google Drive access for this page to see live files.');
          } else setNote('Could not refresh from Drive. Reload to try again.');
        },
        { refetchInterval: 300000 });
    });
    return () => { gone = true; stop?.(); };
  }, []);

  if (activeTab !== 'home' && activeTab !== 'assignments') return null;
  return (
    <section className="links">
      <details open>
        <summary>My Hexaware assignments</summary>
        <p>Day 1: Hospital Appointment Desk. Day 2: Logistics Network and Delivery Windows. Capstone: WorkHub.</p>
        <p><a href={`https://drive.google.com/drive/folders/${FOLDER}`} target="_blank" rel="noreferrer">Open the assignment folder</a></p>
        <ul>
          {files?.map((f) => (
            <li key={f.id}>
              <a href={f.viewUrl?.startsWith('https://') ? f.viewUrl : undefined} target="_blank" rel="noreferrer">{f.title}</a>
              <small>{new Date(f.modifiedTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small>
            </li>
          ))}
        </ul>
        {note && <p>{note}</p>}
      </details>
    </section>
  );
}
