import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loader.html',
  styleUrl: './loader.scss'
})
export class LoaderComponent {
  /**
   * If true, shows the loader in a full-screen fixed container.
   * If false, shows it as an inline flex container.
   */
  @Input() isGlobal: boolean = false;
}
