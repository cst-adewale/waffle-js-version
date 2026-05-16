import { TokenType } from './lexer.js';

export class ASTNode {
  constructor(type) {
    this.type = type;
  }
}

export class NumberNode extends ASTNode {
  constructor(value) {
    super('NUMBER');
    this.value = value;
  }
}

export class BinOpNode extends ASTNode {
  constructor(left, op, right) {
    super('BIN_OP');
    this.left = left;
    this.op = op;
    this.right = right;
  }
}

export class UnaryOpNode extends ASTNode {
  constructor(op, node) {
    super('UNARY_OP');
    this.op = op;
    this.node = node;
  }
}

export class FunctionNode extends ASTNode {
  constructor(name, args) {
    super('FUNCTION');
    this.name = name;
    this.args = args;
  }
}

export class ConstantNode extends ASTNode {
  constructor(name) {
    super('CONSTANT');
    this.name = name;
  }
}

export class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek() {
    return this.tokens[this.pos];
  }

  eat(type) {
    const token = this.peek();
    if (token.type === type) {
      this.pos++;
      return token;
    }
    throw new Error(`Expected ${type} but got ${token.type} at ${token.start}`);
  }

  parse() {
    const node = this.parseExpression();
    if (this.peek().type !== TokenType.EOF) {
      throw new Error(`Unexpected token ${this.peek().value} at ${this.peek().start}`);
    }
    return node;
  }

  parseExpression() {
    let node = this.parseTerm();

    while (this.peek().type === TokenType.OPERATOR && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.eat(TokenType.OPERATOR).value;
      const right = this.parseTerm();
      node = new BinOpNode(node, op, right);
    }

    return node;
  }

  parseTerm() {
    let node = this.parsePower();

    while (this.peek().type === TokenType.OPERATOR && (this.peek().value === '*' || this.peek().value === '/')) {
      const op = this.eat(TokenType.OPERATOR).value;
      const right = this.parsePower();
      node = new BinOpNode(node, op, right);
    }

    return node;
  }

  parsePower() {
    let node = this.parsePrimary();

    if (this.peek().type === TokenType.OPERATOR && this.peek().value === '^') {
      const op = this.eat(TokenType.OPERATOR).value;
      const right = this.parsePower(); // Right associative
      node = new BinOpNode(node, op, right);
    }

    return node;
  }

  parsePrimary() {
    const token = this.peek();

    if (token.type === TokenType.NUMBER) {
      this.eat(TokenType.NUMBER);
      return new NumberNode(token.value);
    }

    if (token.type === TokenType.CONSTANT) {
      this.eat(TokenType.CONSTANT);
      return new ConstantNode(token.value);
    }

    if (token.type === TokenType.FUNCTION) {
      const name = this.eat(TokenType.FUNCTION).value;
      this.eat(TokenType.PAREN_OPEN);
      const arg = this.parseExpression(); // Simple functions for now take 1 arg
      this.eat(TokenType.PAREN_CLOSE);
      return new FunctionNode(name, [arg]);
    }

    if (token.type === TokenType.PAREN_OPEN) {
      this.eat(TokenType.PAREN_OPEN);
      const node = this.parseExpression();
      this.eat(TokenType.PAREN_CLOSE);
      return node;
    }

    if (token.type === TokenType.OPERATOR && (token.value === '+' || token.value === '-')) {
      const op = this.eat(TokenType.OPERATOR).value;
      const node = this.parsePower();
      return new UnaryOpNode(op, node);
    }

    throw new Error(`Unexpected token ${token.value} at ${token.start}`);
  }
}
