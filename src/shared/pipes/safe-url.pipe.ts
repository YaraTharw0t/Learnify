import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';

@Pipe({
  name: 'safeUrl',
  standalone: true
})
export class SafeUrlPipe implements PipeTransform {
  private sanitizer = inject(DomSanitizer);

  transform(value: string | undefined): SafeResourceUrl | SafeUrl {
    if (!value) return '';
    
    const lowerValue = value.toLowerCase();
    
    // لو الرابط فيديو أو iframe أو ملف مرفوع، لازم نثق فيه كـ Resource
    if (
      lowerValue.includes('youtube.com') || 
      lowerValue.includes('vimeo.com') || 
      lowerValue.includes('uploads') || 
      lowerValue.includes('learnefy.tech')
    ) {
      return this.sanitizer.bypassSecurityTrustResourceUrl(value);
    }
    
    return this.sanitizer.bypassSecurityTrustUrl(value);
  }
}
