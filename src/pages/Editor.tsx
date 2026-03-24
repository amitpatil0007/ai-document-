import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GoogleGenerativeAI } from '@google/generative-ai';
import jsPDF from 'jspdf';
import {
  ArrowLeft,
  Sparkles,
  Wand2,
  ListOrdered,
  MessageSquare,
  FileText,
  Lightbulb,
  RefreshCw,
  Settings,
  Check,
  X,
  Bold,
  Italic,
  FileCode,
  Briefcase,
  PenTool,
  Mail,
  BookOpen,
  TrendingUp,
  Download,
} from 'lucide-react';

interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  template?: string;
}

interface Template {
  id: string;
  name: string;
  icon: any;
  description: string;
  content: string;
  prompt: string;
}

const templates: Template[] = [
  {
    id: 'resume',
    name: 'Resume/CV',
    icon: Briefcase,
    description: 'Professional resume builder',
    content: `[Your Name]
[Your Email] | [Phone Number] | [LinkedIn] | [Location]

PROFESSIONAL SUMMARY
[Write a compelling 2-3 sentence summary of your experience and skills]

EXPERIENCE
[Job Title] - [Company Name]
[Start Date] - [End Date]
• [Achievement or responsibility]
• [Achievement or responsibility]
• [Achievement or responsibility]

EDUCATION
[Degree] - [University Name]
[Graduation Year]

SKILLS
• [Skill category]: [List skills]
• [Skill category]: [List skills]

CERTIFICATIONS
• [Certification Name] - [Year]`,
    prompt: 'Help me write a professional resume with strong action verbs and quantifiable achievements. Make it ATS-friendly and impactful.'
  },
  {
    id: 'blog',
    name: 'Blog Post',
    icon: PenTool,
    description: 'Engaging blog content',
    content: `# [Your Catchy Blog Title]

## Introduction
[Hook your readers with an engaging opening that addresses their pain points or interests]

## Main Point 1
[Detailed explanation with examples]

## Main Point 2
[Detailed explanation with examples]

## Main Point 3
[Detailed explanation with examples]

## Conclusion
[Summarize key takeaways and include a call-to-action]

---
*Tags: [tag1, tag2, tag3]*`,
    prompt: 'Help me create an engaging blog post with SEO-optimized content, compelling headlines, and valuable insights for readers.'
  },
  {
    id: 'essay',
    name: 'Essay',
    icon: BookOpen,
    description: 'Academic essay writing',
    content: `# [Essay Title]

## Introduction
[Present your thesis statement and outline the main arguments you will discuss]

## Body Paragraph 1
[Topic sentence]
[Supporting evidence and analysis]
[Connection to thesis]

## Body Paragraph 2
[Topic sentence]
[Supporting evidence and analysis]
[Connection to thesis]

## Body Paragraph 3
[Topic sentence]
[Supporting evidence and analysis]
[Connection to thesis]

## Conclusion
[Restate thesis and summarize main points]
[Final thoughts and implications]

## References
[List your sources in appropriate citation format]`,
    prompt: 'Help me write a well-structured academic essay with strong arguments, proper citations, and logical flow.'
  },
  {
    id: 'cover-letter',
    name: 'Cover Letter',
    icon: Mail,
    description: 'Job application cover letter',
    content: `[Your Name]
[Your Address]
[City, State ZIP]
[Your Email]
[Your Phone]

[Date]

[Hiring Manager's Name]
[Company Name]
[Company Address]

Dear [Hiring Manager's Name],

I am writing to express my strong interest in the [Position Name] position at [Company Name]. With [X years] of experience in [relevant field], I am confident that my skills and passion make me an excellent candidate for this role.

[Paragraph about why you're interested in the company and how your values align]

[Paragraph highlighting 2-3 key achievements and skills relevant to the position]

[Paragraph about what you can bring to the company and your enthusiasm for the role]

Thank you for considering my application. I look forward to the opportunity to discuss how I can contribute to [Company Name]'s success.

Sincerely,
[Your Name]`,
    prompt: 'Help me write a compelling cover letter that highlights my unique qualifications and shows genuine interest in the position.'
  },
  {
    id: 'proposal',
    name: 'Business Proposal',
    icon: TrendingUp,
    description: 'Professional business proposal',
    content: `# Business Proposal

## Executive Summary
[Brief overview of the proposal and key benefits]

## Problem Statement
[Describe the problem or opportunity]

## Proposed Solution
[Detailed description of your solution]

### Benefits
• [Benefit 1]
• [Benefit 2]
• [Benefit 3]

## Implementation Plan
### Phase 1: [Timeline]
[Details]

### Phase 2: [Timeline]
[Details]

## Budget
| Item | Cost |
|------|------|
| [Item 1] | $[Amount] |
| [Item 2] | $[Amount] |
| **Total** | **$[Amount]** |

## Conclusion
[Summary and call to action]`,
    prompt: 'Help me create a persuasive business proposal with clear value propositions and professional formatting.'
  },
  {
    id: 'technical',
    name: 'Technical Documentation',
    icon: FileCode,
    description: 'Developer documentation',
    content: `# [Project/Feature Name]

## Overview
[Brief description of the project or feature]

## Getting Started

### Prerequisites
- [Requirement 1]
- [Requirement 2]

### Installation
\`\`\`bash
# Installation commands
\`\`\`

## Usage
[Step-by-step instructions with code examples]

\`\`\`javascript
// Code example
\`\`\`

## API Reference
### Method Name
- **Description**: [What it does]
- **Parameters**: [List parameters]
- **Returns**: [Return value]

## Examples
[Practical examples]

## Troubleshooting
[Common issues and solutions]

## Contributing
[Guidelines for contributors]`,
    prompt: 'Help me write clear and comprehensive technical documentation with code examples and best practices.'
  },
  {
    id: 'creative',
    name: 'Creative Writing',
    icon: Lightbulb,
    description: 'Story or creative content',
    content: `# [Story/Article Title]

[Begin with a captivating opening that draws the reader in]

[Continue with rich descriptions, dialogue, and narrative development]

[Build tension or develop your theme]

[Provide a satisfying conclusion or thought-provoking ending]`,
    prompt: 'Help me craft creative and engaging content with vivid descriptions, compelling narratives, and emotional depth.'
  },
  {
    id: 'meeting',
    name: 'Meeting Notes',
    icon: MessageSquare,
    description: 'Meeting minutes and notes',
    content: `# Meeting Notes - [Meeting Title]

**Date**: [Date]
**Time**: [Start Time - End Time]
**Attendees**: [List names]

## Agenda
1. [Topic 1]
2. [Topic 2]
3. [Topic 3]

## Discussion Points

### [Topic 1]
- [Key point discussed]
- [Decision made]

### [Topic 2]
- [Key point discussed]
- [Decision made]

## Action Items
- [ ] [Task] - Assigned to: [Name] - Due: [Date]
- [ ] [Task] - Assigned to: [Name] - Due: [Date]

## Next Steps
[Summary of what happens next]

## Next Meeting
**Date**: [Date]
**Time**: [Time]`,
    prompt: 'Help me organize meeting notes with clear action items, decisions made, and next steps.'
  }
];

export default function Editor() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [document, setDocument] = useState<Document | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [tempApiKey, setTempApiKey] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [savedStatus, setSavedStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  useEffect(() => {
    loadDocument();
    const savedApiKey = localStorage.getItem('gemini_api_key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
      setTempApiKey(savedApiKey);
    }
  }, [id, user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (document && (title !== document.title || content !== document.content)) {
        saveDocument();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [title, content]);

  const loadDocument = () => {
    if (!user || !id) return;
    const key = `documents_${user.id}`;
    const docs: Document[] = JSON.parse(localStorage.getItem(key) || '[]');
    const doc = docs.find((d) => d.id === id);
    if (doc) {
      setDocument(doc);
      setTitle(doc.title);
      setContent(doc.content);
    }
  };

  const saveDocument = () => {
    if (!user || !id) return;
    setSavedStatus('saving');
    const key = `documents_${user.id}`;
    const docs: Document[] = JSON.parse(localStorage.getItem(key) || '[]');
    const docIndex = docs.findIndex((d) => d.id === id);
    
    if (docIndex !== -1) {
      docs[docIndex] = {
        ...docs[docIndex],
        title,
        content,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify(docs));
      setDocument(docs[docIndex]);
      setSavedStatus('saved');
      setTimeout(() => setSavedStatus('unsaved'), 2000);
    }
  };

  const saveApiKey = () => {
    if (!tempApiKey.trim()) {
      alert('Please enter a valid API key');
      return;
    }
    localStorage.setItem('gemini_api_key', tempApiKey.trim());
    setApiKey(tempApiKey.trim());
    setShowApiKeyModal(false);
  };

  const downloadAsTxt = () => {
    const element = window.document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${title || 'document'}.txt`;
    window.document.body.appendChild(element);
    element.click();
    window.document.body.removeChild(element);
  };

  const downloadAsPdf = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxLineWidth = pageWidth - (margin * 2);
    const lineHeight = 7;
    let yPosition = margin;

    // Add title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(title || 'Untitled Document', maxLineWidth);
    doc.text(titleLines, margin, yPosition);
    yPosition += titleLines.length * lineHeight + 10;

    // Add content
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    const contentLines = doc.splitTextToSize(content, maxLineWidth);

    contentLines.forEach((line: string) => {
      if (yPosition + lineHeight > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }
      doc.text(line, margin, yPosition);
      yPosition += lineHeight;
    });

    doc.save(`${title || 'document'}.pdf`);
  };

  const callGeminiAI = async (prompt: string) => {
    if (!apiKey || apiKey.trim() === '') {
      setShowApiKeyModal(true);
      setAiSuggestion('⚠️ Please set your Gemini API key in Settings first.\n\nGet your free API key from: https://makersuite.google.com/app/apikey');
      setShowAiPanel(true);
      return;
    }

    setIsLoading(true);
    setShowAiPanel(true);
    setAiSuggestion('🤖 AI is thinking...');
    
    try {
      const genAI = new GoogleGenerativeAI(apiKey.trim());
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      setAiSuggestion(text);
    } catch (error: any) {
      console.error('Error calling Gemini API:', error);
      
      let errorMessage = '❌ Error calling AI API:\n\n';
      
      if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key not valid')) {
        errorMessage += 'Invalid API Key. Please check your Gemini API key.\n\n';
        errorMessage += '1. Go to: https://makersuite.google.com/app/apikey\n';
        errorMessage += '2. Create a new API key\n';
        errorMessage += '3. Copy and paste it in Settings';
      } else if (error.message?.includes('quota')) {
        errorMessage += 'API quota exceeded. Please check your usage limits.';
      } else if (error.message?.includes('PERMISSION_DENIED')) {
        errorMessage += 'Permission denied. Make sure your API key has proper permissions.';
      } else {
        errorMessage += error.message || 'Unknown error occurred.';
      }
      
      setAiSuggestion(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiAction = async (action: string) => {
    if (!content.trim() && action !== 'custom') {
      alert('Please write some content first');
      return;
    }

    let prompt = '';
    
    switch (action) {
      case 'improve':
        prompt = `Improve and enhance the following text, making it more professional, clear, and well-written. Maintain the original meaning but enhance clarity, grammar, and style:\n\n${content}`;
        break;
      case 'summarize':
        prompt = `Provide a clear and concise summary of the following text, capturing the main points and key information:\n\n${content}`;
        break;
      case 'expand':
        prompt = `Expand and elaborate on the following text with more details, examples, and explanations. Add depth while maintaining coherence:\n\n${content}`;
        break;
      case 'format':
        prompt = `Format and structure the following text properly with appropriate headings, paragraphs, bullet points, and organization. Make it well-organized and easy to read:\n\n${content}`;
        break;
      case 'custom':
        if (!aiPrompt.trim()) {
          alert('Please enter a custom prompt');
          return;
        }
        prompt = `${aiPrompt}\n\nDocument content:\n${content}`;
        break;
    }

    await callGeminiAI(prompt);
  };

  const applyTemplate = (template: Template) => {
    setContent(template.content);
    setTitle(`New ${template.name}`);
    setShowTemplateModal(false);
  };

  const generateWithTemplate = async (template: Template) => {
    setShowTemplateModal(false);
    setContent(template.content);
    setTitle(`New ${template.name}`);
    
    // Auto-generate improved version with AI
    if (apiKey) {
      await callGeminiAI(template.prompt + '\n\nUse this template as a base:\n\n' + template.content);
    }
  };

  const applyAiSuggestion = () => {
    setContent(aiSuggestion);
    setAiSuggestion('');
    setShowAiPanel(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-xl border-b border-white/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-white/20 rounded-xl transition-all text-white"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xl font-semibold bg-white/10 text-white border border-white/20 outline-none focus:ring-2 focus:ring-purple-400 rounded-lg px-4 py-2 placeholder-white/50 flex-1 max-w-md"
                placeholder="Document Title"
              />
            </div>
            <div className="flex items-center space-x-3">
              {savedStatus === 'saved' && (
                <span className="flex items-center text-green-300 text-sm">
                  <Check className="w-4 h-4 mr-1" />
                  Saved
                </span>
              )}
              {savedStatus === 'saving' && (
                <span className="flex items-center text-white/70 text-sm">
                  <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                  Saving...
                </span>
              )}
              <button
                onClick={() => setShowTemplateModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all"
              >
                <FileText className="w-4 h-4" />
                <span>Templates</span>
              </button>
              <div className="flex items-center space-x-2">
                <button
                  onClick={downloadAsTxt}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all"
                  title="Download as TXT"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">TXT</span>
                </button>
                <button
                  onClick={downloadAsPdf}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all"
                  title="Download as PDF"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
              </div>
              <button
                onClick={() => setShowApiKeyModal(true)}
                className="p-2 hover:bg-white/20 rounded-xl transition-all text-white"
                title="API Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Editor */}
          <div className="lg:col-span-2 space-y-4">
            {/* Formatting Toolbar */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-3 border border-white/20">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    const textarea = window.document.getElementById('content-editor') as HTMLTextAreaElement;
                    if (textarea) {
                      const start = textarea.selectionStart;
                      const end = textarea.selectionEnd;
                      const selectedText = content.substring(start, end);
                      const newContent = content.substring(0, start) + '**' + selectedText + '**' + content.substring(end);
                      setContent(newContent);
                    }
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-all text-white"
                  title="Bold"
                >
                  <Bold className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    const textarea = window.document.getElementById('content-editor') as HTMLTextAreaElement;
                    if (textarea) {
                      const start = textarea.selectionStart;
                      const end = textarea.selectionEnd;
                      const selectedText = content.substring(start, end);
                      const newContent = content.substring(0, start) + '*' + selectedText + '*' + content.substring(end);
                      setContent(newContent);
                    }
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-all text-white"
                  title="Italic"
                >
                  <Italic className="w-5 h-5" />
                </button>
                <div className="w-px h-6 bg-white/20" />
                <button
                  onClick={() => {
                    const textarea = window.document.getElementById('content-editor') as HTMLTextAreaElement;
                    if (textarea) {
                      const start = textarea.selectionStart;
                      const end = textarea.selectionEnd;
                      const selectedText = content.substring(start, end);
                      const newContent = content.substring(0, start) + '# ' + selectedText + content.substring(end);
                      setContent(newContent);
                    }
                  }}
                  className="px-3 py-2 hover:bg-white/20 rounded-lg transition-all text-white text-sm font-semibold"
                  title="Heading"
                >
                  H1
                </button>
                <button
                  onClick={() => {
                    const textarea = window.document.getElementById('content-editor') as HTMLTextAreaElement;
                    if (textarea) {
                      const start = textarea.selectionStart;
                      const newContent = content.substring(0, start) + '\n• ';
                      setContent(newContent);
                    }
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-all text-white"
                  title="Bullet List"
                >
                  <ListOrdered className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content Editor */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              <textarea
                id="content-editor"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-[600px] bg-transparent text-white text-lg outline-none resize-none placeholder-white/30"
                placeholder="Start writing your document here... Use templates or AI tools to get started!"
              />
            </div>
          </div>

          {/* AI Tools Panel */}
          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
                AI Tools
              </h3>

              <div className="space-y-3">
                <button
                  onClick={() => handleAiAction('improve')}
                  disabled={isLoading}
                  className="w-full flex items-center space-x-3 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Wand2 className="w-5 h-5" />
                  <span>Improve Writing</span>
                </button>

                <button
                  onClick={() => handleAiAction('summarize')}
                  disabled={isLoading}
                  className="w-full flex items-center space-x-3 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ListOrdered className="w-5 h-5" />
                  <span>Summarize</span>
                </button>

                <button
                  onClick={() => handleAiAction('expand')}
                  disabled={isLoading}
                  className="w-full flex items-center space-x-3 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Expand Content</span>
                </button>

                <button
                  onClick={() => handleAiAction('format')}
                  disabled={isLoading}
                  className="w-full flex items-center space-x-3 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileText className="w-5 h-5" />
                  <span>Format Text</span>
                </button>

                <div className="pt-3 border-t border-white/20">
                  <label className="text-white/70 text-sm mb-2 block">Custom AI Prompt</label>
                  <textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="E.g., Make this more persuasive..."
                    className="w-full bg-white/10 text-white border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-400 placeholder-white/30 mb-2"
                    rows={3}
                  />
                  <button
                    onClick={() => handleAiAction('custom')}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Lightbulb className="w-5 h-5" />
                    <span>Generate</span>
                  </button>
                </div>
              </div>
            </div>

            {/* API Key Status */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">API Status:</span>
                {apiKey ? (
                  <span className="flex items-center text-green-300 text-sm">
                    <Check className="w-4 h-4 mr-1" />
                    Connected
                  </span>
                ) : (
                  <span className="flex items-center text-red-300 text-sm">
                    <X className="w-4 h-4 mr-1" />
                    Not Set
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Suggestion Panel */}
      {showAiPanel && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-8 max-w-3xl w-full border-2 border-purple-400/50 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white flex items-center">
                <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
                AI Suggestion
              </h3>
              <button
                onClick={() => setShowAiPanel(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-all text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 mb-6 border border-white/20">
              <pre className="text-white whitespace-pre-wrap font-sans text-base leading-relaxed">
                {aiSuggestion}
              </pre>
            </div>

            {!aiSuggestion.includes('Error') && !aiSuggestion.includes('⚠️') && aiSuggestion !== '🤖 AI is thinking...' && (
              <div className="flex space-x-3">
                <button
                  onClick={applyAiSuggestion}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold"
                >
                  Apply to Document
                </button>
                <button
                  onClick={() => {
                    setContent(content + '\n\n' + aiSuggestion);
                    setShowAiPanel(false);
                  }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold"
                >
                  Append to Document
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-8 max-w-5xl w-full border-2 border-purple-400/50 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-3xl font-bold text-white flex items-center">
                <FileText className="w-8 h-8 mr-3 text-pink-300" />
                Document Templates
              </h3>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-all text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => {
                const Icon = template.icon;
                return (
                  <div
                    key={template.id}
                    className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:border-purple-400 hover:bg-white/20 transition-all cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Icon className="w-10 h-10 text-purple-300 group-hover:text-pink-300 transition-colors" />
                    </div>
                    <h4 className="text-lg font-bold text-white mb-2">{template.name}</h4>
                    <p className="text-white/70 text-sm mb-4">{template.description}</p>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => applyTemplate(template)}
                        className="flex-1 px-3 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all text-sm font-semibold"
                      >
                        Use Template
                      </button>
                      <button
                        onClick={() => generateWithTemplate(template)}
                        className="flex-1 px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all text-sm font-semibold"
                        title="Generate with AI"
                      >
                        <Sparkles className="w-4 h-4 inline mr-1" />
                        AI Generate
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-8 max-w-lg w-full border-2 border-purple-400/50 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Gemini API Settings</h3>
              <button
                onClick={() => setShowApiKeyModal(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-all text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white/70 text-sm mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="Enter your Gemini API key"
                  className="w-full bg-white/10 text-white border border-white/20 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400 placeholder-white/30"
                />
              </div>

              <div className="bg-blue-500/20 border border-blue-400/30 rounded-lg p-4">
                <p className="text-blue-100 text-sm">
                  <strong>Get your free API key:</strong><br />
                  1. Visit <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline">Google AI Studio</a><br />
                  2. Click "Create API Key"<br />
                  3. Copy and paste it above
                </p>
              </div>

              <button
                onClick={saveApiKey}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold"
              >
                Save API Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
