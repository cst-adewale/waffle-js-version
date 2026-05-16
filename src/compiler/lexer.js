export const TokenType = {
  NUMBER: 'NUMBER',
  OPERATOR: 'OPERATOR',
  PAREN_OPEN: 'PAREN_OPEN',
  PAREN_CLOSE: 'PAREN_CLOSE',
  FUNCTION: 'FUNCTION',
  CONSTANT: 'CONSTANT',
  EOF: 'EOF'
};

export class Token {
  constructor(type, value, start, end) {
    this.type = type;
    this.value = value;
    this.start = start;
    this.end = end;
  }
}

export class Lexer {
  constructor(input) {
    this.input = input;
    this.pos = 0;
    this.tokens = [];
  }

  tokenize() {
    while (this.pos < this.input.length) {
      let char = this.input[this.pos];

      if (/\s/.test(char)) {
        this.pos++;
        continue;
      }

      if (/[0-9.]/.test(char)) {
        this.tokens.push(this.readNumber());
        continue;
      }

      if (/[a-zA-Z]/.test(char)) {
        this.tokens.push(this.readIdentifier());
        continue;
      }

      if (/[\+\-\*\/\^\(\)]/.test(char)) {
        let type;
        if (char === '(') type = TokenType.PAREN_OPEN;
        else if (char === ')') type = TokenType.PAREN_CLOSE;
        else type = TokenType.OPERATOR;

        this.tokens.push(new Token(type, char, this.pos, this.pos + 1));
        this.pos++;
        continue;
      }

      throw new Error(`Unexpected character: ${char} at position ${this.pos}`);
    }

    this.tokens.push(new Token(TokenType.EOF, null, this.pos, this.pos));
    return this.tokens;
  }

  readNumber() {
    let start = this.pos;
    let value = '';
    while (this.pos < this.input.length && /[0-9.]/.test(this.input[this.pos])) {
      value += this.input[this.pos];
      this.pos++;
    }
    return new Token(TokenType.NUMBER, parseFloat(value), start, this.pos);
  }

  readIdentifier() {
    let start = this.pos;
    let value = '';
    while (this.pos < this.input.length && /[a-zA-Z]/.test(this.input[this.pos])) {
      value += this.input[this.pos];
      this.pos++;
    }

    const functions = ['sin', 'cos', 'tan', 'sqrt', 'log', 'exp', 'abs'];
    const constants = ['PI', 'E'];

    if (functions.includes(value.toLowerCase())) {
      return new Token(TokenType.FUNCTION, value.toLowerCase(), start, this.pos);
    }
    if (constants.includes(value.toUpperCase())) {
      return new Token(TokenType.CONSTANT, value.toUpperCase(), start, this.pos);
    }

    throw new Error(`Unknown identifier: ${value} at position ${start}`);
  }
}
