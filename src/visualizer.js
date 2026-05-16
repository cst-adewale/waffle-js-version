export class Visualizer {
  constructor() {
    this.svg = document.getElementById('astSvg');
    this.tokenList = document.getElementById('tokenList');
  }

  renderTokens(tokens) {
    this.tokenList.innerHTML = '';
    tokens.forEach((token) => {
      if (token.type === 'EOF') return;
      const item = document.createElement('div');
      item.className = 'token-item';
      item.innerHTML = `
        <span class="token-val">${token.value}</span>
        <span class="token-type">${token.type}</span>
      `;
      this.tokenList.appendChild(item);
    });
  }

  renderTree(ast) {
    this.svg.innerHTML = '';
    if (!ast) return;

    // Use a small delay to ensure container dimensions are ready
    const width = this.svg.parentElement.clientWidth || 700;
    const height = this.svg.parentElement.clientHeight || 400;
    
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const layout = this._calculateLayout(ast, 0, 0);
    
    // Center and scale the tree
    const minX = Math.min(...layout.nodes.map(n => n.x));
    const maxX = Math.max(...layout.nodes.map(n => n.x));
    const treeWidth = maxX - minX;
    const offsetX = (width - treeWidth) / 2 - minX;
    const offsetY = 40;

    // Links
    layout.links.forEach(link => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', link.x1 + offsetX);
      line.setAttribute('y1', link.y1 + offsetY);
      line.setAttribute('x2', link.x2 + offsetX);
      line.setAttribute('y2', link.y2 + offsetY);
      line.setAttribute('class', 'link');
      this.svg.appendChild(line);
    });

    // Nodes
    layout.nodes.forEach(node => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'node');
      g.setAttribute('transform', `translate(${node.x + offsetX}, ${node.y + offsetY})`);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', 18);
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.textContent = node.label;

      g.appendChild(circle);
      g.appendChild(text);
      this.svg.appendChild(g);
    });
  }

  _calculateLayout(node, level, xOffset) {
    const nodes = [];
    const links = [];
    const levelHeight = 60;
    const siblingGap = 35;

    let label = '';
    let children = [];

    switch (node.type) {
      case 'NUMBER': label = node.value; break;
      case 'CONSTANT': label = node.name; break;
      case 'BIN_OP':
        label = node.op;
        children = [node.left, node.right];
        break;
      case 'UNARY_OP':
        label = node.op;
        children = [node.node];
        break;
      case 'FUNCTION':
        label = node.name;
        children = node.args;
        break;
    }

    let currentX = xOffset;
    const childLayouts = [];
    
    children.forEach(child => {
      const childLayout = this._calculateLayout(child, level + 1, currentX);
      childLayouts.push(childLayout);
      currentX = childLayout.maxX + siblingGap;
    });

    const nodeY = level * levelHeight;
    let nodeX;

    if (childLayouts.length === 0) {
      nodeX = xOffset;
    } else if (childLayouts.length === 1) {
      nodeX = childLayouts[0].x;
    } else {
      nodeX = (childLayouts[0].x + childLayouts[childLayouts.length - 1].x) / 2;
    }

    nodes.push({ x: nodeX, y: nodeY, label: label });

    childLayouts.forEach(cl => {
      nodes.push(...cl.nodes);
      links.push(...cl.links);
      links.push({ x1: nodeX, y1: nodeY, x2: cl.x, y2: cl.y });
    });

    return {
      nodes,
      links,
      x: nodeX,
      y: nodeY,
      maxX: children.length === 0 ? xOffset : Math.max(...nodes.map(n => n.x))
    };
  }
}
