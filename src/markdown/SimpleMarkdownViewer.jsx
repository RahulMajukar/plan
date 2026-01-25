// SimpleMarkdownViewer.jsx
import React, { useRef } from 'react';
import { 
  Printer, 
  FileText, 
  Download,
  ChevronDown,
  Type
} from 'lucide-react';

const SimpleMarkdownViewer = ({ content = '' }) => {
  const [showCheatsheet, setShowCheatsheet] = React.useState(false);
  const printRef = useRef(null);

  // Simple markdown parser
  const parseMarkdown = (text) => {
    let html = text
      // Headers
      .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold mt-6 mb-4 pb-2 border-b">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-bold mt-5 mb-3 pb-2 border-b">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-xl font-bold mt-4 mb-2">$1</h3>')
      .replace(/^#### (.*$)/gm, '<h4 class="text-lg font-bold mt-3 mb-2">$1</h4>')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      .replace(/__(.*?)__/g, '<strong class="font-bold">$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/_(.*?)_/g, '<em class="italic">$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">$1</a>')
      // Images
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-4 border border-gray-200" />')
      // Code blocks
      .replace(/```([\s\S]*?)```/g, '<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-4"><code>$1</code></pre>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
      // Blockquotes
      .replace(/^> (.*$)/gm, '<blockquote class="border-l-4 border-gray-300 pl-4 my-4 text-gray-700 italic">$1</blockquote>')
      // Horizontal rule
      .replace(/^---$/gm, '<hr class="my-8 border-t-2 border-gray-300" />')
      .replace(/^___$/gm, '<hr class="my-8 border-t-2 border-gray-300" />')
      // Lists
      .replace(/^\s*\n\* (.*)/gm, '<ul class="my-4 pl-6 list-disc"><li>$1</li></ul>')
      .replace(/^\s*\n- (.*)/gm, '<ul class="my-4 pl-6 list-disc"><li>$1</li></ul>')
      .replace(/^\s*\n(\d+)\. (.*)/gm, '<ol class="my-4 pl-6 list-decimal"><li>$2</li></ol>')
      // Line breaks
      .replace(/\n\n/g, '<br />')
      // Paragraphs
      .replace(/^\s*(\S.*)(?=\n|$)/gm, '<p class="my-4 leading-relaxed">$1</p>');

    return { __html: html };
  };

  // Cheatsheet for markdown syntax
  const markdownCheatsheet = [
    { title: 'Headers', syntax: '# H1\n## H2\n### H3' },
    { title: 'Bold', syntax: '**bold text**' },
    { title: 'Italic', syntax: '*italicized text*' },
    { title: 'Blockquote', syntax: '> blockquote' },
    { title: 'Ordered List', syntax: '1. First item\n2. Second item' },
    { title: 'Unordered List', syntax: '- First item\n- Second item' },
    { title: 'Code', syntax: '`inline code`' },
    { title: 'Code Block', syntax: '```\ncode block\n```' },
    { title: 'Link', syntax: '[title](https://example.com)' },
    { title: 'Image', syntax: '![alt text](image.jpg)' },
    { title: 'Horizontal Rule', syntax: '---' },
  ];

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Markdown Document</title>
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif; 
              max-width: 800px; 
              margin: 40px auto; 
              padding: 20px; 
              line-height: 1.6;
            }
            h1, h2, h3, h4, h5, h6 { 
              margin-top: 24px; 
              margin-bottom: 16px; 
              font-weight: 600; 
              line-height: 1.25;
            }
            h1 { font-size: 2em; border-bottom: 2px solid #eaecef; padding-bottom: 0.3em; }
            h2 { font-size: 1.5em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
            h3 { font-size: 1.25em; }
            p { margin-top: 0; margin-bottom: 16px; }
            code { 
              background-color: rgba(175,184,193,0.2); 
              border-radius: 6px; 
              padding: 0.2em 0.4em; 
              font-family: ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
            }
            pre { 
              background-color: #f6f8fa; 
              border-radius: 6px; 
              padding: 16px; 
              overflow: auto;
              font-family: ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
            }
            blockquote { 
              border-left: 4px solid #dfe2e5; 
              padding-left: 16px; 
              margin-left: 0; 
              color: #6a737d;
            }
            ul, ol { padding-left: 2em; margin-top: 0; margin-bottom: 16px; }
            img { max-width: 100%; }
            hr { border: 0; border-top: 2px solid #eaecef; margin: 24px 0; }
            @media print {
              body { margin: 0; padding: 20px; }
              @page { margin: 1cm; }
            }
          </style>
        </head>
        <body>
          <div id="content">${printRef.current.innerHTML}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = 'document.md';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="text-blue-600" />
              Markdown Viewer
            </h1>
            <p className="text-gray-600 mt-1">Preview and print your markdown documents</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowCheatsheet(!showCheatsheet)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ChevronDown size={16} className={`transition-transform ${showCheatsheet ? 'rotate-180' : ''}`} />
              Markdown Help
            </button>
            
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download size={16} />
              Download
            </button>
            
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Printer size={16} />
              Print
            </button>
          </div>
        </div>

        {/* Cheatsheet Dropdown */}
        {showCheatsheet && (
          <div className="mb-6 bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Type size={18} />
              Markdown Syntax Reference
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {markdownCheatsheet.map((item, index) => (
                <div key={index} className="bg-gray-50 p-3 rounded-lg">
                  <div className="font-medium text-sm text-gray-900 mb-2">{item.title}</div>
                  <pre className="text-xs text-gray-600 bg-white p-2 rounded border border-gray-200 whitespace-pre-wrap">
                    {item.syntax}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preview Area */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <FileText size={18} />
              Document Preview
            </h3>
          </div>
          <div 
            ref={printRef}
            className="p-4 md:p-8 prose prose-gray max-w-none min-h-[70vh] overflow-y-auto markdown-content"
            dangerouslySetInnerHTML={parseMarkdown(content)}
          />
          
          {!content && (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">No content to preview</p>
              <p className="text-sm mt-2">Add markdown content to see the preview here</p>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Characters</div>
            <div className="text-2xl font-bold text-gray-900">{content.length}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Words</div>
            <div className="text-2xl font-bold text-gray-900">
              {content.trim() ? content.trim().split(/\s+/).length : 0}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Lines</div>
            <div className="text-2xl font-bold text-gray-900">
              {content ? content.split('\n').length : 0}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Size</div>
            <div className="text-2xl font-bold text-gray-900">
              {(new TextEncoder().encode(content).length / 1024).toFixed(2)} KB
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Click "Print" to print this document or "Download" to save as a markdown file.</p>
        </div>
      </div>
    </div>
  );
};

export default SimpleMarkdownViewer;