import { Injectable, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SignalrService {
  private hub!: signalR.HubConnection;
  readonly connectionId = signal<string | null>(null);
  readonly connected = signal(false);

  private chunk = new Subject<string>();
  readonly chunk$ = this.chunk.asObservable();

  async start(): Promise<void> {
    this.hub = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5047/ai-hub')
      .withAutomaticReconnect()
      .build();

    this.hub.on('ReceiveMessage', (c: string) => this.chunk.next(c));
    this.hub.onreconnected(id => this.connectionId.set(id ?? null));
    this.hub.onclose(() => this.connected.set(false));

    await this.hub.start();
    this.connectionId.set(this.hub.connectionId);
    this.connected.set(true);
  }
}