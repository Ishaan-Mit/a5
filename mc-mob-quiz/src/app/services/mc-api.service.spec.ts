import { TestBed } from '@angular/core/testing';

import { McApiService } from './mc-api.service';

describe('McApiService', () => {
  let service: McApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(McApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
