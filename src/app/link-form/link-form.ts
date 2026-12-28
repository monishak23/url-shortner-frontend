import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, map, takeWhile, timer } from 'rxjs';
import { ApiService } from '../api.service';
import { CreateLinkRequest, LinkResponse } from '../models';

type FieldErrors = {
  destination?: string;
  customCode?: string;
};

// OnPush keeps updates scoped to the signals changed by input and request events.
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-link-form',
  templateUrl: './link-form.html',
  styleUrl: './link-form.css',
})
export class LinkForm {
  readonly created = output<LinkResponse>();

  protected readonly destination = signal('');
  protected readonly customCode = signal('');
  protected readonly fieldErrors = signal<FieldErrors>({});
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly retrySeconds = signal<number | null>(null);
  protected readonly retryMessage = computed(() => {
    const remaining = this.retrySeconds();
    return remaining === null
      ? ''
      : `Too many links created. Try again in ${remaining} seconds.`;
  });
  protected readonly isSubmitDisabled = computed(() => {
    const remaining = this.retrySeconds();
    return this.isSubmitting() || (remaining !== null && remaining > 0);
  });

  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);
  private successMessageTimer: Subscription | undefined;

  protected onDestinationInput(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.destination.set(event.target.value);
      this.clearFeedback();
      this.fieldErrors.update(({ customCode }) => ({ customCode }));
    }
  }

  protected onCustomCodeInput(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.customCode.set(event.target.value);
      this.clearFeedback();
      this.fieldErrors.update(({ destination }) => ({ destination }));
    }
  }

  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    if (this.isSubmitDisabled()) {
      return;
    }

    const destination = this.destination();
    const customCode = this.customCode();
    const errors: FieldErrors = {};

    if (destination.trim().length === 0) {
      errors.destination = 'Enter a destination URL.';
    } else if (destination.length > 2048) {
      errors.destination = 'The destination URL must be 2048 characters or fewer.';
    }

    if (customCode !== '' && !/^[a-zA-Z0-9_-]{3,32}$/.test(customCode)) {
      errors.customCode = 'Use 3–32 letters, numbers, hyphens, or underscores.';
    }

    this.fieldErrors.set(errors);
    this.errorMessage.set('');
    this.successMessage.set('');
    if (Object.keys(errors).length > 0) {
      return;
    }

    const body: CreateLinkRequest = customCode
      ? { destination: destination.trim(), customCode }
      : { destination: destination.trim() };

    this.isSubmitting.set(true);
    this.api
      .createLink(body)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (link) => {
          this.isSubmitting.set(false);
          this.destination.set('');
          this.customCode.set('');
          this.fieldErrors.set({});
          this.successMessage.set('Short link created successfully.');
          this.created.emit(link);
          this.successMessageTimer?.unsubscribe();
          this.successMessageTimer = timer(2500)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.successMessage.set(''));
        },
        error: (error: HttpErrorResponse) => {
          this.isSubmitting.set(false);
          this.handleCreateError(error);
        },
      });
  }

  private handleCreateError(error: HttpErrorResponse): void {
    if (error.status === 429) {
      const header = error.headers.get('Retry-After');
      const parsed = header?.trim() ? Number(header) : Number.NaN;
      const seconds = Number.isFinite(parsed) && parsed >= 0 ? Math.ceil(parsed) : 60;
      this.startRetryCountdown(seconds);
      return;
    }

    if (error.status === 0) {
      this.errorMessage.set("Can't reach the server. Is the backend running?");
    } else if (error.status === 500) {
      this.errorMessage.set(
        "Couldn't create the link. Check that the URL starts with http:// or https://, and that the custom code isn't already taken.",
      );
    } else if (error.status === 400) {
      this.errorMessage.set('Please check the destination URL and custom code and try again.');
    } else {
      this.errorMessage.set("Couldn't create the link. Please try again.");
    }
  }

  private startRetryCountdown(seconds: number): void {
    this.retrySeconds.set(seconds);
    timer(0, 1000)
      .pipe(
        map((elapsed) => seconds - elapsed),
        takeWhile((remaining) => remaining > 0, true),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((remaining) => this.retrySeconds.set(Math.max(0, remaining)));
  }

  private clearFeedback(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
