import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLinkActive, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AppStateService } from '../../core/services/app-state.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLinkActive, RouterLink, MatIconModule, MatButtonModule],
  template: `
    <aside class="sidebar" [class.collapsed]="appState.sidebarCollapsed()">
      <div class="logo-section">
        <div class="logo-text">
          <span class="gradient-text">SmartHire</span>
        </div>
        <button mat-icon-button class="toggle-btn" (click)="appState.toggleSidebar()">
          <mat-icon>{{ appState.sidebarCollapsed() ? 'menu_open' : 'menu' }}</mat-icon>
        </button>
      </div>

      <nav class="nav-items">
        <a *ngFor="let item of navItems" 
           [routerLink]="item.route"
           routerLinkActive="active"
           class="nav-item"
           [attr.title]="item.label">
          <mat-icon>{{ item.icon }}</mat-icon>
          <span class="label">{{ item.label }}</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-section">
          <div class="user-avatar">AI</div>
          <span class="user-name" *ngIf="!appState.sidebarCollapsed()">SmartHire</span>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed;
      left: 0;
      top: 0;
      height: 100vh;
      width: 240px;
      background: linear-gradient(180deg, #0f0f1a 0%, #1a1a2e 100%);
      border-right: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      transition: width var(--transition-base);
      z-index: 1000;
    }

    .sidebar.collapsed {
      width: 64px;
    }

    .logo-section {
      padding: var(--space-lg);
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-subtle);
    }

    .logo-text {
      font-family: var(--font-display);
      font-size: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
    }

    .gradient-text {
      background: linear-gradient(135deg, var(--color-primary-light), var(--color-accent));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .toggle-btn {
      display: none;
    }

    .nav-items {
      flex: 1;
      padding: var(--space-md) 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-sm);
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: var(--space-md);
      padding: var(--space-md) var(--space-lg);
      color: var(--text-secondary);
      text-decoration: none;
      transition: all var(--transition-fast);
      border-left: 3px solid transparent;
      cursor: pointer;

      &:hover {
        background-color: var(--bg-elevated);
        color: var(--text-primary);
      }

      &.active {
        color: var(--color-primary);
        background-color: rgba(99, 102, 241, 0.1);
        border-left-color: var(--color-primary);
        box-shadow: inset 0 0 20px rgba(99, 102, 241, 0.1);
      }
    }

    .label {
      white-space: nowrap;
    }

    .sidebar.collapsed .label {
      display: none;
    }

    .sidebar-footer {
      border-top: 1px solid var(--border-subtle);
      padding: var(--space-md);
    }

    .user-section {
      display: flex;
      align-items: center;
      gap: var(--space-md);
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      flex-shrink: 0;
    }

    .user-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .sidebar.collapsed .user-name {
      display: none;
    }

    @media (max-width: 768px) {
      .sidebar {
        position: fixed;
        bottom: 0;
        height: 64px;
        width: 100%;
        border-right: none;
        border-top: 1px solid var(--border-subtle);
        flex-direction: row;
        left: 0;
      }

      .sidebar.collapsed {
        width: 100%;
      }

      .logo-section {
        display: none;
      }

      .nav-items {
        flex-direction: row;
        padding: 0 var(--space-md);
        gap: var(--space-lg);
      }

      .nav-item {
        padding: 0;
        flex-direction: column;
        gap: 4px;
        font-size: 0.75rem;
      }

      .sidebar-footer {
        display: none;
      }
    }
  `]
})
export class SidebarComponent {
  readonly appState = inject(AppStateService);

  navItems: NavItem[] = [
    { icon: 'dashboard', label: 'Dashboard', route: '/dashboard' },
    { icon: 'description', label: 'Analyzer', route: '/analyzer' },
    { icon: 'work_outline', label: 'Job Matches', route: '/jobs' },
    { icon: 'chat_bubble_outline', label: 'AI Chat', route: '/chat' },
    { icon: 'history', label: 'History', route: '/history' },
  ];
}
