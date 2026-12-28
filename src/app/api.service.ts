import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE } from './api.config';
import { CreateLinkRequest, LinkResponse, StatsResponse } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  createLink(body: CreateLinkRequest) {
    return this.http.post<LinkResponse>(`${API_BASE}/api/links`, body);
  }

  getStats(shortCode: string) {
    return this.http.get<StatsResponse>(
      `${API_BASE}/api/links/${encodeURIComponent(shortCode)}/stats`
    );
  }

  deleteLink(shortCode: string) {
    return this.http.delete<void>(
      `${API_BASE}/api/links/${encodeURIComponent(shortCode)}`
    );
  }
}
