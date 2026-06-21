import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { MinimalRepository } from '../../repository';

@Component({
  selector: 'tg-repository',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './repository.component.html',
})
export class RepositoryComponent {
  public repository = input.required<MinimalRepository>();
  public archived = input<boolean>(false);
}
