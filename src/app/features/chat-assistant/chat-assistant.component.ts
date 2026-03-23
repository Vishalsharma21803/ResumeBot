import { Component, inject, signal, ViewChild, ElementRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { GeminiService } from '../../core/services/gemini.service';
import { AppStateService } from '../../core/services/app-state.service';
import { ToastService } from '../../core/services/toast.service';
import { ChatMessage, ChatRequest, ChatSession } from '../../core/models/chat.model';

@Component({
  selector: 'app-chat-assistant',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule
  ],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h1>CareerMentor AI</h1>
        <div class="header-actions">
          <span class="online-indicator">● Online</span>
          <label class="context-toggle">
            <input type="checkbox" [(ngModel)]="resumeContextActive" />
            Resume Context
          </label>
        </div>
      </div>

      <div class="messages-area" #messagesContainer>
        <div *ngFor="let msg of session().messages" [class]="'message message-' + msg.role">
          <div class="message-avatar">
            <mat-icon *ngIf="msg.role === 'assistant'">smart_toy</mat-icon>
            <span *ngIf="msg.role === 'user'">You</span>
          </div>
          <div class="message-content">
            <p>{{ msg.content }}</p>
            <span class="message-time">{{ msg.timestamp | date: 'short' }}</span>
          </div>
        </div>

        <div *ngIf="isTyping()" class="message message-assistant">
          <div class="message-avatar">
            <mat-icon>smart_toy</mat-icon>
          </div>
          <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>

      <div class="chat-footer">
        <div class="input-area">
          <mat-form-field class="full-width">
            <textarea matInput
              [(ngModel)]="currentMessage"
              (keydown.enter)="!$any($event).shiftKey && send()"
              placeholder="Ask me anything about your resume..."
              rows="2"></textarea>
          </mat-form-field>
          <button mat-icon-button [disabled]="!currentMessage || isTyping()" (click)="send()">
            <mat-icon>send</mat-icon>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 128px);
      gap: 0;
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-lg);
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface);
    }

    .chat-header h1 {
      margin: 0;
      font-size: 1.5rem;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: var(--space-lg);
    }

    .online-indicator {
      color: var(--color-success);
      font-weight: 600;
      font-size: var(--text-sm);
    }

    .context-toggle {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: var(--text-sm);
      cursor: pointer;
    }

    .context-toggle input {
      cursor: pointer;
    }

    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-lg);
      display: flex;
      flex-direction: column;
      gap: var(--space-md);
    }

    .message {
      display: flex;
      gap: var(--space-md);
      animation: slideUp 0.3s ease-out;
    }

    .message-user {
      justify-content: flex-end;
    }

    .message-assistant {
      justify-content: flex-start;
    }

    .message-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-weight: 600;
      font-size: 0.75rem;
    }

    .message-assistant .message-avatar {
      background: rgba(99, 102, 241, 0.2);
      color: var(--color-primary);
    }

    .message-user .message-avatar {
      background: var(--color-accent);
      color: white;
    }

    .message-content {
      max-width: 70%;
      padding: var(--space-md) var(--space-lg);
      border-radius: var(--radius-md);
      word-wrap: break-word;
    }

    .message-user .message-content {
      background: var(--color-primary);
      color: white;
    }

    .message-assistant .message-content {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
    }

    .message-content p {
      margin: 0 0 4px 0;
    }

    .message-time {
      font-size: var(--text-xs);
      opacity: 0.7;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
      padding: var(--space-md) var(--space-lg);
    }

    .typing-indicator span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--text-secondary);
      animation: typing 1.4s infinite;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typing {
      0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
      30% { opacity: 1; transform: translateY(-8px); }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .chat-footer {
      padding: var(--space-lg);
      border-top: 1px solid var(--border-subtle);
      background: var(--bg-surface);
    }

    .input-area {
      display: flex;
      gap: var(--space-md);
      align-items: flex-end;
    }

    .full-width {
      width: 100%;
    }

    @media (max-width: 768px) {
      .message-content {
        max-width: 90%;
      }

      .chat-header {
        flex-wrap: wrap;
        gap: var(--space-md);
      }
    }
  `]
})
export class ChatAssistantComponent {
  readonly geminiService = inject(GeminiService);
  readonly appState = inject(AppStateService);
  private readonly toastService = inject(ToastService);

  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  currentMessage = '';
  resumeContextActive = true;
  isTyping = signal(false);
  session = signal<ChatSession>({
    id: `session-${Date.now()}`,
    messages: [],
    hasResumeContext: this.resumeContextActive,
    createdAt: new Date().toISOString(),
    lastMessageAt: new Date().toISOString(),
  });

  constructor() {
    effect(() => {
      // Auto-scroll to bottom when messages change
      setTimeout(() => {
        if (this.messagesContainer?.nativeElement) {
          this.messagesContainer.nativeElement.scrollTop =
            this.messagesContainer.nativeElement.scrollHeight;
        }
      });
    });
  }

  send(): void {
    if (!this.currentMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: this.currentMessage,
      timestamp: new Date().toISOString(),
    };

    this.session.update(s => ({
      ...s as ChatSession,
      messages: [...s.messages, userMessage],
      lastMessageAt: new Date().toISOString(),
    }));

    const messageToSend = this.currentMessage;
    this.currentMessage = '';
    this.isTyping.set(true);

    const conversationHistory: ChatRequest['conversationHistory'] = this.session().messages.map((msg: ChatMessage) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    this.geminiService.sendChatMessage({
      message: messageToSend,
      resumeContext: this.resumeContextActive ? this.appState.resumeText() : undefined,
      conversationHistory
    }).subscribe({
      next: (response: string) => {
        const aiMessage: ChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: response,
          timestamp: new Date().toISOString(),
        };

        this.session.update(s => ({
          ...s,
          messages: [...s.messages, aiMessage],
        }));

        this.isTyping.set(false);
      },
      error: (err: any) => {
        this.isTyping.set(false);
        this.toastService.error('Message failed', err.message || 'Could not send message');
      }
    });
  }
}
