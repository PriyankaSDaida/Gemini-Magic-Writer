# Gemini Magic Writer

Gemini Magic Writer is a distraction-free, AI-powered writing application designed to be a true thought partner. Unlike standard chat interfaces, this app integrates Google's Gemini models directly into the writing workflow, allowing for proactive suggestions, inline editing, and intelligent drafting.

## Features

- **Distraction-Free Editor**: A clean, minimal interface focused on writing.
- **Magic Drafting**: Use **Gemini 3 Pro** to generate high-quality first drafts based on prompts and file attachments (images, PDFs, text).
- **Inline Refinement**: Select any text to rephrase, shorten, or change the tone using **Gemini 2.5 Flash**.
- **Proactive Suggestions**: The app quietly analyzes your text in the background using **Gemini Flash-Lite** and offers suggestions for grammar, clarity, and tone without interrupting your flow.
- **Version History**: Save snapshots of your work and restore previous versions easily.
- **Contextual Awareness**: The AI understands the surrounding context of your document to provide relevant edits.

## How to Use

1.  **Start a Draft**: Click "New Draft" to open the creation modal. Enter a prompt and optionally attach files for context.
2.  **Write**: Type freely in the main editor.
3.  **Edit**: Select any text to bring up the floating toolbar. Quick actions (Rephrase, Shorten) or custom instructions let you iterate fast.
4.  **Review**: Check the sidebar for proactive suggestions. Click "Apply" to accept them or "Dismiss" to ignore.
5.  **Save**: Use the "Save" button or "History" menu to manage document versions.

## Tech Stack

-   **Frontend**: React, Tailwind CSS, Lucide Icons
-   **AI**: Google GenAI SDK (`@google/genai`)
-   **Models Used**:
    -   `gemini-3-pro-preview`: For complex reasoning and drafting.
    -   `gemini-2.5-flash`: For fast, interactive edits.
    -   `gemini-flash-lite-latest`: For high-volume, background analysis.

## API Key

This application requires a Google Gemini API key available in the environment as `process.env.API_KEY`.
