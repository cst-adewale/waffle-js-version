export const OpCode = {
  PUSH: 'PUSH',
  ADD: 'ADD',
  SUB: 'SUB',
  MUL: 'MUL',
  DIV: 'DIV',
  POW: 'POW',
  NEG: 'NEG',
  SIN: 'SIN',
  COS: 'COS',
  TAN: 'TAN',
  SQRT: 'SQRT',
  LOG: 'LOG',
  EXP: 'EXP',
  ABS: 'ABS',
  PI: 'PI',
  E: 'E'
};

export class Compiler {
  constructor() {
    this.bytecode = [];
  }

  compile(node) {
    this.bytecode = [];
    this._compile(node);
    return this.bytecode;
  }

  _compile(node) {
    switch (node.type) {
      case 'NUMBER':
        this.bytecode.push({ op: OpCode.PUSH, value: node.value });
        break;
      case 'CONSTANT':
        this.bytecode.push({ op: node.name === 'PI' ? OpCode.PI : OpCode.E });
        break;
      case 'BIN_OP':
        this._compile(node.left);
        this._compile(node.right);
        switch (node.op) {
          case '+': this.bytecode.push({ op: OpCode.ADD }); break;
          case '-': this.bytecode.push({ op: OpCode.SUB }); break;
          case '*': this.bytecode.push({ op: OpCode.MUL }); break;
          case '/': this.bytecode.push({ op: OpCode.DIV }); break;
          case '^': this.bytecode.push({ op: OpCode.POW }); break;
        }
        break;
      case 'UNARY_OP':
        this._compile(node.node);
        if (node.op === '-') {
          this.bytecode.push({ op: OpCode.NEG });
        }
        break;
      case 'FUNCTION':
        this._compile(node.args[0]);
        this.bytecode.push({ op: node.name.toUpperCase() });
        break;
    }
  }
}

export class VM {
  constructor() {
    this.stack = [];
  }

  execute(bytecode) {
    this.stack = [];
    for (const instr of bytecode) {
      switch (instr.op) {
        case OpCode.PUSH:
          this.stack.push(instr.value);
          break;
        case OpCode.PI:
          this.stack.push(Math.PI);
          break;
        case OpCode.E:
          this.stack.push(Math.E);
          break;
        case OpCode.ADD:
          this.stack.push(this.stack.pop() + this.stack.pop());
          break;
        case OpCode.SUB: {
          const b = this.stack.pop();
          const a = this.stack.pop();
          this.stack.push(a - b);
          break;
        }
        case OpCode.MUL:
          this.stack.push(this.stack.pop() * this.stack.pop());
          break;
        case OpCode.DIV: {
          const b = this.stack.pop();
          const a = this.stack.pop();
          this.stack.push(a / b);
          break;
        }
        case OpCode.POW: {
          const b = this.stack.pop();
          const a = this.stack.pop();
          this.stack.push(Math.pow(a, b));
          break;
        }
        case OpCode.NEG:
          this.stack.push(-this.stack.pop());
          break;
        case OpCode.SIN:
          this.stack.push(Math.sin(this.stack.pop()));
          break;
        case OpCode.COS:
          this.stack.push(Math.cos(this.stack.pop()));
          break;
        case OpCode.TAN:
          this.stack.push(Math.tan(this.stack.pop()));
          break;
        case OpCode.SQRT:
          this.stack.push(Math.sqrt(this.stack.pop()));
          break;
        case OpCode.LOG:
          this.stack.push(Math.log(this.stack.pop()));
          break;
        case OpCode.EXP:
          this.stack.push(Math.exp(this.stack.pop()));
          break;
        case OpCode.ABS:
          this.stack.push(Math.abs(this.stack.pop()));
          break;
      }
    }
    return this.stack[0];
  }
}
