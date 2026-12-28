const test = require('node:test');
const assert = require('node:assert/strict');
const workflow = require('../workflows/qa-copilot.json');
const nodes = Object.fromEntries(workflow.nodes.map(n => [n.name, n]));
test('router labels and Switch branches match exactly', () => {
  const labels = nodes.Switch.parameters.rules.values.map(v => v.conditions.conditions[0].rightValue);
  assert.equal(labels.length, 8);
  assert.equal(new Set(labels).size, 8);
  const prompt = nodes['Basic LLM Chain'].parameters.messages.messageValues[0].message;
  for (const label of labels) assert.ok(prompt.includes(label), label);
  assert.equal(workflow.connections.Switch.main.length, labels.length);
  assert.equal(workflow.connections.Switch.main[labels.indexOf('quality-insights')][0].node, 'Quality Insights');
  assert.equal(workflow.connections.Switch.main[labels.indexOf('automation-architect')][0].node, 'Automation Architect');
  assert.equal(workflow.connections['Basic LLM Chain'].main[0][0].node, 'Normalize QA Intent');
  assert.equal(workflow.connections['Normalize QA Intent'].main[0][0].node, 'Switch');
  for (const targets of Object.values(workflow.connections)) {
    for (const collection of Object.values(targets)) {
      for (const edge of collection.flat()) assert.ok(nodes[edge.node], edge.node);
    }
  }
});
test('normalizer handles case, whitespace, and unexpected intent', () => {
  const execute = new Function('$input', nodes['Normalize QA Intent'].parameters.jsCode);
  const result = execute({ all: () => [' QUALITY-INSIGHTS ', 'automation-architect', 'unsupported', null].map(text=>({json:{text}})) });
  assert.deepEqual(result.map(x=>x.json.text), ['quality-insights','automation-architect','general-qa','general-qa']);
});
