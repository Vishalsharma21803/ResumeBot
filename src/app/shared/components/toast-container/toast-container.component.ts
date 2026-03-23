import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ToastService } from '../../../core/services/toast.service';
import { Toast } from '../../../core/models/ui.model';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let toast of toastService.toasts()"
           [@toastAnimation]
           [class]="'toast toast-' + toast.type">
        <mat-icon class="toast-icon">{{ getIcon(toast.type) }}</mat-icon>
        <div class="toast-content">
          <div class="toast-title">{{ toast.title }}</div>
          <div class="toast-message" *ngIf="toast.message">{{ toast.message }}</div>
        </div>
        <button mat-icon-button class="toast-close" (click)="toastService.dismiss(toast.id)">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 9999;
      max-width: 400px;
    }

    .toast {
      display: flex;
      align-items: flex-start;
      gap: var(--space-md);
      padding: var(--space-md) var(--space-lg);
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      border: 1px solid var(--border-default);
      box-shadow: var(--shadow-card);
      backdrop-filter: blur(10px);
      min-width: 300px;
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(100%);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .toast-icon {
      flex-shrink: 0;
    }

    .toast-success .toast-icon {
      color: var(--color-success);
    }

    .toast-error .toast-icon {
      color: var(--color-error);
    }

    .toast-warning .toast-icon {
      color: var(--color-warning);
    }

    .toast-info .toast-icon {
      color: var(--color-primary);
    }

    .toast-content {
      flex: 1;
    }

    .toast-title {
      font-weight: 600;
      color: var(--text-primary);
      font-size: var(--text-sm);
    }

    .toast-message {
      color: var(--text-secondary);
      font-size: var(--text-xs);
      margin-top: 4px;
    }

    .toast-close {
      flex-shrink: 0;
      width: 32px !important;
      height: 32px !important;
    }

    @media (max-width: 640px) {
      .toast-container {
        width: 100vw;
        max-width: none;
        left: 0;
        right: 0;
        bottom: 20px;
        top: auto;
        padding: 0 var(--space-md);
      }

      .toast {
        min-width: auto;
          width: 100%;
      }
    }
  `],
  animations: [
    trigger('toastAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(100%)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateX(100%)' }))
      ])
    ])
  ]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);

  getIcon(type: Toast['type']): string {
    const icons: Record<Toast['type'], string> = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info'
    };
    return icons[type];
  }
}
