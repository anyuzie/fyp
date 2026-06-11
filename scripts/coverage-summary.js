const fs = require('fs');
const path = require('path');

const summaries = [
  { name: 'frontend', file: path.join(__dirname, '..', 'tcc', 'coverage', 'coverage-summary.json') },
  { name: 'backend', file: path.join(__dirname, '..', 'server', 'coverage', 'coverage-summary.json') },
];

function readSummary(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8')).total;
}

function pct(covered, total) {
  return total === 0 ? 100 : Number(((covered / total) * 100).toFixed(2));
}

function formatLine(label, metric) {
  return `${label}: ${metric.pct}% (${metric.covered}/${metric.total})`;
}

const loaded = [];

for (const summary of summaries) {
  if (!fs.existsSync(summary.file)) {
    console.error(`Missing coverage summary for ${summary.name}: ${summary.file}`);
    console.error('Run the corresponding coverage script first.');
    process.exit(1);
  }
  loaded.push({ name: summary.name, total: readSummary(summary.file) });
}

const combined = {
  lines: { covered: 0, total: 0 },
  statements: { covered: 0, total: 0 },
  functions: { covered: 0, total: 0 },
  branches: { covered: 0, total: 0 },
};

for (const summary of loaded) {
  for (const key of Object.keys(combined)) {
    combined[key].covered += summary.total[key].covered;
    combined[key].total += summary.total[key].total;
  }
}

for (const key of Object.keys(combined)) {
  combined[key].pct = pct(combined[key].covered, combined[key].total);
}

console.log('Combined Coverage Summary');
console.log(formatLine('Statements', combined.statements));
console.log(formatLine('Branches', combined.branches));
console.log(formatLine('Functions', combined.functions));
console.log(formatLine('Lines', combined.lines));
