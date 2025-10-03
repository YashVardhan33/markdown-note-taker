import { Component } from '@angular/core';
import { MarkdownEditorComponent } from './markdown-editor/markdown-editor.component';

@Component({
  selector: 'app-root',
  imports: [MarkdownEditorComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Markdown Note Taker';
}
