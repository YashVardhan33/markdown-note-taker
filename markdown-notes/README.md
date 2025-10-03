# Markdown Note Taker# MarkdownNotes



A beautiful, real-time markdown note-taking web application built with Angular 19. This app provides a seamless writing experience with live markdown rendering and Notion-like slash commands.This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.15.



## Features## Development server



✨ **Live Markdown Preview** - See your formatted notes as you type, no syntax clutter  To start a local development server, run:

⚡ **Slash Commands** - Type `/` to access quick formatting options (just like Notion)  

🎨 **Beautiful Styling** - Clean, professional markdown rendering  ```bash

📝 **Split View** - Side-by-side editor and preview panels  ng serve

🎯 **Rich Formatting** - Support for headings, lists, code blocks, quotes, and more```



## Available CommandsOnce the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.



Type `/` in the editor to bring up the command menu:## Code scaffolding



- **H1, H2, H3** - Heading levelsAngular CLI includes powerful code scaffolding tools. To generate a new component, run:

- **Bold** - Bold text formatting

- **Italic** - Italic text formatting```bash

- **Bullet List** - Unordered listng generate component component-name

- **Numbered List** - Ordered list```

- **Code Block** - Multi-line code block

- **Inline Code** - Single line codeFor a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

- **Quote** - Blockquote

- **Link** - Insert hyperlink```bash

- **Divider** - Horizontal ruleng generate --help

```

## Getting Started

## Building

### Prerequisites

To build the project run:

- Node.js (v18 or higher)

- Angular CLI 19```bash

- npm or yarnng build

```

### Installation

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

1. Clone or navigate to the project directory:

   ```bash## Running unit tests

   cd markdown-notes

   ```To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:



2. Install dependencies:```bash

   ```bashng test

   npm install```

   ```

## Running end-to-end tests

3. Start the development server:

   ```bashFor end-to-end (e2e) testing, run:

   npm start

   ``````bash

   orng e2e

   ```bash```

   ng serve

   ```Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.



4. Open your browser and navigate to:## Additional Resources

   ```

   http://localhost:4200For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

   ```

## Usage

1. **Start Typing** - Just click in the editor and start writing
2. **Use Slash Commands** - Type `/` to bring up the command menu
3. **Navigate Commands** - Use arrow keys (↑/↓) or mouse to select
4. **Execute Command** - Press Enter or click to insert the markdown element
5. **Watch the Magic** - Your formatted text appears instantly in the preview panel

## Keyboard Shortcuts

- `/` - Open command menu
- `↑` `↓` - Navigate command menu
- `Enter` - Select command
- `Esc` - Close command menu

## Technology Stack

- **Angular 19** - Latest Angular framework
- **Marked** - Fast markdown parser
- **DOMPurify** - XSS sanitization
- **TypeScript** - Type-safe development
- **CSS3** - Modern styling

## Project Structure

```
markdown-notes/
├── src/
│   ├── app/
│   │   ├── markdown-editor/
│   │   │   ├── markdown-editor.component.ts
│   │   │   ├── markdown-editor.component.html
│   │   │   └── markdown-editor.component.css
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   └── app.config.ts
│   ├── styles.css
│   └── index.html
└── package.json
```

## Customization

### Styling

Edit `src/app/markdown-editor/markdown-editor.component.css` to customize:
- Colors and themes
- Font families and sizes
- Layout and spacing
- Command menu appearance

### Commands

Add new commands in `src/app/markdown-editor/markdown-editor.component.ts`:

```typescript
{
  label: 'Your Command',
  icon: '🎯',
  keywords: ['keyword1', 'keyword2'],
  action: () => this.insertMarkdown('**', '**')
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Inspired by Notion's clean interface
- Built with Angular 19's latest features
- Powered by the amazing Marked library

---

**Happy Note-Taking! 📝**
