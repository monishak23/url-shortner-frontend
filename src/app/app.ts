import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LinkForm } from './link-form/link-form';
import { LinkList } from './link-list/link-list';
import { LinkStore } from './link-store.service';
import { LinkResponse } from './models';

@Component({
  imports: [LinkForm, LinkList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly linkStore = inject(LinkStore);
  protected readonly links = this.linkStore.links;

  protected saveLink(link: LinkResponse): void {
    this.linkStore.add(link);
  }

  protected removeLink(code: string): void {
    this.linkStore.remove(code);
  }
}
