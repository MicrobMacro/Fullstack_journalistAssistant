import type { Evidence, Investigation } from '../entities/data';

export function downloadEvidence(investigation: Investigation, evidence: Evidence[]) {
  const entries = evidence.map((item, index) =>
    [String(index + 1) + '. ' + item.title, item.description, item.url].join('\n'),
  );
  const summary = ['Пакет доказательств', investigation.title, investigation.description, ...entries].join('\n\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', summary], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'evidence-' + investigation.id + '.txt';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
