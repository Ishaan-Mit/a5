import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobCardComponent } from './mob-card.component';

describe('MobCardComponent', () => {
  let component: MobCardComponent;
  let fixture: ComponentFixture<MobCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MobCardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MobCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
