import { useCallback, useEffect, useMemo, useState } from 'react';
import WorkspaceTabs from './components/WorkspaceTabs';
import Playground from './components/Playground';
import Palette from './components/Palette';
import FileTabs from './components/FileTabs';
import CodeEditorPanel from './components/CodeEditorPanel';
import Console from './components/Console';
import {
  createWorkspace, createClassNode,
  addClassToWs, removeClassFromWs, updateClassPos,
  updateClassNode, setActiveClass, renameWorkspace,
  findRunnableClasses,
} from './utils/workspaceUtils';
import { generate } from './utils/localCodeGen';
import './App.css';

export default function App() {
  const [workspaces, setWorkspaces] = useState(() => [createWorkspace('Workspace 1')]);
  const [activeWsId, setActiveWsId] = useState(() => workspaces[0]?.id || '');
  const [output, setOutput] = useState('');
  const [mobileTab, setMobileTab] = useState('canvas'); // palette | canvas | code | console

  /* ── Active workspace derived state ───────────────────────────────── */
  const activeWs = useMemo(
    () => workspaces.find(w => w.id === activeWsId) || workspaces[0],
    [workspaces, activeWsId]
  );
  const activeClass = useMemo(
    () => (activeWs?.classes || []).find(c => c.id === activeWs?.activeClassId) || null,
    [activeWs]
  );

  /* ── Code displayed in Monaco: generated from active class ────────── */
  const [code, setCode] = useState('// Drop a 📦 Class on the playground to get started');
  useEffect(() => {
    if (!activeClass) {
      setCode('// No class selected — click a class box or drop one from the palette');
      return;
    }
    setCode(generate(activeClass));
  }, [activeClass]);

  /* ── Workspace CRUD ───────────────────────────────────────────────── */
  const addWorkspace = useCallback(() => {
    const ws = createWorkspace(`Workspace ${workspaces.length + 1}`);
    setWorkspaces(prev => [...prev, ws]);
    setActiveWsId(ws.id);
  }, [workspaces.length]);

  const closeWorkspace = useCallback((wsId) => {
    setWorkspaces(prev => {
      if (prev.length === 1) return prev;
      const next = prev.filter(w => w.id !== wsId);
      if (activeWsId === wsId) setActiveWsId(next[0].id);
      return next;
    });
  }, [activeWsId]);

  const handleRenameWs = useCallback((wsId, name) => {
    setWorkspaces(prev => renameWorkspace(prev, wsId, name));
  }, []);

  /* ── Class CRUD ───────────────────────────────────────────────────── */
  const handleClassDrop = useCallback((pos) => {
    const cls = createClassNode('Untitled', pos);
    setWorkspaces(prev => addClassToWs(prev, activeWsId, cls));
  }, [activeWsId]);

  const handleClassPositionChange = useCallback((classId, pos) => {
    setWorkspaces(prev => updateClassPos(prev, activeWsId, classId, pos));
  }, [activeWsId]);

  const handleClassUpdate = useCallback((classId, updater) => {
    setWorkspaces(prev => updateClassNode(prev, activeWsId, classId, updater));
  }, [activeWsId]);

  const handleClassDelete = useCallback((classId) => {
    setWorkspaces(prev => removeClassFromWs(prev, activeWsId, classId));
  }, [activeWsId]);

  const handleActivateClass = useCallback((classId) => {
    setWorkspaces(prev => setActiveClass(prev, activeWsId, classId));
  }, [activeWsId]);

  const handleFileSwitch = useCallback((classId) => {
    setWorkspaces(prev => setActiveClass(prev, activeWsId, classId));
  }, [activeWsId]);

  const handleSetExtends = useCallback((childClassId, parentClassId) => {
    setWorkspaces(prev => {
      // Find the parent class name from its ID
      const parentClass = (prev.find(w => w.id === activeWsId)?.classes || []).find(c => c.id === parentClassId);
      const parentName = parentClass?.name || 'Parent';
      return updateClassNode(prev, activeWsId, childClassId, cls => ({ ...cls, ext: parentName }));
    });
  }, [activeWsId]);

  const handleClearExtends = useCallback((classId) => {
    setWorkspaces(prev => updateClassNode(prev, activeWsId, classId, cls => ({ ...cls, ext: null })));
  }, [activeWsId]);

  /* ── Run payload ──────────────────────────────────────────────────── */
  const getRunPayload = useCallback(() => {
    const classes = activeWs?.classes || [];
    const files = classes.map(cls => ({
      name: `${cls.name || 'Untitled'}.java`,
      code: generate(cls),
    }));
    const runnableClasses = findRunnableClasses(activeWs);
    return { files, runnableClasses };
  }, [activeWs]);

  const MOBILE_TABS = [
    { id: 'palette', icon: '🧩', label: 'Palette' },
    { id: 'canvas', icon: '📦', label: 'Canvas' },
    { id: 'code', icon: '📄', label: 'Code' },
    { id: 'console', icon: '▶', label: 'Run' },
  ];

  return (
    <div className="app-container">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <header className="app-header">
        <span style={{ fontSize: 22 }}>⚡</span>
        <span className="app-title">Java Low-Code Builder</span>
        <div className="header-pills">
          <span className="pill">Multi-Class</span>
          <span className="pill hide-mobile">Multi-Workspace</span>
          <span className="pill hide-mobile">Multi-File</span>
        </div>
      </header>

      {/* ── Workspace Tabs ──────────────────────────────────────────── */}
      <WorkspaceTabs
        workspaces={workspaces}
        activeId={activeWsId}
        onSwitch={setActiveWsId}
        onAdd={addWorkspace}
        onClose={closeWorkspace}
        onRename={handleRenameWs}
      />

      {/* ── Main 3-column (desktop) / single view (mobile) ──────────── */}
      <div className="app-main">
        <div className={`palette-wrap mobile-panel${mobileTab === 'palette' ? ' mobile-active' : ''}`}>
          <Palette />
        </div>

        <div className={`playground-wrap mobile-panel${mobileTab === 'canvas' ? ' mobile-active' : ''}`}>
          <Playground
            classes={activeWs?.classes || []}
            activeClassId={activeWs?.activeClassId}
            onClassDrop={handleClassDrop}
            onClassPositionChange={handleClassPositionChange}
            onClassUpdate={handleClassUpdate}
            onClassDelete={handleClassDelete}
            onActivate={handleActivateClass}
            onSetExtends={handleSetExtends}
            onClearExtends={handleClearExtends}
          />
        </div>

        {/* ── Right panel: File tabs + Monaco ─────────────────────── */}
        <div className={`editor-panel mobile-panel${mobileTab === 'code' ? ' mobile-active' : ''}`}>
          <FileTabs
            classes={activeWs?.classes || []}
            activeClassId={activeWs?.activeClassId}
            onSwitch={handleFileSwitch}
          />
          <CodeEditorPanel code={code} onChange={setCode} hidePanelHeader />
        </div>
      </div>

      {/* ── Console ──────────────────────────────────────────────────── */}
      <div className={`app-bottom mobile-panel${mobileTab === 'console' ? ' mobile-active' : ''}`}>
        <Console
          output={output}
          setOutput={setOutput}
          getRunPayload={getRunPayload}
        />
      </div>

      {/* ── Mobile bottom nav ─────────────────────────────────────────── */}
      <nav className="mobile-nav">
        {MOBILE_TABS.map(t => (
          <button
            key={t.id}
            className={`mobile-nav-btn${mobileTab === t.id ? ' mobile-nav-active' : ''}`}
            onClick={() => setMobileTab(t.id)}
          >
            <span className="mobile-nav-icon">{t.icon}</span>
            <span className="mobile-nav-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

