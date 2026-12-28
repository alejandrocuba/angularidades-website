import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { YoutubeFacade } from './youtube-facade';

@Component({
  imports: [YoutubeFacade],
  template: ` <app-youtube-facade [videoId]="videoId()" [title]="title()" playLabel="Play" /> `
})
class TestHostComponent {
  readonly videoId = signal('dQw4w9WgXcQ');
  readonly title = signal('Test Episode');
}

describe('YoutubeFacade', () => {
  it('renders maxresdefault thumbnail and resets fallback when videoId changes', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.src).toContain('https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg');

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(img.src).toContain('https://i.ytimg.com/vi/dQw4w9WgXcQ/sddefault.jpg');

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(img.src).toContain('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');

    fixture.componentInstance.videoId.set('jNQXAC9IVRw');
    fixture.detectChanges();
    const updatedImg = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(updatedImg.src).toContain('https://i.ytimg.com/vi/jNQXAC9IVRw/maxresdefault.jpg');
  });

  it('activates iframe on play click for valid videoId and ignores invalid IDs', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector(
      'button.youtube-facade-btn'
    ) as HTMLButtonElement;
    btn.click();
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement | null;
    expect(iframe).not.toBeNull();
    expect(iframe?.src).toContain('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');

    fixture.componentInstance.videoId.set('invalid');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('iframe')).toBeNull();
  });

  it('keeps thumbnail hidden until a valid image (>120px wide) loads', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.classList.contains('opacity-0')).toBe(true);

    Object.defineProperty(img, 'naturalWidth', { configurable: true, value: 120 });
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(img.src).toContain('sddefault.jpg');
    expect(img.classList.contains('opacity-0')).toBe(true);

    Object.defineProperty(img, 'naturalWidth', { configurable: true, value: 640 });
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(img.classList.contains('opacity-100')).toBe(true);
  });
});
