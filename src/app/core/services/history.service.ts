import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { HistoryEntry, HistoryState } from '../models/history.model';
import { ResumeAnalysis } from '../models/resume.model';

@Injectable({ providedIn: 'root' })
export class HistoryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.jsonServerUrl}/analyses`;

  private readonly state$ = new BehaviorSubject<HistoryState>({
    isLoading: false,
    entries: [],
    error: null,
    selectedEntry: null,
  });

  readonly state = this.state$.asObservable();
  readonly entries$ = this.state$.pipe(map((s: HistoryState) => s.entries));
  readonly selectedEntry$ = this.state$.pipe(map((s: HistoryState) => s.selectedEntry));

  /** Loads all history entries from json-server */
  loadHistory(): Observable<HistoryEntry[]> {
    this.updateState({ isLoading: true, error: null });
    return this.http.get<HistoryEntry[]>(this.apiUrl).pipe(
      map((entries: HistoryEntry[]) => entries.sort((a: HistoryEntry, b: HistoryEntry) => 
        new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
      )),
      tap((entries: HistoryEntry[]) => this.updateState({ isLoading: false, entries })),
      catchError((error: any) => {
        this.updateState({ isLoading: false, error: error.message });
        throw error;
      })
    );
  }

  /** Saves a new analysis to history */
  saveAnalysis(analysis: ResumeAnalysis): Observable<HistoryEntry> {
    const entry: HistoryEntry = {
      id: analysis.id,
      resumeText: analysis.resumeText,
      resumePreview: analysis.resumeText.substring(0, 200).trim() + '...',
      analyzedAt: analysis.analyzedAt,
      score: analysis.score.overall,
      experienceLevel: analysis.experienceLevel,
      topSkills: analysis.extractedSkills.slice(0, 6),
      suggestedRoles: analysis.suggestedRoles.slice(0, 3),
      analysis,
    };

    return this.http.post<HistoryEntry>(this.apiUrl, entry).pipe(
      tap((saved: HistoryEntry) => {
        const current = this.state$.value.entries;
        this.updateState({ entries: [saved, ...current] });
      })
    );
  }

  /** Deletes a history entry */
  deleteEntry(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const entries = this.state$.value.entries.filter((e: HistoryEntry) => e.id !== id);
        this.updateState({ entries });
      })
    );
  }

  selectEntry(entry: HistoryEntry | null): void {
    this.updateState({ selectedEntry: entry });
  }

  clearAllHistory(): Observable<void[]> {
    const deletes$ = this.state$.value.entries.map(
      (e: HistoryEntry) => this.http.delete<void>(`${this.apiUrl}/${e.id}`)
    );
    return new Observable((subscriber: any) => {
      Promise.all(deletes$.map((d: any) => d.toPromise()))
        .then(() => {
          this.updateState({ entries: [] });
          subscriber.next([]);
          subscriber.complete();
        })
        .catch(err => subscriber.error(err));
    });
  }

  private updateState(partial: Partial<HistoryState>): void {
    this.state$.next({ ...this.state$.value, ...partial });
  }
}
