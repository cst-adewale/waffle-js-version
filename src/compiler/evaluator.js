export class Evaluator {
  evaluate(node) {
    switch (node.type) {
      case 'NUMBER':
        return node.value;
      
      case 'CONSTANT':
        if (node.name === 'PI') return Math.PI;
        if (node.name === 'E') return Math.E;
        throw new Error(`Unknown constant: ${node.name}`);

      case 'BIN_OP':
        const left = this.evaluate(node.left);
        const right = this.evaluate(node.right);
        switch (node.op) {
          case '+': return left + right;
          case '-': return left - right;
          case '*': return left * right;
          case '/': return left / right;
          case '^': return Math.pow(left, right);
          default: throw new Error(`Unknown operator: ${node.op}`);
        }

      case 'UNARY_OP':
        const val = this.evaluate(node.node);
        return node.op === '-' ? -val : val;

      case 'FUNCTION':
        const arg = this.evaluate(node.args[0]);
        switch (node.name.toLowerCase()) {
          case 'sin': return Math.sin(arg);
          case 'cos': return Math.cos(arg);
          case 'tan': return Math.tan(arg);
          case 'sqrt': return Math.sqrt(arg);
          case 'log': return Math.log(arg);
          case 'exp': return Math.exp(arg);
          case 'abs': return Math.abs(arg);
          default: throw new Error(`Unknown function: ${node.name}`);
        }

      default:
        throw new Error(`Unknown node type: ${node.type}`);
    }
  }
}
