import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';
import { AppStateService } from '../../core/services/app-state.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, CommonModule, SidebarComponent, NavbarComponent, ToastContainerComponent],
  template: `
    <div class="shell-layout" [class.sidebar-collapsed]="appState.sidebarCollapsed()">
      <app-sidebar />
      <div class="main-content">
        <app-navbar />
        <main class="page-content">
          <router-outlet />
        </main>
      </div>
      <app-toast-container />
    </div>
  `,
  styles: [`
    .shell-layout {
      display: flex;
      min-height: 100vh;
      background: var(--bg-base);
    }
    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      margin-left: 240px;
      transition: margin-left var(--transition-base);
    }
    .sidebar-collapsed .main-content {
      margin-left: 64px;
    }
    .page-content {
      flex: 1;
      padding: var(--space-xl);
      overflow-y: auto;
      animation: fadeIn 0.3s ease-out;
    }
    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
        margin-bottom: 64px;
      }
    }
  `]
})
export class ShellComponent {
  readonly appState = inject(AppStateService);
}
