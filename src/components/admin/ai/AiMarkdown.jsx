import React from 'react';

const renderInline = (text) => {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 text-[12px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-600">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const isTableDivider = (line) => /^\|[\s:-]+\|/.test(line.trim());

/**
 * Safe, dependency-free Markdown renderer tailored for AI financial reports.
 */
export default function AiMarkdown({ content = '' }) {
  const lines = String(content || '').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Markdown table
    if (line.startsWith('|') && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim());
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(
          lines[i]
            .trim()
            .split('|')
            .slice(1, -1)
            .map((cell) => cell.trim())
        );
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-orange-50/70 text-orange-900">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3 py-2 font-bold border-b border-orange-100 whitespace-nowrap">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="text-sm font-extrabold text-slate-900 mt-3 mb-1">
          {renderInline(line.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push(
        <h2 key={`h2-${i}`} className="text-base font-extrabold text-slate-900 mt-2 mb-1.5 pb-1 border-b border-slate-100">
          {renderInline(line.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (line.startsWith('# ')) {
      blocks.push(
        <h1 key={`h1-${i}`} className="text-lg font-extrabold text-slate-900 mt-2 mb-2">
          {renderInline(line.slice(2))}
        </h1>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-2 px-3 py-2 rounded-lg bg-orange-50/60 border-l-3 border-orange-400 text-xs text-slate-600"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1.5 pl-4 space-y-1 list-disc text-sm text-slate-700">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1.5 pl-4 space-y-1 list-decimal text-sm text-slate-700">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-sm text-slate-700 leading-relaxed my-1">
        {renderInline(line)}
      </p>
    );
    i += 1;
  }

  return <div className="space-y-0.5">{blocks}</div>;
}
