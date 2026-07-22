import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Regex to split content on code blocks: ```[lang]\n[code]\n```
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 font-sans text-neutral-800 leading-relaxed text-[15px]">
      {parts.map((part, index) => {
        if (part.startsWith("```")) {
          // Parse code block
          const match = part.match(/```(\w*)\n([\s\S]*?)```/);
          const lang = match ? match[1] : "";
          const code = match ? match[2] : part.slice(3, -3);
          return (
            <CodeBlock key={index} code={code.trim()} language={lang} />
          );
        } else {
          // Render plain text blocks with formatted paragraphs, headers, and lists
          return <TextBlock key={index} text={part} />;
        }
      })}
    </div>
  );
}

interface CodeBlockProps {
  code: string;
  language?: string;
  key?: React.Key;
}

function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  return (
    <div className="my-4 rounded-xl border border-neutral-200 overflow-hidden bg-neutral-900 shadow-sm max-w-full">
      <div className="flex items-center justify-between px-4 py-2 bg-neutral-850 border-b border-neutral-800 text-neutral-400 text-xs font-mono select-none">
        <span>{language || "code"}</span>
        <button
          onClick={handleCopy}
          type="button"
          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-neutral-800 transition-colors cursor-pointer text-neutral-300 hover:text-white"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-4 overflow-x-auto custom-scrollbar">
        <pre className="font-mono text-sm text-neutral-100 whitespace-pre leading-relaxed select-text">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

interface TextBlockProps {
  text: string;
  key?: React.Key;
}

function TextBlock({ text }: TextBlockProps) {
  const lines = text.split("\n");

  return (
    <div className="space-y-2">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (trimmed === "") {
          return <div key={idx} className="h-1" />;
        }

        // Headers: #, ##, ###
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="text-sm font-bold text-neutral-900 pt-2 pb-0.5 font-display">
              {renderInline(trimmed.substring(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="text-base font-bold text-neutral-900 pt-3 pb-1 font-display border-b border-neutral-100">
              {renderInline(trimmed.substring(3))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={idx} className="text-lg font-bold text-neutral-900 pt-4 pb-1 font-display">
              {renderInline(trimmed.substring(2))}
            </h2>
          );
        }

        // Bullet list item
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-3">
              <span className="text-neutral-400 select-none mt-1.5 font-bold text-xs">•</span>
              <span className="flex-1 text-neutral-700">{renderInline(trimmed.substring(2))}</span>
            </div>
          );
        }

        // Numbered list item
        const numMatch = trimmed.match(/^(\d+)\.\s(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-3">
              <span className="text-neutral-400 font-mono text-xs select-none mt-1">{numMatch[1]}.</span>
              <span className="flex-1 text-neutral-700">{renderInline(numMatch[2])}</span>
            </div>
          );
        }

        // Default paragraph
        return (
          <p key={idx} className="text-neutral-700 leading-relaxed text-[15px]">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}

// Inline parser for standard Markdown features (**bold**, *italic*, `inline code`)
function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-neutral-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={index} className="italic text-neutral-850">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="font-mono text-xs bg-neutral-100 border border-neutral-200 text-rose-600 px-1.5 py-0.5 rounded-md"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
