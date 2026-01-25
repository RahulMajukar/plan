import React, { useRef } from 'react';
import {
  Printer,
  FileText,
  Download,
  ChevronDown,
  Type,
  FileDown
} from 'lucide-react';
import html2pdf from 'html2pdf.js';

const MarkdownViewer = ({ content = '' }) => {
  const pdfRef = useRef(null);

  // Simple markdown parser
  const parseMarkdown = (text) => {
    let html = text
      .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold mt-6 mb-4">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-bold mt-5 mb-3">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-xl font-bold mt-4 mb-2">$1</h3>')
      .replace(/^#### (.*$)/gm, '<h4 class="text-lg font-bold mt-3 mb-2">$1</h4>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      .replace(/__(.*?)__/g, '<strong class="font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/_(.*?)_/g, '<em class="italic">$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600">$1</a>')
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto my-4" />')
      .replace(/```([\s\S]*?)```/g, '<pre class="bg-gray-100 text-gray-800 p-4 rounded my-4 overflow-x-auto"><code>$1</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm">$1</code>')
      .replace(/^> (.*$)/gm, '<blockquote class="border-l-4 border-gray-300 pl-4 my-4 italic">$1</blockquote>')
      .replace(/^---$/gm, '<hr class="my-8 border-t" />')
      .replace(/^\s*\n\* (.*)/gm, '<ul class="my-4 pl-6 list-disc"><li>$1</li></ul>')
      .replace(/^\s*\n- (.*)/gm, '<ul class="my-4 pl-6 list-disc"><li>$1</li></ul>')
      .replace(/^\s*\n(\d+)\. (.*)/gm, '<ol class="my-4 pl-6 list-decimal"><li>$2</li></ol>')
      .replace(/\n\n/g, '<br />')
      .replace(/^\s*(\S.*)(?=\n|$)/gm, '<p class="my-4">$1</p>');

    return { __html: html };
  };

  const handlePrintPDF = () => {
    const element = pdfRef.current;

    const opt = {
      margin: [0.3, 0.3, 0.3, 0.3],
      filename: 'document.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        // scale: 2,
        useCORS: true,
        // logging: false,
        backgroundColor: '#ffffff'
      },
      jsPDF: {
        unit: 'in',
        format: 'a4',
        orientation: 'portrait'
      }
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .catch(err => {
        console.error('PDF generation error:', err);
        alert('Error generating PDF. Please try again.');
      });
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Markdown Document</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              max-width: 800px; 
              margin: 40px auto; 
              padding: 20px; 
              line-height: 1.6;
            }
            h1, h2, h3, h4, h5, h6 { 
              margin-top: 24px; 
              margin-bottom: 16px; 
              font-weight: 600; 
            }
            h1 { font-size: 2em; border-bottom: 2px solid #eaecef; padding-bottom: 0.3em; }
            h2 { font-size: 1.5em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
            h3 { font-size: 1.25em; }
            p { margin-top: 0; margin-bottom: 16px; }
            code { 
              background-color: rgba(175,184,193,0.2); 
              border-radius: 6px; 
              padding: 0.2em 0.4em; 
              font-family: monospace;
            }
            pre { 
              background-color: #f6f8fa; 
              border-radius: 6px; 
              padding: 16px; 
              overflow: auto;
              font-family: monospace;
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
          <div id="content">${pdfRef.current.innerHTML}</div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(() => window.close(), 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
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
            <p className="text-gray-600 mt-1">Preview and export your markdown documents</p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              onClick={handlePrintPDF}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <FileDown size={16} />
              Export PDF
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <FileText size={18} />
              Document Preview
            </h3>
          </div>
          <div
            ref={pdfRef}
            className="p-4 md:p-8 prose prose-gray max-w-none min-h-[70vh] overflow-y-auto markdown-content pdf-content"
            // style={{ 
            //   maxWidth: '8.5in',
            //   margin: '0 auto',
            //   padding: '1in'
            // }}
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

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Use "Export PDF" to download as PDF, "Print" for physical printing, or "Download MD" for markdown file.</p>
        </div>
      </div>

      {/* Hidden PDF styles */}
      <style jsx>{`
        @media print {
          .pdf-content {
            max-width: 8.5in !important;
            margin: 0 auto !important;
            padding: 1in !important;
          }
          .pdf-content h1 {
            page-break-after: avoid;
            font-size: 24pt !important;
          }
          .pdf-content h2 {
            page-break-after: avoid;
            font-size: 18pt !important;
          }
          .pdf-content h3 {
            page-break-after: avoid;
            font-size: 14pt !important;
          }
          .pdf-content p {
            margin-bottom: 12pt !important;
            line-height: 1.6 !important;
          }
          .pdf-content img {
            max-width: 100% !important;
            page-break-inside: avoid;
          }
          .pdf-content pre {
            page-break-inside: avoid;
            background-color: #f8f8f8 !important;
          }
          .pdf-content blockquote {
            page-break-inside: avoid;
          }
          .pdf-content table {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
};

export default MarkdownViewer;