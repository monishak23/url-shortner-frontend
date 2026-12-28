import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription, catchError, map, of, switchMap, takeWhile, timer } from 'rxjs';
import { ApiService } from '../api.service';
import { LinkResponse, StatsResponse } from '../models';

type StatsPollResult =
  | { kind: 'success'; stats: StatsResponse }
  | { kind: 'error'; error: HttpErrorResponse }
  | { kind: 'not-found' };

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  selector: 'app-link-card',
  templateUrl: './link-card.html',
  styleUrl: './link-card.css',
})
export class LinkCard implements OnInit {
  readonly link = input.required<LinkResponse>();
  readonly deleted = output<string>();

  protected readonly stats = signal<StatsResponse | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly isOffline = signal(false);
  protected readonly noLongerExists = signal(false);
  protected readonly copied = signal(false);
  protected readonly copyError = signal('');
  protected readonly confirmingDelete = signal(false);
  protected readonly isDeleting = signal(false);
  protected readonly deleteError = signal('');
  protected readonly maxReferrerClicks = computed(() =>
    Math.max(0, ...(this.stats()?.topReferrers.map(({ clicks }) => clicks) ?? [])),
  );

  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);
  private copyTimer: Subscription | undefined;

  ngOnInit(): void {
    this.startStatsPolling();
  }

  protected referrerWidth(clicks: number): number {
    const largest = this.maxReferrerClicks();
    return largest === 0 ? 0 : (clicks / largest) * 100;
  }

  protected async copyShortUrl(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.link().shortUrl);
      this.copied.set(true);
      this.copyError.set('');
    } catch {
      this.copied.set(false);
      this.copyError.set("Couldn't copy. You can copy the link manually.");
    }

    this.copyTimer?.unsubscribe();
    this.copyTimer = timer(2000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.copied.set(false);
        this.copyError.set('');
      });
  }

  protected toggleDeleteConfirmation(): void {
    if (this.isDeleting()) {
      return;
    }
    this.deleteError.set('');
    this.confirmingDelete.update((confirming) => !confirming);
  }

  protected cancelDelete(): void {
    this.confirmingDelete.set(false);
    this.deleteError.set('');
  }

  protected deleteLink(): void {
    if (!this.confirmingDelete() || this.isDeleting()) {
      return;
    }

    this.isDeleting.set(true);
    this.deleteError.set('');
    this.api
      .deleteLink(this.link().shortCode)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.deleted.emit(this.link().shortCode),
        error: (error: HttpErrorResponse) => {
          this.isDeleting.set(false);
          if (error.status === 404) {
            this.deleted.emit(this.link().shortCode);
          } else if (error.status === 0) {
            this.deleteError.set("Can't reach the server. Is the backend running?");
          } else {
            this.deleteError.set("Couldn't delete this link. Please try again.");
          }
        },
      });
  }

  protected removeMissingLink(): void {
    this.deleted.emit(this.link().shortCode);
  }

  private startStatsPolling(): void {
    // switchMap cancels a slow previous poll so requests never stack up or overwrite newer stats.
    const polling: Observable<StatsPollResult> = timer(0, 5000).pipe(
      switchMap(() =>
        this.api.getStats(this.link().shortCode).pipe(
          map((stats): StatsPollResult => ({ kind: 'success', stats })),
          catchError((error: HttpErrorResponse) =>
            of<StatsPollResult>(error.status === 404 ? { kind: 'not-found' } : { kind: 'error', error }),
          ),
        ),
      ),
      takeWhile((result) => result.kind !== 'not-found', true),
      takeUntilDestroyed(this.destroyRef),
    );

    polling.subscribe((result) => {
      this.isLoading.set(false);
      if (result.kind === 'success') {
        this.stats.set(result.stats);
        this.isOffline.set(false);
      } else if (result.kind === 'not-found') {
        this.noLongerExists.set(true);
        this.isOffline.set(false);
      } else {
        this.isOffline.set(true);
      }
    });
  }
}
