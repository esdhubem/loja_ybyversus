import React from 'react';

interface MarkdownTextProps {
  content: string;
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-zinc-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownText: React.FC<MarkdownTextProps> = ({ content }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`} className="space-y-2 my-3 text-sm text-zinc-600 leading-relaxed">
        {listBuffer.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0" aria-hidden="true" />
            <span>{renderInlineBold(item)}</span>
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`line-${index}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`line-${index}`);
      blocks.push(
        <h3 key={`h3-${index}`} className="text-sm font-semibold text-zinc-900 mt-5 mb-2">
          {line.slice(4)}
        </h3>
      );
      return;
    }

    if (line.startsWith('- ')) {
      listBuffer.push(line.slice(2));
      return;
    }

    flushList(`line-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="text-sm text-zinc-600 leading-relaxed my-2.5">
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList('end');
  return <div className="max-w-prose">{blocks}</div>;
};
