import { isPlatformBrowser } from '@angular/common';
import { ElementRef, inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AnimationService {
  private platformId = inject(PLATFORM_ID);

  replayShake(el: ElementRef) {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const inputs = el.nativeElement
          .querySelectorAll('.is-invalid-input');
        inputs.forEach((input: HTMLElement) => {
          input.classList.remove('is-invalid-input');
          setTimeout(() => input.classList.add('is-invalid-input'), 10);
        });
      }, 0);
    }
  }
}
