import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class McApiService {
  private base = "https://api.astroworldmc.com";
  private cache = new Map<string, any[]>();

  constructor(private http: HttpClient) { }

  async list(resource: string, params: Record<string, string> = {}): Promise<any[]> {
    const qs = new URLSearchParams(params).toString();
    const key = `${resource}?${qs}`;
    if (!this.cache.clear.has(key)) {
      const res: any = await firstValueFrom(
        this.http.get(`${this.base}/${resource}?${qs}`)
      );
      this.cache.set(key, res.data)
    }
    return this.cache.get(key)!;
  }
}
