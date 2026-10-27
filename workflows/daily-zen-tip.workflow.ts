// Daily Zen Tip — n8n Workflow SDK source
// Workflow ID : oJcqAcgS9KTcTGNg  (http://localhost:5678/workflow/oJcqAcgS9KTcTGNg)
// Dibuat lewat n8n MCP dari Hermes. Ini sumber yang dikirim ke create_workflow_from_code,
// SUDAH termasuk perbaikan header Accept (GitHub menolak text/plain dengan HTTP 415).
// Catatan: n8n TIDAK menyimpan file ini — yang tersimpan di instance hanya graph
// (nodes + connections) di tabel workflow_entity/workflow_history.
// Workflow settings yang dipasang terpisah: timezone Asia/Jakarta (instance default
// n8n = America/New_York karena container tanpa GENERIC_TIMEZONE).

import { workflow, node, trigger, expr } from '@n8n/workflow-sdk';

const dailyTrigger = trigger({
  type: 'n8n-nodes-base.scheduleTrigger',
  version: 1.4,
  config: {
    name: 'Daily 09:00 Trigger',
    parameters: {
      rule: {
        interval: [{ field: 'days', triggerAtHour: 9, triggerAtMinute: 0 }],
      },
    },
  },
});

const fetchTip = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'Fetch Zen Tip',
    parameters: {
      method: 'GET',
      url: 'https://api.github.com/zen',
      sendHeaders: true,
      specifyHeaders: 'keypair',
      headerParameters: { parameters: [{ name: 'Accept', value: 'application/json' }] },
      options: { response: { response: { responseFormat: 'text' } } },
    },
  },
});

const shapeTip = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Shape Tip',
    parameters: {
      mode: 'manual',
      includeOtherFields: false,
      assignments: {
        assignments: [
          { id: 'tip', name: 'tip', value: expr('{{ $json.data }}'), type: 'string' },
          { id: 'fetchedAt', name: 'fetchedAt', value: expr('{{ $now.toISO() }}'), type: 'string' },
        ],
      },
    },
  },
});

export default workflow('daily-zen-tip', 'Daily Zen Tip')
  .add(dailyTrigger)
  .to(fetchTip)
  .to(shapeTip);
