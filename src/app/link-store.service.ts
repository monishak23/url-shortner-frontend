import { Injectable, signal } from '@angular/core';
import { LinkResponse } from './models';

const STORAGE_KEY = 'shortly.links';

@Injectable({ providedIn: 'root' })
export class LinkStore {
  // The backend has no list endpoint, so local storage retains links across visits.
  private readonly linksState = signal<LinkResponse[]>(this.readStoredLinks());
  readonly links = this.linksState.asReadonly();

  add(link: LinkResponse): void {
    const links = [link, ...this.linksState().filter((saved) => saved.shortCode !== link.shortCode)];
    this.linksState.set(links);
    this.persist(links);
  }

  remove(code: string): void {
    const links = this.linksState().filter((link) => link.shortCode !== code);
    this.linksState.set(links);
    this.persist(links);
  }

  private readStoredLinks(): LinkResponse[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) {
        return [];
      }

      const parsed: unknown = JSON.parse(saved);
      if (!Array.isArray(parsed)) {
        console.warn('Saved links are not an array; starting with an empty list.');
        return [];
      }

      const links = parsed.filter(isLinkResponse);
      if (links.length !== parsed.length) {
        console.warn('Some saved links were invalid and have been skipped.');
      }
      return links;
    } catch (error) {
      console.warn('Unable to read saved links; starting with an empty list.', error);
      return [];
    }
  }

  private persist(links: LinkResponse[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
    } catch (error) {
      console.warn('Unable to save links to local storage.', error);
    }
  }
}

function isLinkResponse(value: unknown): value is LinkResponse {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('shortCode' in value) ||
    !('shortUrl' in value) ||
    !('destination' in value) ||
    !('createdAt' in value)
  ) {
    return false;
  }

  return (
    typeof value['shortCode'] === 'string' &&
    typeof value['shortUrl'] === 'string' &&
    typeof value['destination'] === 'string' &&
    typeof value['createdAt'] === 'string'
  );
}
