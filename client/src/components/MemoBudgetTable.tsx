// src/components/MemoBudgetTable.tsx
// Détail budgétaire saisi dans le mémo lui-même — pas en pièce jointe — et imprimé
// tel quel dans le PDF officiel. Le total des lignes devient le montant du mémo.
import React from 'react';

/** Au MFWA, seul le directeur exécutif approuve : le destinataire est le même sur tous les mémos. */
export const MEMO_RECIPIENT = 'Executive Director';

export type BudgetLine = { description: string; quantity: string; unit_cost: string };

export const emptyLine = (): BudgetLine => ({ description: '', quantity: '1', unit_cost: '' });

export const lineTotal = (l: BudgetLine): number => (Number(l.quantity) || 0) * (Number(l.unit_cost) || 0);

export const budgetTotal = (lines: BudgetLine[]): number =>
  lines.reduce((sum, l) => sum + lineTotal(l), 0);

/** Lignes réellement remplies : une ligne vide en fin de tableau ne part pas au serveur. */
export const filledLines = (lines: BudgetLine[]): BudgetLine[] =>
  lines.filter(l => l.description.trim() !== '');

const money = (n: number) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const cell: React.CSSProperties = { padding: '4px 6px', borderBottom: '1px solid #f0f0f0', fontSize: 14 };
const head: React.CSSProperties = { ...cell, fontSize: 12, color: '#666', fontWeight: 600, background: '#faf9f8', borderBottom: '1px solid #e5e5e5' };
const input: React.CSSProperties = { width: '100%', padding: '6px 8px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14, boxSizing: 'border-box' };
const num: React.CSSProperties = { ...input, textAlign: 'right' };

export function BudgetTableView({ lines, currency }: { lines: BudgetLine[]; currency?: string | null }) {
  const shown = filledLines(lines);
  if (!shown.length) return null;
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 13, color: '#666', marginBottom: 4 }}>Budget breakdown</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ ...head, textAlign: 'left' }}>Item description</th>
            <th style={{ ...head, textAlign: 'right', width: 80 }}>Quantity</th>
            <th style={{ ...head, textAlign: 'right', width: 120 }}>Unit cost</th>
            <th style={{ ...head, textAlign: 'right', width: 130 }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((l, i) => (
            <tr key={i}>
              <td style={cell}>{l.description}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{Number(l.quantity) || 0}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{money(Number(l.unit_cost) || 0)}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{money(lineTotal(l))}</td>
            </tr>
          ))}
          <tr>
            <td style={{ ...cell, fontWeight: 600 }} colSpan={3}>Total</td>
            <td style={{ ...cell, textAlign: 'right', fontWeight: 600 }}>{money(budgetTotal(shown))} {currency || ''}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function MemoBudgetTable({ lines, currency, disabled, onChange }: {
  lines: BudgetLine[]; currency?: string | null; disabled?: boolean; onChange: (lines: BudgetLine[]) => void;
}) {
  const set = (i: number, patch: Partial<BudgetLine>) =>
    onChange(lines.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  const remove = (i: number) => onChange(lines.filter((_, k) => k !== i));

  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 13, color: '#666' }}>Budget breakdown (optional)</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 4 }}>
        <thead>
          <tr>
            <th style={{ ...head, textAlign: 'left' }}>Item description</th>
            <th style={{ ...head, textAlign: 'right', width: 90 }}>Quantity</th>
            <th style={{ ...head, textAlign: 'right', width: 130 }}>Unit cost</th>
            <th style={{ ...head, textAlign: 'right', width: 120 }}>Total</th>
            <th style={{ ...head, width: 34 }} />
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td style={cell}>
                <input style={input} disabled={disabled} value={l.description} placeholder="e.g. Annual Adobe subscription"
                  onChange={e => set(i, { description: e.target.value })} />
              </td>
              <td style={cell}>
                <input style={num} disabled={disabled} type="number" min="0" step="1" value={l.quantity}
                  onChange={e => set(i, { quantity: e.target.value })} />
              </td>
              <td style={cell}>
                <input style={num} disabled={disabled} type="number" min="0" step="0.01" value={l.unit_cost}
                  onChange={e => set(i, { unit_cost: e.target.value })} />
              </td>
              <td style={{ ...cell, textAlign: 'right', color: '#444' }}>{money(lineTotal(l))}</td>
              <td style={{ ...cell, textAlign: 'center' }}>
                {!disabled && lines.length > 1 && (
                  <button type="button" onClick={() => remove(i)} title="Remove this line"
                    style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
                )}
              </td>
            </tr>
          ))}
          <tr>
            <td style={{ ...cell, fontWeight: 600 }} colSpan={3}>Total</td>
            <td style={{ ...cell, textAlign: 'right', fontWeight: 600 }}>{money(budgetTotal(lines))} {currency || ''}</td>
            <td style={cell} />
          </tr>
        </tbody>
      </table>
      {!disabled && (
        <button type="button" onClick={() => onChange([...lines, emptyLine()])}
          style={{ marginTop: 6, padding: '6px 12px', background: '#f4f1ee', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
          + Add a line
        </button>
      )}
      <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
        The table is printed inside the memo, and its total becomes the amount requested.
      </div>
    </div>
  );
}
