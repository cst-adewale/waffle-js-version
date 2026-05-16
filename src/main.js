import './style.css';
import { Lexer } from './compiler/lexer.js';
import { Parser } from './compiler/parser.js';
import { Evaluator } from './compiler/evaluator.js';
import { Visualizer } from './visualizer.js';

const visualizer = new Visualizer();
const evaluator = new Evaluator();

const formulaInput = document.getElementById('formulaInput');
const compileBtn = document.getElementById('compileBtn');
const resultValue = document.getElementById('resultValue');

function runEvaluation() {
  const input = formulaInput.value.trim();
  if (!input) return;

  try {
    // 1. Lexing
    const lexer = new Lexer(input);
    const tokens = lexer.tokenize();
    visualizer.renderTokens(tokens);

    // 2. Parsing
    const parser = new Parser(tokens);
    const ast = parser.parse();
    visualizer.renderTree(ast);

    // 3. Direct Evaluation
    const result = evaluator.evaluate(ast);
    
    // Display result
    resultValue.textContent = typeof result === 'number' ? result.toFixed(4) : result;
    resultValue.style.color = 'var(--text-main)';

    formulaInput.style.borderColor = '';
  } catch (error) {
    console.error(error);
    formulaInput.style.borderColor = '#ef4444';
    resultValue.textContent = 'Error';
    resultValue.style.color = '#ef4444';
  }
}

compileBtn.addEventListener('click', runEvaluation);

formulaInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') runEvaluation();
});

// Initial run
window.addEventListener('load', () => {
  setTimeout(runEvaluation, 100);
});

// Handle window resize
window.addEventListener('resize', () => {
  const input = formulaInput.value.trim();
  if (input) {
    try {
      const tokens = new Lexer(input).tokenize();
      const ast = new Parser(tokens).parse();
      visualizer.renderTree(ast);
    } catch(e) {}
  }
});
