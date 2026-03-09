import { Injectable, signal } from '@angular/core';

export type LoaderType = 'full-screen' | 'api-3d-loader' | 'none';

@Injectable({
    providedIn: 'root'
})
export class LoadingService {
    // We use a signal to hold the loading state, initially 'none'.
    loadingType = signal<LoaderType>('none');

    // When a request starts, we call show() with the type
    show(type: LoaderType) {
        this.loadingType.set(type);
    }

    // When a request finishes, we call hide()
    hide() {
        this.loadingType.set('none');
    }
}
