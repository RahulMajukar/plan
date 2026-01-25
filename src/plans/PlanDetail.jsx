import React, { useState, useEffect, useRef } from 'react';
import { Users, Building, Umbrella, ArrowLeft, Presentation, FileDown, Edit2, Save, X, Bold, Italic, Underline, List, Type, AlignLeft, AlignCenter, AlignRight, Link, Trash2 } from 'lucide-react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { BsVirus } from 'react-icons/bs';

const PlanDetail = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [completedSubplans, setCompletedSubplans] = useState(new Set());
  const [editingSubplan, setEditingSubplan] = useState(null);
  const [editedContent, setEditedContent] = useState('');
  const [dropdownData, setDropdownData] = useState({});
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, underline: false });
  const textareaRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:3001/plans')
      .then(response => response.json())
      .then(data => {
        const selectedPlan = data.find(p => p.id === planId);
        setPlan(selectedPlan);
        
        // Initialize completed subplans from localStorage
        const saved = localStorage.getItem(`completed_${planId}`);
        if (saved) {
          setCompletedSubplans(new Set(JSON.parse(saved)));
        }

        // Initialize dropdown data from localStorage for each subplan
        if (selectedPlan && selectedPlan.subplans) {
          const initialData = {};
          selectedPlan.subplans.forEach(subplan => {
            const key = `dropdown_${planId}_${subplan.id || subplan.name}`;
            const savedData = localStorage.getItem(key);
            if (savedData) {
              initialData[subplan.id || subplan.name] = savedData;
            }
          });
          setDropdownData(initialData);
        }
      })
      .catch(error => console.error('Error fetching plan:', error));
  }, [planId]);

  const handleSave = (subplanId, formData) => {
    const key = `form_${planId}_${subplanId}`;
    localStorage.setItem(key, JSON.stringify(formData));
    
    const newCompleted = new Set(completedSubplans);
    newCompleted.add(subplanId);
    setCompletedSubplans(newCompleted);
    localStorage.setItem(`completed_${planId}`, JSON.stringify(Array.from(newCompleted)));
    
    console.log('Saved data:', { 
      planName: plan.name, 
      subplanId, 
      formData 
    });
  };

  const handleStartEdit = (subplan) => {
    const subplanId = subplan.id?.toString() || subplan.name;
    const key = `dropdown_${planId}_${subplanId}`;
    const savedContent = localStorage.getItem(key);
    setEditingSubplan(subplanId);
    setEditedContent(savedContent || subplan.placeholder || 'Click here to start editing...');
  };

  const handleSaveEdit = (subplanId) => {
    const key = `dropdown_${planId}_${subplanId}`;
    localStorage.setItem(key, editedContent);
    
    // Update dropdownData state
    setDropdownData(prev => ({
      ...prev,
      [subplanId]: editedContent
    }));

    // Mark as completed
    const newCompleted = new Set(completedSubplans);
    newCompleted.add(subplanId);
    setCompletedSubplans(newCompleted);
    localStorage.setItem(`completed_${planId}`, JSON.stringify(Array.from(newCompleted)));

    // Exit edit mode
    setEditingSubplan(null);
    setEditedContent('');
  };

  const handleCancelEdit = () => {
    setEditingSubplan(null);
    setEditedContent('');
  };

  const getDisplayContent = (subplan) => {
    const subplanId = subplan.id?.toString() || subplan.name;
    const key = `dropdown_${planId}_${subplanId}`;
    const savedContent = localStorage.getItem(key);
    return savedContent || subplan.placeholder || 'No content yet. Click Edit to add content.';
  };

  // Custom formatting functions
  const applyFormat = (format) => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = editedContent.substring(start, end);
    
    if (selectedText) {
      let newText;
      let newCursorPos = end;
      
      switch (format) {
        case 'bold':
          newText = editedContent.substring(0, start) + 
                   `**${selectedText}**` + 
                   editedContent.substring(end);
          newCursorPos = end + 4;
          break;
        case 'italic':
          newText = editedContent.substring(0, start) + 
                   `*${selectedText}*` + 
                   editedContent.substring(end);
          newCursorPos = end + 2;
          break;
        case 'underline':
          newText = editedContent.substring(0, start) + 
                   `<u>${selectedText}</u>` + 
                   editedContent.substring(end);
          newCursorPos = end + 7;
          break;
        case 'bullet':
          const lines = editedContent.substring(0, start).split('\n');
          const currentLine = lines[lines.length - 1];
          const bulletText = currentLine === '' ? '- ' : '\n- ';
          newText = editedContent.substring(0, start) + bulletText + editedContent.substring(start);
          newCursorPos = start + bulletText.length;
          break;
        case 'number':
          const numLines = editedContent.substring(0, start).split('\n');
          const numLine = numLines[numLines.length - 1];
          const numberText = numLine === '' ? '1. ' : '\n1. ';
          newText = editedContent.substring(0, start) + numberText + editedContent.substring(start);
          newCursorPos = start + numberText.length;
          break;
        case 'h1':
          newText = editedContent.substring(0, start) + 
                   `# ${selectedText}` + 
                   editedContent.substring(end);
          newCursorPos = end + 2;
          break;
        case 'h2':
          newText = editedContent.substring(0, start) + 
                   `## ${selectedText}` + 
                   editedContent.substring(end);
          newCursorPos = end + 3;
          break;
        case 'h3':
          newText = editedContent.substring(0, start) + 
                   `### ${selectedText}` + 
                   editedContent.substring(end);
          newCursorPos = end + 4;
          break;
        case 'link':
          const url = prompt('Enter URL:', 'https://');
          if (url) {
            newText = editedContent.substring(0, start) + 
                     `[${selectedText}](${url})` + 
                     editedContent.substring(end);
            newCursorPos = end + url.length + 4;
          }
          break;
        default:
          return;
      }
      
      if (newText) {
        setEditedContent(newText);
        // Restore cursor position after state update
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
      }
    } else {
      // Insert format markers at cursor position
      let insertText;
      let cursorOffset;
      
      switch (format) {
        case 'bold':
          insertText = '****';
          cursorOffset = 2;
          break;
        case 'italic':
          insertText = '**';
          cursorOffset = 1;
          break;
        case 'underline':
          insertText = '<u></u>';
          cursorOffset = 4;
          break;
        case 'bullet':
          insertText = '- ';
          cursorOffset = 2;
          break;
        case 'number':
          insertText = '1. ';
          cursorOffset = 3;
          break;
        case 'h1':
          insertText = '# ';
          cursorOffset = 2;
          break;
        case 'h2':
          insertText = '## ';
          cursorOffset = 3;
          break;
        case 'h3':
          insertText = '### ';
          cursorOffset = 4;
          break;
        default:
          return;
      }
      
      const newText = editedContent.substring(0, start) + 
                     insertText + 
                     editedContent.substring(start);
      const newCursorPos = start + cursorOffset;
      
      setEditedContent(newText);
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    }
  };

  // Function to parse and display formatted text
  const renderFormattedText = (text) => {
    if (!text) return text;
    
    // Convert markdown and HTML to formatted display
    let formattedText = text
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Underline
      .replace(/<u>(.*?)<\/u>/g, '<u>$1</u>')
      // Headers
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-3">$1</h1>')
      // Bullet lists
      .replace(/^- (.*$)/gm, '<li class="ml-4 mb-1">$1</li>')
      // Numbered lists
      .replace(/^\d+\. (.*$)/gm, '<li class="ml-4 mb-1">$1</li>')
      // Links
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-blue-600 underline hover:text-blue-800" target="_blank" rel="noopener noreferrer">$1</a>')
      // Line breaks
      .replace(/\n/g, '<br>');

    // Wrap lists
    formattedText = formattedText.replace(/<li/g, '<ul class="list-disc pl-4 my-2"><li');
    formattedText = formattedText.replace(/<\/li><li/g, '</li><li');
    formattedText = formattedText.replace(/<\/li>(?!<li)/g, '</li></ul>');

    return { __html: formattedText };
  };

  const isAllMandatoryCompleted = () => {
    if (!plan || !plan.subplans) return false;
    
    const mandatorySubplans = plan.subplans.filter(subplan => subplan.isManditory);
    return mandatorySubplans.every(subplan => {
      const subplanId = subplan.id?.toString() || subplan.name;
      return completedSubplans.has(subplanId);
    });
  };

  if (!plan) return <div className="flex justify-center items-center h-screen">
    <div className="text-xl text-gray-600">Loading...</div>
  </div>;

  const getIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'assembly':
        return <Users className="w-5 h-5 text-blue-600" />;
      case 'evacuation':
        return <Building className="w-5 h-5 text-blue-600" />;
      case 'sheltering':
        return <Umbrella className="w-5 h-5 text-blue-600" />;
      case 'pandemic':
        return <BsVirus className="w-5 h-5 text-blue-600" />;
      default:
        return <Users className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center space-x-1 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <h1 className="text-2xl font-bold">{plan.name}</h1>
        </div>
        <div className="flex space-x-4">
          <button 
            disabled={!isAllMandatoryCompleted()}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
              isAllMandatoryCompleted() 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>Create Presentation</span>
          </button>
          <button 
            disabled={!isAllMandatoryCompleted()}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
              isAllMandatoryCompleted() 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <FileDown className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <p className="text-gray-600 mb-6">Select a threat type to view and edit emergency response procedures.</p>

      {/* Explanation Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
          <Type className="w-5 h-5 mr-2" />
          About This Plan Type
        </h3>
        <p className="text-blue-700 mb-2">
          This plan uses a dropdown format where you can directly edit and manage rich text content for each sub-plan.
          Use the formatting toolbar to style your text with bold, italics, lists, headers, and links.
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          <div className="flex items-center space-x-1 text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
            <Bold className="w-3 h-3" />
            <span>Bold (**text**)</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
            <Italic className="w-3 h-3" />
            <span>Italic (*text*)</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
            <Underline className="w-3 h-3" />
            <span>Underline (&lt;u&gt;text&lt;/u&gt;)</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
            <List className="w-3 h-3" />
            <span>Lists (- item or 1. item)</span>
          </div>
        </div>
      </div>

      {plan.formType === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plan.subplans.map((subplan) => {
            const isCompleted = completedSubplans.has(subplan.id?.toString() || subplan.name);
            
            return (
              <RouterLink 
                key={subplan.id || subplan.name}
                to={`/plan/${planId}/${subplan.id || subplan.name}`}
                className={`bg-white rounded-lg p-6 shadow hover:shadow-md transition-shadow border ${
                  isCompleted ? 'border-green-500' : 'border-gray-200'
                } relative`}
              >
                <div className="flex items-start space-x-3">
                  {getIcon(subplan.name)}
                  <div>
                    <h2 className="font-semibold">{subplan.name}</h2>
                    {isCompleted && (
                      <div className="absolute top-2 right-2">
                        <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </RouterLink>
            );
          })}
        </div>
      )}

      {plan.formType === 'dropdowns' && (
        <div className="space-y-6">
          {plan.subplans.map((subplan, index) => {
            const subplanId = subplan.id?.toString() || subplan.name;
            const isCompleted = completedSubplans.has(subplanId);
            const isEditing = editingSubplan === subplanId;
            const displayContent = getDisplayContent(subplan);

            return (
              <div 
                key={index}
                className={`bg-white rounded-lg shadow-lg border ${
                  isCompleted ? 'border-green-500' : 'border-gray-200'
                } relative overflow-hidden`}
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-3">
                      {getIcon(subplan.name)}
                      <div>
                        <h2 className="font-semibold text-lg">{subplan.name}</h2>
                        <p className="text-sm text-gray-500">
                          {subplan.description || 'Customize your emergency response procedures'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      {isCompleted && !isEditing && (
                        <span className="flex items-center space-x-1 text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span>Completed</span>
                        </span>
                      )}
                      <span className="text-sm text-gray-500 hidden md:block">
                        Last edited: {new Date().toLocaleDateString()}
                      </span>
                      {!isEditing ? (
                        <button 
                          onClick={() => handleStartEdit(subplan)}
                          className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 px-4 py-2 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          <span className="font-medium">Edit Content</span>
                        </button>
                      ) : (
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => handleSaveEdit(subplanId)}
                            className="flex items-center space-x-2 text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors"
                          >
                            <Save className="w-4 h-4" />
                            <span className="font-medium">Save Changes</span>
                          </button>
                          <button 
                            onClick={handleCancelEdit}
                            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 px-4 py-2 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
                          >
                            <X className="w-4 h-4" />
                            <span className="font-medium">Cancel</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    {isEditing ? (
                      <div className="border border-gray-300 rounded-lg overflow-hidden">
                        {/* Formatting Toolbar */}
                        <div className="bg-gray-50 border-b px-3 py-2 flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => applyFormat('bold')}
                            className="p-2 hover:bg-gray-200 rounded"
                            title="Bold (Ctrl+B)"
                          >
                            <Bold className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => applyFormat('italic')}
                            className="p-2 hover:bg-gray-200 rounded"
                            title="Italic (Ctrl+I)"
                          >
                            <Italic className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => applyFormat('underline')}
                            className="p-2 hover:bg-gray-200 rounded"
                            title="Underline (Ctrl+U)"
                          >
                            <Underline className="w-4 h-4" />
                          </button>
                          <div className="w-px h-6 bg-gray-300 mx-1"></div>
                          <button
                            type="button"
                            onClick={() => applyFormat('h1')}
                            className="p-2 hover:bg-gray-200 rounded text-sm font-bold"
                            title="Heading 1"
                          >
                            H1
                          </button>
                          <button
                            type="button"
                            onClick={() => applyFormat('h2')}
                            className="p-2 hover:bg-gray-200 rounded text-sm font-bold"
                            title="Heading 2"
                          >
                            H2
                          </button>
                          <button
                            type="button"
                            onClick={() => applyFormat('h3')}
                            className="p-2 hover:bg-gray-200 rounded text-sm font-bold"
                            title="Heading 3"
                          >
                            H3
                          </button>
                          <div className="w-px h-6 bg-gray-300 mx-1"></div>
                          <button
                            type="button"
                            onClick={() => applyFormat('bullet')}
                            className="p-2 hover:bg-gray-200 rounded"
                            title="Bullet List"
                          >
                            <List className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => applyFormat('number')}
                            className="p-2 hover:bg-gray-200 rounded text-sm font-bold"
                            title="Numbered List"
                          >
                            1.
                          </button>
                          <div className="w-px h-6 bg-gray-300 mx-1"></div>
                          <button
                            type="button"
                            onClick={() => applyFormat('link')}
                            className="p-2 hover:bg-gray-200 rounded"
                            title="Insert Link"
                          >
                            <Link className="w-4 h-4" />
                          </button>
                          <div className="w-px h-6 bg-gray-300 mx-1"></div>
                          <button
                            type="button"
                            onClick={() => setEditedContent('')}
                            className="p-2 hover:bg-gray-200 rounded text-red-600"
                            title="Clear All"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Text Editor */}
                        <textarea
                          ref={textareaRef}
                          value={editedContent}
                          onChange={(e) => setEditedContent(e.target.value)}
                          className="w-full h-64 p-4 resize-y focus:outline-none"
                          placeholder="Start typing here... Select text and use the toolbar above to format."
                        />
                        
                        {/* Editor Help */}
                        <div className="bg-gray-50 p-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Formatting Guide:</strong> 
                            <span className="ml-2 text-xs">
                              **bold** | *italic* | &lt;u&gt;underline&lt;/u&gt; | # Heading | - Bullet | 1. Numbered | [Link Text](url)
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                        <div className="prose max-w-none">
                          <div 
                            className="text-gray-800"
                            dangerouslySetInnerHTML={renderFormattedText(displayContent)}
                          />
                          {!displayContent.trim() && (
                            <p className="text-gray-400 italic">No content yet. Click Edit to add content.</p>
                          )}
                        </div>
                        {displayContent.trim() && (
                          <div className="mt-4 pt-4 border-t border-gray-300">
                            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                              <div>
                                <strong>Character count:</strong> {displayContent.length}
                              </div>
                              <div>
                                <strong>Word count:</strong> {displayContent.split(/\s+/).filter(Boolean).length}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Sub-plan status and info */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center space-x-2">
                        {subplan.isManditory ? (
                          <span className="inline-flex items-center space-x-1 text-sm bg-red-100 text-red-800 px-3 py-1 rounded-full">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            <span>Mandatory Section</span>
                          </span>
                        ) : (
                          <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                            Optional Section
                          </span>
                        )}
                      </div>
                      {!isEditing && displayContent.trim() && (
                        <button 
                          onClick={() => handleStartEdit(subplan)}
                          className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          Need to make changes? Click here to edit
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PlanDetail;