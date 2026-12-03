import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Toast } from './core/stores';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  protected toast = inject(Toast);
  private router = inject(Router);

  constructor() {
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => {
      // Bildschirmleser: nach einem Wechsel im Panel auf dessen Überschrift (ausser beim ersten Laden)
      if (e.id > 1) queueMicrotask(() => (document.querySelector('.panel-inhalt h1') as HTMLElement | null)?.focus?.({ preventScroll: true }));
    });
  }
}
