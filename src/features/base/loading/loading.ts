import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="premium-loader-container" [style.height]="fullScreen ? '100vh' : 'auto'">
      <div class="spinner-rings">
        <div class="ring"></div>
        <div class="ring"></div>
        <div class="ring"></div>
      </div>
      <p class="loading-text">{{ message }}</p>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class LoadingComponent {
  @Input() message: string = 'Loading Excellence...';
  @Input() fullScreen: boolean = false;
}
