import { Component, HostListener, OnInit, signal, effect, viewChild, ElementRef } from '@angular/core';
import { McApiService } from '../../services/mc-api.service';

interface Mob { name: string; id: string; type: string; hp: number; }

@Component({
  selector: 'app-higher-lower',
  templateUrl: './higher-lower.component.html',
  styleUrl: './higher-lower.component.css',
})
export class HigherLowerComponent implements OnInit {
  private mobs: Mob[] = [];

  left = signal<Mob | null>(null);
  right = signal<Mob | null>(null);
  score = signal(0);
  best = signal(0);
  loading = signal(true);
  error = signal('');
  revealed = signal(false);
  gameOver = signal(false);
  pickedCorrect = signal<boolean | null>(null);
  winnerSide = signal<'left' | 'right' | null>(null);
  announcement = signal('');
  playAgainBtn = viewChild<ElementRef<HTMLButtonElement>>('playAgain');

  constructor(private api: McApiService) {
    effect(() => {
      this.playAgainBtn()?.nativeElement.focus();
    });
  }
  async ngOnInit() {
    try {
      const data = await this.api.list('api/v1/mobs');
      this.mobs = data
        .filter((m: any) => m.hp != null && Number.isFinite(Number(m.hp)))
        .map((m: any) => ({
          name: m.name,
          id: m.id,
          type: m.type,
          hp: Number(m.hp),
        }));
      this.best.set(Number(localStorage.getItem('hl-best') ?? 0));
      this.start();
    } catch (e) {
      console.error('Mob load failed:', e);
      this.error.set('Could not load mobs. Check your connection and refresh.');
    } finally {
      this.loading.set(false);
    }
  }

  start() {
    const first = this.random(this.mobs);
    this.left.set(first);
    this.right.set(this.challengerFor(first));
    this.score.set(0);
    this.revealed.set(false);
    this.gameOver.set(false);
    this.pickedCorrect.set(null);
    this.winnerSide.set(null);
    this.announcement.set('New game. Which mob has more health?');
  }

  private random<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  private challengerFor(current: Mob): Mob {
    return this.random(this.mobs.filter(m => m.hp !== current.hp));
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') this.guess('left');
    if (e.key === 'ArrowRight') this.guess('right');
  }

  guess(side: 'left' | 'right') {
    if (this.revealed() || this.gameOver() || !this.left() || !this.right()) return;

    const l = this.left()!;
    const r = this.right()!;
    const winning: 'left' | 'right' = l.hp > r.hp ? 'left' : 'right';
    const correct = side === winning;

    this.winnerSide.set(winning);
    this.revealed.set(true);
    this.pickedCorrect.set(correct);

    if (correct) {
      this.score.update(s => s + 1);
      this.announcement.set(`Correct! ${l.name} has ${l.hp} HP, ${r.name} has ${r.hp} HP.`);
      setTimeout(() => {
        this.left.set(r);                       // most recent mob stays
        this.right.set(this.challengerFor(r));  // new challenger
        this.revealed.set(false);
        this.pickedCorrect.set(null);
        this.winnerSide.set(null);
      }, 1800);
    } else {
      this.gameOver.set(true);
      this.announcement.set(
        `Wrong. ${l.name} has ${l.hp} HP, ${r.name} has ${r.hp} HP. Final score ${this.score()}.`
      );
      if (this.score() > this.best()) {
        this.best.set(this.score());
        localStorage.setItem('hl-best', String(this.score()));
      }
    }
  }
}