import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SmileAnalysis {
  id: number;
  score: number;
  happy_percentage: number;
  image: string;
  created_at: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data: SmileAnalysis;
}

export interface HistoryResponse {
  success: boolean;
  data: SmileAnalysis[];
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private http = inject(HttpClient);

  uploadImage(formData: FormData): Observable<UploadResponse> {
    return this.http.post<UploadResponse>(`${environment.apiBaseUrl}/api/upload/`, formData);
  }

  getHistory(): Observable<HistoryResponse> {
    return this.http.get<HistoryResponse>(`${environment.apiBaseUrl}/api/history`);
  }
}
