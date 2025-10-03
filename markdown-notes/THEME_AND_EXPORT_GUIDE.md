# Theme & Export Features - Complete Guide

## 🎉 New Features Added!

### 1. **Light & Dark Theme Toggle** 🌙☀️
Switch between beautiful light and dark themes with a single click!

### 2. **PDF Export** 📄
Export your rendered markdown notes as a PDF document.

### 3. **Word Export** 📝
Export your rendered markdown notes as a Word document (.doc).

---

## How to Use

### Theme Switching

**Location:** Top toolbar, left side

**Button:** 🌙 Dark / ☀️ Light

**How it works:**
1. Click the theme button in the toolbar
2. The entire interface switches between light and dark mode
3. Your preference is saved in browser's localStorage
4. The theme persists across sessions!

**Light Theme:**
- White backgrounds
- Dark text (#24292f)
- Subtle gray borders
- Perfect for daytime use

**Dark Theme:**
- Dark gray/black backgrounds (#0d1117)
- Light text (#c9d1d9)
- GitHub-inspired dark colors
- Easy on the eyes at night

---

### Export as PDF

**Button:** 📄 PDF

**Steps:**
1. Write your markdown notes
2. Click the "📄 PDF" button in the toolbar
3. Wait for the export to process (may take a few seconds)
4. Your browser will download `markdown-notes.pdf`

**What's included:**
- Fully formatted markdown with styling
- Code blocks with syntax highlighting
- Tables, lists, and all formatting
- Captures the current theme (light/dark)

**Technical details:**
- Uses html2canvas to capture the preview
- Creates a multi-page PDF if content is long
- High-quality output (2x scale)
- A4 format

---

### Export as Word

**Button:** 📝 Word

**Steps:**
1. Write your markdown notes
2. Click the "📝 Word" button in the toolbar
3. Your browser will download `markdown-notes.doc`

**What's included:**
- HTML-formatted content
- Headings, lists, code blocks
- Tables with proper formatting
- Can be opened in Microsoft Word, Google Docs, LibreOffice

**Format:**
- Exports as .doc (HTML-based)
- Compatible with most word processors
- Maintains basic styling and structure

---

## Visual Guide

### Toolbar Layout

```
┌─────────────────────────────────────────────────────┐
│ 📝 Markdown Notes  |  🌙 Dark | 📄 PDF | 📝 Word   │
└─────────────────────────────────────────────────────┘
```

**Left Side:** App title  
**Right Side:** Theme toggle and export buttons

---

## Theme Colors Reference

### Light Theme
- **Background:** #ffffff (white)
- **Text:** #24292f (dark gray)
- **Borders:** #d0d7de (light gray)
- **Code blocks:** #f6f8fa (very light gray)
- **Links:** #0969da (blue)

### Dark Theme
- **Background:** #0d1117 (very dark gray)
- **Text:** #c9d1d9 (light gray)
- **Borders:** #30363d (medium gray)
- **Code blocks:** #161b22 (dark gray)
- **Links:** #58a6ff (bright blue)

---

## Tips & Tricks

### 1. **Theme Persistence**
Your theme choice is automatically saved. When you return to the app, your preferred theme will be loaded.

### 2. **Export Before Formatting**
If you're exporting for a specific purpose:
- **PDF**: Best for sharing or printing. Captures exact appearance.
- **Word**: Best for further editing or collaboration.

### 3. **Dark Theme for Code**
Dark theme is especially useful when working with lots of code blocks - syntax highlighting looks great!

### 4. **Multi-page PDFs**
Long documents automatically split across multiple PDF pages. No content is cut off!

### 5. **Responsive Design**
All features work on mobile devices too! The toolbar adapts to smaller screens.

---

## Keyboard Shortcuts (Reminder)

- **Enter** - New line
- **Tab** - Indent (2 spaces)
- **/** - Open command menu
- **↑ ↓** - Navigate commands
- **Esc** - Close command menu

---

## Browser Compatibility

### Theme Switching
✅ All modern browsers (Chrome, Firefox, Safari, Edge)

### PDF Export
✅ Chrome, Firefox, Safari, Edge (requires JavaScript enabled)

### Word Export
✅ All modern browsers  
✅ Can open in: MS Word, Google Docs, LibreOffice, Pages

---

## Examples to Try

### Example 1: Create & Export a Document
1. Write some notes with headings, lists, and code
2. Toggle to dark theme to see how it looks
3. Export as PDF to save it
4. Toggle back to light theme
5. Export as Word to edit later

### Example 2: Code Documentation
1. Write API documentation with code examples
2. Use dark theme for better code visibility
3. Export as PDF for sharing with team
4. Theme preference persists for next time!

---

## Your App is Ready! 🚀

**URL:** http://localhost:4202/

Try it now:
1. Click the 🌙 button to see dark theme
2. Write some markdown
3. Click 📄 PDF to export
4. Click 📝 Word to get an editable version

Enjoy your feature-rich markdown editor! 🎨📝
