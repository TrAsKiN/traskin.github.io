import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { Project } from '../../project';

@Component({
  selector: 'tg-project',
  imports: [],
  templateUrl: './project.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project.component.scss',
})
export class ProjectComponent {
  public project = input.required<Project>();
}
