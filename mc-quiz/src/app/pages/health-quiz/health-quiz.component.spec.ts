import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthQuizComponent } from './health-quiz.component';

describe('HealthQuizComponent', () => {
  let component: HealthQuizComponent;
  let fixture: ComponentFixture<HealthQuizComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthQuizComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HealthQuizComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
