import { Component, OnInit, HostListener, signal, computed } from '@angular/core';
import { McApiService } from '../../services/mc-api.service';

interface Card {
  name: string;
  category: string;
  station: string;
  output: string;
  grid: string[][];
  fallbackList: string[];
}

@Component({
  selector: 'app-flashcards',
  templateUrl: './flashcards.component.html',
  styleUrl: './flashcards.component.css'
})

export class FlashcardsComponent implements OnInit {
  categories = ['tool', 'weapon', 'armor', 'food', 'redstone', 'transportation', 'block'];
  category = signal('tool');

  cards = signal<Card[]>([]);
  index = signal(0);
  flipped = signal(false);
  loading = signal(true);
  error = signal('');
  gotIt = signal(0);
  learning = signal(0);
  announcement = signal('');

  current = computed(() => this.cards()[this.index()] ?? null);
  finished = computed(() => this.cards().length > 0 && this.index() >= this.cards().length);

  constructor(private api: McApiService) {}

  ngOnInit() { this.load(); }

  async setCategory(c: string) {
    this.category.set(c);
    await this.load();
  }

  async load() {
    this.loading.set(true);
    this.error.set('');
    try {
      const items = await this.api.list('api/v1/items', { category: this.category() });
      console.log('first item (check recipe shape):', items[0]);

      const built = items
        .filter((i: any) => i.craftingRecipe)
        .map((i: any) => this.toCard(i));

      this.cards.set(this.shuffle(built));
      this.index.set(0);
      this.flipped.set(false);
      this.gotIt.set(0);
      this.learning.set(0);
      if (built.length === 0) this.error.set('No craftable items in this category.');
    } catch (e) {
      console.error('Item load failed:', e);
      this.error.set('Could not load items. Check your connection and refresh.');
    } finally {
      this.loading.set(false);
    }
  }

  // handles pattern as strings or arrays, ingredients as object or array
  private toCard(item: any): Card {
    const r = item.craftingRecipe;
    const legend = new Map<string, string>();

    if (Array.isArray(r.ingredients)) {
      for (const ing of r.ingredients) {
        if (typeof ing === 'string') continue;
        const key = ing.symbol ?? ing.key ?? ing.char;
        const val = ing.item ?? ing.name;
        if (key && val) legend.set(String(key), String(val));
      }
    } else if (r.ingredients && typeof r.ingredients === 'object') {
      for (const [k, v] of Object.entries(r.ingredients)) legend.set(k, String(v));
    }

    const resolve = (cell: any): string => {
      const s = String(cell ?? '').trim();
      if (!s || s === '.' || s === '_') return '';
      return legend.get(s) ?? s;
    };

    let grid: string[][] = [];
    if (Array.isArray(r.pattern)) {
      grid = r.pattern.map((row: any) =>
        (Array.isArray(row) ? row : String(row).split('')).map(resolve)
      );
    }

    const fallbackList = Array.isArray(r.ingredients)
      ? r.ingredients.map((i: any) => (typeof i === 'string' ? i : i.item ?? i.name ?? JSON.stringify(i)))
      : [...legend.values()];

    return {
      name: item.name,
      category: item.category,
      station: r.station ?? 'Crafting Table',
      output: r.output != null ? String(r.output) : '1',
      grid,
      fallbackList,
    };
  }

  private shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  flip() {
    if (this.finished() || !this.current()) return;
    this.flipped.update(f => !f);
    const c = this.current()!;
    this.announcement.set(this.flipped() ? `Recipe for ${c.name} shown.` : `${c.name}. Front of card.`);
  }

  mark(knewIt: boolean) {
    if (!this.flipped()) return;
    (knewIt ? this.gotIt : this.learning).update(n => n + 1);
    this.next();
  }

  next() {
    this.flipped.set(false);
    this.index.update(i => i + 1);
    const c = this.current();
    this.announcement.set(c ? `Next card: ${c.name}` : `Done. You knew ${this.gotIt()} of ${this.cards().length}.`);
  }

  restart() {
    this.cards.set(this.shuffle(this.cards()));
    this.index.set(0);
    this.flipped.set(false);
    this.gotIt.set(0);
    this.learning.set(0);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'SELECT' || tag === 'INPUT') return;
    if (e.key === 'ArrowRight' && this.flipped()) this.mark(true);
    if (e.key === 'ArrowLeft' && this.flipped()) this.mark(false);
  }
}