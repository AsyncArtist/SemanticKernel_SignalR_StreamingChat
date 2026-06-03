import { Component, ElementRef, OnInit, ViewChild, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SignalrService } from '../services/signalr.service';
import { ChatService } from '../services/chat.service';
import { ChatMessage } from '../models/chat-message';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
})
export class ChatComponent implements OnInit {
  @ViewChild('chatBox') chatBox!: ElementRef<HTMLDivElement>;
  messages = signal<ChatMessage[]>([]);
  input = '';

  constructor(public signalr: SignalrService, private chat: ChatService) {}

  async ngOnInit() {
    await this.signalr.start();
    this.signalr.chunk$.subscribe(c => this.appendChunk(c));
  }

  private appendChunk(chunk: string) {
    this.messages.update(msgs => {
      const last = msgs[msgs.length - 1];
      if (last?.role === 'assistant' && last.streaming) {
        last.text += chunk;
        return [...msgs];
      }
      return [...msgs, { role: 'assistant', text: chunk, streaming: true }];
    });
    this.scrollToBottom();
  }

  send() {
    const prompt = this.input.trim();
    const id = this.signalr.connectionId();
    if (!prompt || !id) return;

    this.messages.update(msgs => {
      const last = msgs[msgs.length - 1];
      if (last?.streaming) last.streaming = false;
      return [...msgs, { role: 'user', text: prompt }];
    });
    this.input = '';
    this.chat.sendPrompt(prompt, id).subscribe({ error: e => console.error(e) });
    this.scrollToBottom();
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.chatBox?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}