import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X, Plus, Trash2, Save, ArrowLeft, Bold, Italic, Underline, List, Link, Heading, ListOrdered, Image, Code, Quote, Table, Eye, Edit2 } from 'lucide-react';

const AdminPlanEdit = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    desc: '',
    isManditory: true,
    formType: 'cards',
    subplans: []
  });
  const [loading, setLoading] = useState(false);
  const [editingContent, setEditingContent] = useState({});
  const [activeTab, setActiveTab] = useState({});

  useEffect(() => {
    if (planId && planId !== 'new') {
      fetchPlan();
    } else {
      // Initialize empty plan for new creation
      setFormData({
        name: '',
        desc: '',
        isManditory: true,
        formType: 'cards',
        subplans: []
      });
    }
  }, [planId]);

  const fetchPlan = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/plans/${planId}`);
      const data = await response.json();
      
      // Ensure subplans have proper structure
      const processedSubplans = data.subplans.map(subplan => ({
        ...subplan,
        questions: subplan.questions || [],
        placeholder: subplan.placeholder || ''
      }));
      
      setFormData({
        ...data,
        subplans: processedSubplans
      });

      // Initialize editing content for each subplan
      const initialEditingContent = {};
      processedSubplans.forEach((subplan, index) => {
        initialEditingContent[index] = subplan.placeholder || '';
      });
      setEditingContent(initialEditingContent);
    } catch (error) {
      console.error('Error fetching plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubplanChange = (index, field, value) => {
    const updatedSubplans = [...formData.subplans];
    updatedSubplans[index] = {
      ...updatedSubplans[index],
      [field]: value
    };
    
    // If it's dropdowns and placeholder changed, also update editing content
    if (field === 'placeholder') {
      setEditingContent(prev => ({
        ...prev,
        [index]: value
      }));
    }
    
    setFormData(prev => ({
      ...prev,
      subplans: updatedSubplans
    }));
  };

  const addSubplan = () => {
    const newSubplan = formData.formType === 'cards' 
      ? {
          name: '',
          isManditory: true,
          inputType: 'form',
          questions: [
            { question: 'Discover', placeholder: '', isManditory: true, inputType: 'text' },
            { question: 'Notify', placeholder: '', isManditory: true, inputType: 'text' },
            { question: 'Assess', placeholder: '', isManditory: true, inputType: 'text' },
            { question: 'Act', placeholder: '', isManditory: true, inputType: 'text' },
            { question: 'Close', placeholder: '', isManditory: true, inputType: 'text' }
          ]
        }
      : {
          name: '',
          isManditory: true,
          placeholder: ''
        };
    
    setFormData(prev => ({
      ...prev,
      subplans: [...prev.subplans, newSubplan]
    }));

    // Initialize editing content for new subplan
    const newIndex = formData.subplans.length;
    setEditingContent(prev => ({
      ...prev,
      [newIndex]: ''
    }));
  };

  const removeSubplan = (index) => {
    if (window.confirm('Are you sure you want to remove this subplan?')) {
      const updatedSubplans = formData.subplans.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        subplans: updatedSubplans
      }));

      // Remove editing content for removed subplan
      setEditingContent(prev => {
        const newContent = { ...prev };
        delete newContent[index];
        // Reindex remaining content
        const reindexedContent = {};
        Object.keys(newContent).forEach(key => {
          const newKey = parseInt(key) > index ? parseInt(key) - 1 : parseInt(key);
          reindexedContent[newKey] = newContent[key];
        });
        return reindexedContent;
      });
    }
  };

  const handleQuestionChange = (subplanIndex, questionIndex, field, value) => {
    const updatedSubplans = [...formData.subplans];
    updatedSubplans[subplanIndex].questions[questionIndex] = {
      ...updatedSubplans[subplanIndex].questions[questionIndex],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      subplans: updatedSubplans
    }));
  };

  const addQuestion = (subplanIndex) => {
    const updatedSubplans = [...formData.subplans];
    if (!updatedSubplans[subplanIndex].questions) {
      updatedSubplans[subplanIndex].questions = [];
    }
    updatedSubplans[subplanIndex].questions.push({
      question: '',
      placeholder: '',
      isManditory: true,
      inputType: 'text'
    });
    setFormData(prev => ({
      ...prev,
      subplans: updatedSubplans
    }));
  };

  const removeQuestion = (subplanIndex, questionIndex) => {
    if (window.confirm('Are you sure you want to remove this question?')) {
      const updatedSubplans = [...formData.subplans];
      updatedSubplans[subplanIndex].questions = updatedSubplans[subplanIndex].questions.filter((_, i) => i !== questionIndex);
      setFormData(prev => ({
        ...prev,
        subplans: updatedSubplans
      }));
    }
  };

  // Rich text editor functions
  const textareaRefs = useRef({});

  const applyFormat = (index, format, customValue = '') => {
    if (!textareaRefs.current[index]) return;
    
    const textarea = textareaRefs.current[index];
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentContent = editingContent[index] || '';
    const selectedText = currentContent.substring(start, end);
    
    let newText, newCursorPos = end;
    
    switch (format) {
      case 'bold':
        newText = currentContent.substring(0, start) + 
                 `**${selectedText || 'bold text'}**` + 
                 currentContent.substring(end);
        newCursorPos = start + (selectedText ? selectedText.length + 4 : 10);
        break;
      case 'italic':
        newText = currentContent.substring(0, start) + 
                 `*${selectedText || 'italic text'}*` + 
                 currentContent.substring(end);
        newCursorPos = start + (selectedText ? selectedText.length + 2 : 12);
        break;
      case 'underline':
        newText = currentContent.substring(0, start) + 
                 `<u>${selectedText || 'underlined text'}</u>` + 
                 currentContent.substring(end);
        newCursorPos = start + (selectedText ? selectedText.length + 7 : 17);
        break;
      case 'h1':
        newText = currentContent.substring(0, start) + 
                 `# ${selectedText || 'Heading 1'}\n` + 
                 currentContent.substring(end);
        newCursorPos = start + (selectedText ? selectedText.length + 2 : 10);
        break;
      case 'h2':
        newText = currentContent.substring(0, start) + 
                 `## ${selectedText || 'Heading 2'}\n` + 
                 currentContent.substring(end);
        newCursorPos = start + (selectedText ? selectedText.length + 3 : 11);
        break;
      case 'h3':
        newText = currentContent.substring(0, start) + 
                 `### ${selectedText || 'Heading 3'}\n` + 
                 currentContent.substring(end);
        newCursorPos = start + (selectedText ? selectedText.length + 4 : 12);
        break;
      case 'bullet':
        const bulletText = selectedText ? 
          selectedText.split('\n').map(line => line.trim() ? `- ${line}` : '').join('\n') :
          '- ';
        newText = currentContent.substring(0, start) + 
                 bulletText + 
                 currentContent.substring(end);
        newCursorPos = start + bulletText.length;
        break;
      case 'number':
        const lines = selectedText ? selectedText.split('\n') : [''];
        const numberedText = lines.map((line, i) => 
          line.trim() ? `${i + 1}. ${line}` : ''
        ).join('\n');
        newText = currentContent.substring(0, start) + 
                 numberedText + 
                 currentContent.substring(end);
        newCursorPos = start + numberedText.length;
        break;
      case 'link':
        const url = customValue || prompt('Enter URL:', 'https://');
        if (url) {
          newText = currentContent.substring(0, start) + 
                   `[${selectedText || 'link text'}](${url})` + 
                   currentContent.substring(end);
          newCursorPos = start + (selectedText ? selectedText.length : 9) + url.length + 3;
        } else {
          return;
        }
        break;
      case 'clear':
        newText = '';
        newCursorPos = 0;
        break;
      default:
        return;
    }
    
    if (newText !== undefined) {
      setEditingContent(prev => ({
        ...prev,
        [index]: newText
      }));
      
      // Update form data as well
      handleSubplanChange(index, 'placeholder', newText);
      
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    }
  };

  const toggleTab = (subplanIndex, tab) => {
    setActiveTab(prev => ({
      ...prev,
      [subplanIndex]: tab
    }));
  };

  // Function to render formatted text preview
  const renderFormattedText = (text) => {
    if (!text) return { __html: '' };
    
    let formattedText = text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/<u>(.*?)<\/u>/g, '<u class="underline">$1</u>')
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-3">$1</h1>')
      .replace(/^- (.*$)/gm, '<li class="ml-4 mb-1">$1</li>')
      .replace(/^\d+\. (.*$)/gm, '<li class="ml-4 mb-1">$1</li>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-blue-600 underline" target="_blank">$1</a>')
      .replace(/\n/g, '<br>');

    // Wrap lists
    formattedText = formattedText.replace(/<li/g, '<ul class="list-disc pl-4 my-2"><li');
    formattedText = formattedText.replace(/<\/li><li/g, '</li><li');
    formattedText = formattedText.replace(/<\/li>(?!<li)/g, '</li></ul>');

    return { __html: formattedText };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Update all placeholder values from editingContent
      const updatedSubplans = formData.subplans.map((subplan, index) => ({
        ...subplan,
        placeholder: editingContent[index] || subplan.placeholder || ''
      }));

      const dataToSubmit = {
        ...formData,
        subplans: updatedSubplans,
        createdAt: planId && planId !== 'new' ? formData.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const url = planId && planId !== 'new' 
        ? `http://localhost:3001/plans/${planId}`
        : 'http://localhost:3001/plans';
      
      const method = planId && planId !== 'new' ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSubmit)
      });
      
      if (response.ok) {
        navigate('/admin');
      } else {
        throw new Error('Failed to save plan');
      }
    } catch (error) {
      console.error('Error saving plan:', error);
      alert('Failed to save plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && planId !== 'new') {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/admin')}
            className="flex items-center space-x-1 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin</span>
          </button>
          <h1 className="text-2xl font-bold">
            {planId && planId !== 'new' ? 'Edit Plan' : 'Create New Plan'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Plan Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <input
              type="text"
              value={formData.desc}
              onChange={(e) => handleChange('desc', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Form Type *
            </label>
            <select
              value={formData.formType}
              onChange={(e) => handleChange('formType', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="cards">Cards (with Questions)</option>
              <option value="dropdowns">Dropdowns (Rich Text)</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isManditory}
                onChange={(e) => handleChange('isManditory', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Mandatory Plan</span>
            </label>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Subplans</h2>
            <button
              type="button"
              onClick={addSubplan}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subplan</span>
            </button>
          </div>

          {formData.subplans.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No subplans added yet. Click "Add Subplan" to get started.
            </div>
          )}

          {formData.subplans.map((subplan, subplanIndex) => (
            <div key={subplanIndex} className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium">Subplan {subplanIndex + 1}</h3>
                <button
                  type="button"
                  onClick={() => removeSubplan(subplanIndex)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded-full"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subplan Name *
                  </label>
                  <input
                    type="text"
                    value={subplan.name}
                    onChange={(e) => handleSubplanChange(subplanIndex, 'name', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={subplan.isManditory}
                      onChange={(e) => handleSubplanChange(subplanIndex, 'isManditory', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Mandatory</span>
                  </label>
                </div>
              </div>

              {formData.formType === 'dropdowns' ? (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content (Rich Text)
                  </label>
                  
                  {/* Tab Navigation */}
                  <div className="flex border-b border-gray-300 mb-4">
                    <button
                      type="button"
                      onClick={() => toggleTab(subplanIndex, 'edit')}
                      className={`flex items-center space-x-2 px-4 py-2 font-medium transition-colors ${
                        activeTab[subplanIndex] !== 'preview'
                          ? 'text-blue-600 border-b-2 border-blue-600'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      <Edit2 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTab(subplanIndex, 'preview')}
                      className={`flex items-center space-x-2 px-4 py-2 font-medium transition-colors ${
                        activeTab[subplanIndex] === 'preview'
                          ? 'text-blue-600 border-b-2 border-blue-600'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      <span>Preview</span>
                    </button>
                  </div>

                  {activeTab[subplanIndex] === 'preview' ? (
                    <div className="bg-white p-4 border border-gray-300 rounded min-h-[200px]">
                      <div 
                        className="text-gray-800"
                        dangerouslySetInnerHTML={renderFormattedText(editingContent[subplanIndex] || subplan.placeholder || '')}
                      />
                      {!(editingContent[subplanIndex] || subplan.placeholder) && (
                        <p className="text-gray-400 italic">No content to preview</p>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Toolbar */}
                      <div className="bg-gray-100 border border-gray-300 rounded-t p-2 flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'bold')}
                          className="p-2 hover:bg-gray-200 rounded"
                          title="Bold"
                        >
                          <Bold className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'italic')}
                          className="p-2 hover:bg-gray-200 rounded"
                          title="Italic"
                        >
                          <Italic className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'underline')}
                          className="p-2 hover:bg-gray-200 rounded"
                          title="Underline"
                        >
                          <Underline className="w-4 h-4" />
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1"></div>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'h1')}
                          className="p-2 hover:bg-gray-200 rounded font-bold text-sm"
                          title="Heading 1"
                        >
                          H1
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'h2')}
                          className="p-2 hover:bg-gray-200 rounded font-bold text-sm"
                          title="Heading 2"
                        >
                          H2
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'h3')}
                          className="p-2 hover:bg-gray-200 rounded font-bold text-sm"
                          title="Heading 3"
                        >
                          H3
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1"></div>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'bullet')}
                          className="p-2 hover:bg-gray-200 rounded"
                          title="Bullet List"
                        >
                          <List className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'number')}
                          className="p-2 hover:bg-gray-200 rounded font-bold text-sm"
                          title="Numbered List"
                        >
                          1.
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1"></div>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'link')}
                          className="p-2 hover:bg-gray-200 rounded"
                          title="Insert Link"
                        >
                          <Link className="w-4 h-4" />
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1"></div>
                        <button
                          type="button"
                          onClick={() => applyFormat(subplanIndex, 'clear')}
                          className="p-2 hover:bg-red-50 rounded text-red-600"
                          title="Clear All"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Text Editor */}
                      <textarea
                        ref={el => textareaRefs.current[subplanIndex] = el}
                        value={editingContent[subplanIndex] || subplan.placeholder || ''}
                        onChange={(e) => {
                          const newValue = e.target.value;
                          setEditingContent(prev => ({
                            ...prev,
                            [subplanIndex]: newValue
                          }));
                          handleSubplanChange(subplanIndex, 'placeholder', newValue);
                        }}
                        className="w-full min-h-[200px] p-4 border border-gray-300 border-t-0 rounded-b resize-y focus:outline-none font-mono text-sm"
                        placeholder="Enter your content here... Use the toolbar above for formatting."
                      />
                      
                      <div className="mt-2 text-xs text-gray-500">
                        <strong>Formatting Guide:</strong> 
                        <span className="ml-2">
                          **bold** | *italic* | &lt;u&gt;underline&lt;/u&gt; | # Heading | - Bullet | 1. Numbered | [Link Text](url)
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium text-gray-700">Questions</h4>
                    <button
                      type="button"
                      onClick={() => addQuestion(subplanIndex)}
                      className="flex items-center space-x-1 px-2 py-1 bg-green-600 text-white rounded text-xs"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Question</span>
                    </button>
                  </div>
                  
                  {subplan.questions?.map((question, questionIndex) => (
                    <div key={questionIndex} className="border border-gray-200 rounded p-3 mb-3 bg-white">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Question {questionIndex + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeQuestion(subplanIndex, questionIndex)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-full"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Question Text *
                          </label>
                          <input
                            type="text"
                            value={question.question}
                            onChange={(e) => handleQuestionChange(subplanIndex, questionIndex, 'question', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md text-sm"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Placeholder Text
                          </label>
                          <input
                            type="text"
                            value={question.placeholder}
                            onChange={(e) => handleQuestionChange(subplanIndex, questionIndex, 'placeholder', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md text-sm"
                          />
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={question.isManditory}
                              onChange={(e) => handleQuestionChange(subplanIndex, questionIndex, 'isManditory', e.target.checked)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-medium text-gray-700">Mandatory</span>
                          </label>
                          
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Input Type
                            </label>
                            <select
                              value={question.inputType}
                              onChange={(e) => handleQuestionChange(subplanIndex, questionIndex, 'inputType', e.target.value)}
                              className="p-1 border border-gray-300 rounded text-xs"
                            >
                              <option value="text">Text</option>
                              <option value="textarea">Textarea</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Plan'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminPlanEdit;