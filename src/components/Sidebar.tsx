import {
  LayoutDashboard,
  Scissors,
  Circle,
  BarChart3,
  FileCode,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { useState } from 'react';
import { useHashRouter } from '@/hooks/useHashRouter';

const NAV_ITEMS = [
  { path: '/workspace/overview', label: 'Overview', icon: LayoutDashboard },
  { path: '/workspace/restriction', label: 'Restriction Digest', icon: Scissors },
  { path: '/workspace/map', label: 'Plasmid Map', icon: Circle },
  { path: '/workspace/gel', label: 'Gel Simulator', icon: BarChart3 },
  { path: '/workspace/sequence', label: 'DNA Sequence', icon: FileCode },
];

export default function Sidebar() {
  const { route, navigate } = useHashRouter();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`} aria-label="Sidebar Navigation">
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const isActive =
            route === item.path ||
            (item.path === '/workspace/overview' && (route === '/workspace' || route === '/workspace/'));

          return (
            <button
              key={item.path}
              type="button"
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon size={17} className="sidebar-link-icon" />
              {!collapsed && <span className="sidebar-link-label">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft size={17} /> : <PanelLeftClose size={17} />}
          {!collapsed && <span>Collapse Sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
