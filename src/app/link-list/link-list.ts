import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LinkCard } from '../link-card/link-card';
import { LinkResponse } from '../models';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LinkCard],
  selector: 'app-link-list',
  templateUrl: './link-list.html',
  styleUrl: './link-list.css',
})
export class LinkList {
  readonly links = input.required<LinkResponse[]>();
  readonly remove = output<string>();
}
