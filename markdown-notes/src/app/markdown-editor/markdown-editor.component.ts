import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import MarkdownIt from 'markdown-it';
// @ts-ignore - No types available for this package
import markdownItKatex from '@neilsustc/markdown-it-katex';

interface CommandOption {
  label: string;
  icon: string;
  action: () => void;
  keywords: string[];
}

@Component({
  selector: 'app-markdown-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './markdown-editor.component.html',
  styleUrls: ['./markdown-editor.component.css']
})
export class MarkdownEditorComponent implements AfterViewInit {
  @ViewChild('editor') editorRef!: ElementRef<HTMLDivElement>;
  @ViewChild('preview') previewRef!: ElementRef<HTMLDivElement>;

  renderedContent: string = '';
  showCommandMenu: boolean = false;
  commandMenuPosition = { top: 0, left: 0 };
  filteredCommands: CommandOption[] = [];
  selectedCommandIndex: number = 0;
  private slashPosition: number = 0;
  private searchTerm: string = '';

  // Theme state
  isDarkTheme: boolean = false;

  // New features
  wordCount: number = 0;
  charCount: number = 0;
  isFullscreen: boolean = false;
  showStats: boolean = true;
  private autoSaveTimer: any;
  private readonly AUTO_SAVE_DELAY = 2000; // 2 seconds

  commands: CommandOption[] = [
    {
      label: 'Heading 1',
      icon: 'H1',
      keywords: ['h1', 'heading', 'title', 'heading1'],
      action: () => this.insertMarkdown('# ', '')
    },
    {
      label: 'Heading 2',
      icon: 'H2',
      keywords: ['h2', 'heading', 'heading2'],
      action: () => this.insertMarkdown('## ', '')
    },
    {
      label: 'Heading 3',
      icon: 'H3',
      keywords: ['h3', 'heading', 'heading3'],
      action: () => this.insertMarkdown('### ', '')
    },
    {
      label: 'Bold',
      icon: 'B',
      keywords: ['bold', 'strong', 'b'],
      action: () => this.insertMarkdown('**', '**')
    },
    {
      label: 'Italic',
      icon: 'I',
      keywords: ['italic', 'i', 'em'],
      action: () => this.insertMarkdown('*', '*')
    },
    {
      label: 'Bullet List',
      icon: '•',
      keywords: ['list', 'bullet', 'ul', 'unordered'],
      action: () => this.insertMarkdown('- ', '')
    },
    {
      label: 'Numbered List',
      icon: '1.',
      keywords: ['numbered', 'list', 'ol', 'ordered'],
      action: () => this.insertMarkdown('1. ', '')
    },
    {
      label: 'Task List',
      icon: '☑',
      keywords: ['task', 'checkbox', 'todo', 'checklist'],
      action: () => this.insertMarkdown('- [ ] ', '')
    },
    {
      label: 'Code Block',
      icon: '</>',
      keywords: ['code', 'block', 'pre', 'codeblock'],
      action: () => this.insertMarkdown('```\n', '\n```')
    },
    {
      label: 'Inline Code',
      icon: '`',
      keywords: ['code', 'inline'],
      action: () => this.insertMarkdown('`', '`')
    },
    {
      label: 'Quote',
      icon: '"',
      keywords: ['quote', 'blockquote', 'cite'],
      action: () => this.insertMarkdown('> ', '')
    },
    {
      label: 'Link',
      icon: '🔗',
      keywords: ['link', 'url', 'href'],
      action: () => this.insertMarkdown('[', '](url)')
    },
    {
      label: 'Table',
      icon: '⊞',
      keywords: ['table', 'grid'],
      action: () => this.insertMarkdown('| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |\n', '')
    },
    {
      label: 'Divider',
      icon: '—',
      keywords: ['divider', 'line', 'separator', 'hr'],
      action: () => this.insertMarkdown('---\n', '')
    },
    {
      label: 'Inline Math',
      icon: '∑',
      keywords: ['math', 'equation', 'formula', 'latex', 'inline'],
      action: () => this.insertMarkdown('$', '$')
    },
    {
      label: 'Block Math',
      icon: '∫',
      keywords: ['math', 'equation', 'formula', 'latex', 'block', 'display'],
      action: () => this.insertMarkdown('$$\n', '\n$$')
    }
  ];

  ngAfterViewInit() {
    this.configureMarked();
    this.setupEditor();
    this.loadThemePreference();
    this.loadSavedContent();
    this.updateStats();
  }

  private md: MarkdownIt | null = null;

  configureMarked() {
    // Initialize markdown-it - exact implementation from vscode-markdown extension
    // https://github.com/yzhang-gh/vscode-markdown/blob/main/src/markdownEngine.ts
    this.md = new MarkdownIt({
      html: true,
      highlight: (str: string, lang?: string) => {
        if (lang && hljs.getLanguage(lang)) {
          try {
            return hljs.highlight(str, { language: lang, ignoreIllegals: true }).value;
          } catch {
            // Ignore errors
          }
        }
        return ''; // Signal to markdown-it itself to handle it
      }
    });

    // Enable math rendering using markdown-it-katex plugin
    // https://github.com/yzhang-gh/vscode-markdown/blob/main/src/markdown-it-plugin-provider.ts
    this.md.use(markdownItKatex, {
      throwOnError: false,
      errorColor: '#cc0000'
    });
  }

  setupEditor() {
    const editor = this.editorRef.nativeElement;

    // Set initial placeholder
    if (!editor.textContent) {
      editor.innerHTML = '<p class="placeholder">Start typing... Use / for commands</p>';
    }

    // Focus on editor
    editor.focus();
  }

  onInput(event: Event) {
    const editor = this.editorRef.nativeElement;
    const text = editor.textContent || '';

    // Remove placeholder if present
    const placeholder = editor.querySelector('.placeholder');
    if (placeholder && text) {
      placeholder.remove();
    }

    // Add placeholder if empty
    if (!text) {
      editor.innerHTML = '<p class="placeholder">Start typing... Use / for commands</p>';
      return;
    }

    this.updateMarkdownPreview(text);
    this.updateStats();
    this.scheduleAutoSave();
  }

  onKeyDown(event: KeyboardEvent) {
    const editor = this.editorRef.nativeElement;
    const selection = window.getSelection();

    if (!selection) return;

    const cursorPosition = this.getCursorPosition();

    // Handle Enter key to insert newline
    if (event.key === 'Enter' && !this.showCommandMenu) {
      event.preventDefault();
      const text = editor.textContent || '';
      const beforeCursor = text.substring(0, cursorPosition);
      const afterCursor = text.substring(cursorPosition);

      editor.textContent = beforeCursor + '\n' + afterCursor;
      this.setCursorPosition(cursorPosition + 1);
      this.updateMarkdownPreview(editor.textContent || '');
      return;
    }

    // Handle Tab key for indentation
    if (event.key === 'Tab') {
      event.preventDefault();
      const text = editor.textContent || '';
      const beforeCursor = text.substring(0, cursorPosition);
      const afterCursor = text.substring(cursorPosition);

      // Insert 2 spaces for indentation
      editor.textContent = beforeCursor + '  ' + afterCursor;
      this.setCursorPosition(cursorPosition + 2);
      this.updateMarkdownPreview(editor.textContent || '');
      return;
    }

    // Check for slash command
    if (event.key === '/') {
      this.slashPosition = cursorPosition;
      this.searchTerm = '';
      setTimeout(() => {
        this.showCommandMenu = true;
        this.filteredCommands = [...this.commands];
        this.selectedCommandIndex = 0;
        this.updateCommandMenuPosition();
      }, 0);
      return;
    }

    // Handle command menu navigation
    if (this.showCommandMenu) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.hideCommandMenu();
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.selectedCommandIndex = (this.selectedCommandIndex + 1) % this.filteredCommands.length;
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.selectedCommandIndex = this.selectedCommandIndex === 0
          ? this.filteredCommands.length - 1
          : this.selectedCommandIndex - 1;
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        this.executeCommand(this.filteredCommands[this.selectedCommandIndex]);
        return;
      }

      if (event.key === 'Backspace' && cursorPosition <= this.slashPosition) {
        this.hideCommandMenu();
        return;
      }

      // Update search term for filtering
      if (event.key.length === 1 || event.key === 'Backspace') {
        setTimeout(() => {
          const currentText = editor.textContent || '';
          this.searchTerm = currentText.substring(this.slashPosition + 1, this.getCursorPosition());
          this.filterCommands(this.searchTerm);
        }, 0);
      }
    }
  }

  filterCommands(searchTerm: string) {
    const search = searchTerm.toLowerCase();
    this.filteredCommands = this.commands.filter(cmd =>
      cmd.label.toLowerCase().includes(search) ||
      cmd.keywords.some(keyword => keyword.includes(search))
    );
    this.selectedCommandIndex = 0;
  }

  executeCommand(command: CommandOption) {
    const editor = this.editorRef.nativeElement;

    // Remove the slash and search term
    const text = editor.textContent || '';
    const beforeSlash = text.substring(0, this.slashPosition);
    const afterSearch = text.substring(this.getCursorPosition());

    editor.textContent = beforeSlash + afterSearch;

    // Set cursor position
    this.setCursorPosition(this.slashPosition);

    // Execute command
    command.action();

    this.hideCommandMenu();

    // Update preview
    this.updateMarkdownPreview(editor.textContent || '');
  }

  hideCommandMenu() {
    this.showCommandMenu = false;
    this.searchTerm = '';
    this.filteredCommands = [];
  }

  insertMarkdown(before: string, after: string) {
    const editor = this.editorRef.nativeElement;
    const selection = window.getSelection();

    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const cursorPosition = this.getCursorPosition();
    const text = editor.textContent || '';

    const beforeText = text.substring(0, cursorPosition);
    const afterText = text.substring(cursorPosition);

    const newText = beforeText + before + after + afterText;
    editor.textContent = newText;

    // Set cursor between before and after
    this.setCursorPosition(cursorPosition + before.length);

    this.updateMarkdownPreview(newText);
  }

  updateCommandMenuPosition() {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    this.commandMenuPosition = {
      top: rect.bottom + window.scrollY + 5,
      left: rect.left + window.scrollX
    };
  }

  getCursorPosition(): number {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return 0;

    const range = selection.getRangeAt(0);
    const preCaretRange = range.cloneRange();
    const editor = this.editorRef.nativeElement;

    preCaretRange.selectNodeContents(editor);
    preCaretRange.setEnd(range.endContainer, range.endOffset);

    return preCaretRange.toString().length;
  }

  setCursorPosition(position: number) {
    const editor = this.editorRef.nativeElement;
    const selection = window.getSelection();
    const range = document.createRange();

    let currentPos = 0;
    let found = false;

    const walker = document.createTreeWalker(
      editor,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    while (node = walker.nextNode()) {
      const nodeLength = node.textContent?.length || 0;
      if (currentPos + nodeLength >= position) {
        range.setStart(node, position - currentPos);
        range.setEnd(node, position - currentPos);
        found = true;
        break;
      }
      currentPos += nodeLength;
    }

    if (!found) {
      range.selectNodeContents(editor);
      range.collapse(false);
    }

    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  updateMarkdownPreview(text: string) {
    try {
      if (!this.md) {
        this.configureMarked();
      }

      // Render markdown with markdown-it-katex
      let html = this.md!.render(text);

      // Post-process: Wrap <p> tags containing katex-display in a div
      // This matches VS Code extension behavior
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;

      // Find all <p> tags that contain span.katex-display
      const paragraphs = tempDiv.querySelectorAll('p');

      paragraphs.forEach((p) => {
        const katexDisplay = p.querySelector('span.katex-display');
        if (katexDisplay) {
          // Replace <p> with just the katex-display span wrapped in a div
          const wrapper = document.createElement('div');
          wrapper.className = 'math-block-wrapper';
          wrapper.appendChild(katexDisplay.cloneNode(true));
          p.replaceWith(wrapper);
        }
      });

      html = tempDiv.innerHTML;

      // Sanitize with KaTeX-specific tags allowed
      this.renderedContent = DOMPurify.sanitize(html, {
        ADD_TAGS: ['annotation', 'semantics', 'math', 'mrow', 'mi', 'mo', 'mn', 'msup', 'msub', 'mfrac', 'mtext', 'msubsup', 'mover', 'munder', 'mtable', 'mtr', 'mtd', 'msqrt', 'mroot', 'mspace', 'mstyle', 'munderover', 'mphantom', 'mpadded'],
        ADD_ATTR: ['xmlns', 'aria-hidden', 'style', 'class', 'width', 'height', 'viewBox', 'preserveAspectRatio', 'data-*']
      });
    } catch (error) {
      console.error('Error parsing markdown:', error);
      this.renderedContent = '';
    }
  }

  selectCommand(index: number) {
    this.selectedCommandIndex = index;
  }

  // Theme toggle
  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    localStorage.setItem('markdown-editor-theme', this.isDarkTheme ? 'dark' : 'light');
  }

  // Export as PDF
  async exportAsPDF() {
    try {
      const previewElement = this.previewRef.nativeElement;
      const markdownBody = (previewElement.querySelector('.markdown-body') || previewElement) as HTMLElement;

      // Create a temporary clone with white background for PDF
      const clone = markdownBody.cloneNode(true) as HTMLElement;
      clone.style.backgroundColor = '#ffffff';
      clone.style.color = '#24292f';
      clone.style.padding = '40px';
      clone.style.maxWidth = '210mm';
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';

      // Temporarily add to DOM for rendering
      document.body.appendChild(clone);

      // Generate canvas from the clone
      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: clone.scrollWidth,
        height: clone.scrollHeight,
        windowWidth: clone.scrollWidth
      });

      // Remove the clone
      document.body.removeChild(clone);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = 210; // A4 width in mm
      const pdfHeight = 297; // A4 height in mm
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      // Add additional pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save('markdown-notes.pdf');
      alert('PDF exported successfully!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF. Please try again.');
    }
  }

    // Export as Word Document (HTML)
  async exportAsWord() {
    try {
      const previewElement = this.previewRef.nativeElement;
      const htmlContent = `
        <!DOCTYPE html>
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <meta charset="utf-8">
          <title>Markdown Notes Export</title>
          <style>
            body {
              font-family: Calibri, Arial, sans-serif;
              line-height: 1.6;
              color: #24292f;
              margin: 40px;
            }
            h1, h2 {
              border-bottom: 1px solid #d0d7de;
              padding-bottom: 0.3em;
            }
            code {
              background-color: rgba(175, 184, 193, 0.2);
              padding: 0.2em 0.4em;
              border-radius: 3px;
              font-family: Consolas, monospace;
            }
            pre {
              background-color: #f6f8fa;
              padding: 16px;
              border: 1px solid #d0d7de;
              border-radius: 6px;
              overflow-x: auto;
            }
            pre code {
              background-color: transparent;
              padding: 0;
            }
            blockquote {
              border-left: 4px solid #d0d7de;
              padding-left: 1em;
              color: #57606a;
              margin: 0 0 16px 0;
            }
            table {
              border-collapse: collapse;
              width: 100%;
              margin-bottom: 16px;
            }
            th, td {
              border: 1px solid #d0d7de;
              padding: 8px 12px;
              text-align: left;
            }
            th {
              background-color: #f6f8fa;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          ${previewElement.innerHTML}
        </body>
        </html>
      `;

      // Create a Blob with the HTML content
      const blob = new Blob([htmlContent], { type: 'application/msword' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'markdown-notes.doc';
      link.click();

      alert('Word document exported successfully!');
    } catch (error) {
      console.error('Error exporting Word:', error);
      alert('Failed to export Word document. Please try again.');
    }
  }

  // Export as Markdown (.md) file
  exportAsMarkdown() {
    try {
      const editor = this.editorRef.nativeElement;
      const markdownContent = editor.textContent || '';

      // Create a Blob with the markdown content
      const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'notes.md';
      link.click();

      // Clean up
      URL.revokeObjectURL(link.href);

      alert('Markdown file exported successfully!');
    } catch (error) {
      console.error('Error exporting Markdown:', error);
      alert('Failed to export Markdown file. Please try again.');
    }
  }

  // Load theme from localStorage on init
  private loadThemePreference() {
    const savedTheme = localStorage.getItem('markdown-editor-theme');
    this.isDarkTheme = savedTheme === 'dark';
  }

  // Auto-save functionality
  private scheduleAutoSave() {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    this.autoSaveTimer = setTimeout(() => {
      this.saveContent();
    }, this.AUTO_SAVE_DELAY);
  }

  private saveContent() {
    const editor = this.editorRef.nativeElement;
    const content = editor.textContent || '';
    localStorage.setItem('markdown-editor-content', content);
  }

  private loadSavedContent() {
    const savedContent = localStorage.getItem('markdown-editor-content');
    if (savedContent) {
      const editor = this.editorRef.nativeElement;
      editor.textContent = savedContent;
      this.updateMarkdownPreview(savedContent);
    }
  }

  // Statistics functionality
  private updateStats() {
    const editor = this.editorRef.nativeElement;
    const text = editor.textContent || '';

    this.charCount = text.length;
    this.wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  }

  toggleStats() {
    this.showStats = !this.showStats;
  }

  // Copy rendered HTML to clipboard
  copyRenderedHTML() {
    try {
      const previewElement = this.previewRef.nativeElement;
      const htmlContent = previewElement.innerHTML;

      navigator.clipboard.writeText(htmlContent).then(() => {
        alert('✅ Rendered HTML copied to clipboard!\n\nYou can paste it now.');
      }).catch(err => {
        // Fallback: show in console and create a textarea
        console.log('RENDERED HTML:', htmlContent);

        const textarea = document.createElement('textarea');
        textarea.value = htmlContent;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);

        alert('✅ Rendered HTML copied to clipboard!\n\nAlso logged to console.');
      });
    } catch (error) {
      console.error('Error copying HTML:', error);
      alert('Failed to copy HTML. Check console for the output.');
    }
  }

  // Fullscreen mode
  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;

    if (this.isFullscreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  // Import markdown file
  importMarkdown() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md,.markdown,.txt';

    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const editor = this.editorRef.nativeElement;
          editor.textContent = content;
          this.updateMarkdownPreview(content);
          this.updateStats();
          this.saveContent();
          alert('Markdown file imported successfully!');
        };
        reader.readAsText(file);
      }
    };

    input.click();
  }

  // Clear all content
  clearContent() {
    if (confirm('Are you sure you want to clear all content? This cannot be undone.')) {
      const editor = this.editorRef.nativeElement;
      editor.textContent = '';
      editor.innerHTML = '<p class="placeholder">Start typing... Use / for commands</p>';
      this.renderedContent = '';
      this.wordCount = 0;
      this.charCount = 0;
      localStorage.removeItem('markdown-editor-content');
    }
  }
}
