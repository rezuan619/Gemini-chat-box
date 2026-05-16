import { marked } from 'marked';
import hljs from 'highlight.js';

marked.setOptions({
  breaks: true,
  gfm: true,
});

const renderer = new marked.Renderer();

// Override code renderer for custom code blocks
((renderer as unknown) as Record<string, unknown>).code = function({ text, lang }: { text: string; lang?: string }): string {
  const language = lang || 'plaintext';
  const validLang = language && hljs.getLanguage(language) ? language : 'plaintext';
  const code = text;
  const highlighted = validLang !== 'plaintext'
    ? hljs.highlight(code, { language: validLang }).value
    : code;

  return `<div class="code-block-wrapper">
    <div class="code-block-header">
      <span class="code-language">${validLang}</span>
      <button class="code-copy-btn" data-code="${encodeURIComponent(code)}">Copy</button>
    </div>
    <pre class="code-block-body"><code class="hljs language-${validLang}">${highlighted}</code></pre>
  </div>`;
};

// Override inline code renderer
((renderer as unknown) as Record<string, unknown>).codespan = function({ text }: { text: string }): string {
  return `<code class="inline-code">${text}</code>`;
};

marked.use({ renderer });

export function renderMarkdown(text: string): string {
  return marked.parse(text) as string;
}

export function extractTextFromMarkdown(text: string): string {
  const temp = document.createElement('div');
  temp.innerHTML = renderMarkdown(text);
  return temp.textContent || '';
}
