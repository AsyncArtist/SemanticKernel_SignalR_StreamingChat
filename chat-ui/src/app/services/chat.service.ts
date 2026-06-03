import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ChatService {
  constructor(private http: HttpClient) {}

  sendPrompt(prompt: string, connectionId: string) {
    return this.http.post('http://localhost:5047/chat',
      { prompt, connectionId }, { responseType: 'text' });
  }
}