import { Injectable, signal } from '@angular/core';

export type LoaderType = 'full-screen' | 'api-3d-loader' | 'none';

@Injectable({
    providedIn: 'root'
})
export class LoadingService {
    // We use a signal to hold the loading state, initially 'none'.
    loadingType = signal<LoaderType>('none');
    
    // Counter to track how many requests or processes want the loader shown
    private loadingCount = 0;

    // When a request starts, we call show() with the type
    show(type: LoaderType) {
        if (type !== 'none') {
            this.loadingCount++;
            this.loadingType.set(type);
        }
    }

    // When a request finishes, we call hide()
    hide() {
        if (this.loadingCount > 0) {
            this.loadingCount--;
        }
        
        // Only hide if there are no more active loading processes
        if (this.loadingCount === 0) {
            this.loadingType.set('none');
        }
    }

    // Force hide everything (for emergencies or route changes if needed)
    reset() {
        this.loadingCount = 0;
        this.loadingType.set('none');
    }
}
