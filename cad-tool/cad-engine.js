// ProCAD - Professional CAD Engineering Tool
// Complete CAD engine with all features

class CADEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Set canvas size
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // State
        this.entities = [];
        this.selectedEntities = [];
        this.currentTool = 'select';
        this.isDrawing = false;
        this.tempPoints = [];
        this.camera = { x: 0, y: 0, zoom: 1 };
        this.gridSize = 20;
        this.snapToGrid = true;
        this.showGrid = true;

        // History for undo/redo
        this.history = [];
        this.historyIndex = -1;

        // Layers
        this.layers = [{ name: 'Layer 1', visible: true, locked: false }];
        this.currentLayer = 0;

        // Style properties
        this.strokeColor = '#000000';
        this.fillColor = '#ffffff';
        this.fillEnabled = false;
        this.lineWidth = 2;
        this.lineStyle = 'solid';

        // Mouse state
        this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0 };
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };

        // Temporary entity being drawn
        this.tempEntity = null;

        // Setup event listeners
        this.setupEventListeners();

        // Start render loop
        this.render();
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.render();
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    handleKeyDown(e) {
        // Prevent shortcuts when typing in inputs
        if (e.target.tagName === 'INPUT') return;

        if (e.ctrlKey || e.metaKey) {
            switch(e.key.toLowerCase()) {
                case 'z':
                    e.preventDefault();
                    this.undo();
                    break;
                case 'y':
                    e.preventDefault();
                    this.redo();
                    break;
                case 's':
                    e.preventDefault();
                    this.saveFile();
                    break;
                case 'o':
                    e.preventDefault();
                    document.getElementById('fileInput').click();
                    break;
                case 'n':
                    e.preventDefault();
                    this.newFile();
                    break;
            }
        } else {
            // Tool shortcuts
            switch(e.key.toLowerCase()) {
                case 'v': this.setTool('select'); break;
                case 'l': this.setTool('line'); break;
                case 'p': this.setTool('polyline'); break;
                case 'r': this.setTool('rectangle'); break;
                case 'c': this.setTool('circle'); break;
                case 'a': this.setTool('arc'); break;
                case 's': this.setTool('spline'); break;
                case 't': this.setTool('text'); break;
                case 'm': this.setTool('move'); break;
                case 'delete':
                case 'backspace':
                    e.preventDefault();
                    this.deleteSelected();
                    break;
                case 'escape':
                    this.cancelCurrentOperation();
                    break;
            }
        }
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    screenToWorld(x, y) {
        return {
            x: (x - this.canvas.width / 2 - this.camera.x) / this.camera.zoom,
            y: (y - this.canvas.height / 2 - this.camera.y) / this.camera.zoom
        };
    }

    worldToScreen(x, y) {
        return {
            x: x * this.camera.zoom + this.canvas.width / 2 + this.camera.x,
            y: y * this.camera.zoom + this.canvas.height / 2 + this.camera.y
        };
    }

    snapPoint(point) {
        if (!this.snapToGrid) return point;

        const gridSize = this.gridSize;
        return {
            x: Math.round(point.x / gridSize) * gridSize,
            y: Math.round(point.y / gridSize) * gridSize
        };
    }

    handleMouseDown(e) {
        const pos = this.getMousePos(e);
        const worldPos = this.screenToWorld(pos.x, pos.y);
        const snappedPos = this.snapPoint(worldPos);

        if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
            // Middle mouse or Shift+Left mouse - pan
            this.isDragging = true;
            this.dragStart = { x: pos.x - this.camera.x, y: pos.y - this.camera.y };
            return;
        }

        switch(this.currentTool) {
            case 'select':
                this.handleSelect(snappedPos);
                break;
            case 'line':
                this.handleLineTool(snappedPos);
                break;
            case 'polyline':
                this.handlePolylineTool(snappedPos);
                break;
            case 'rectangle':
                this.handleRectangleTool(snappedPos);
                break;
            case 'circle':
                this.handleCircleTool(snappedPos);
                break;
            case 'arc':
                this.handleArcTool(snappedPos);
                break;
            case 'polygon':
                this.handlePolygonTool(snappedPos);
                break;
            case 'spline':
                this.handleSplineTool(snappedPos);
                break;
            case 'move':
                this.handleMoveTool(snappedPos, 'start');
                break;
            case 'rotate':
                this.handleRotateTool(snappedPos, 'start');
                break;
            case 'scale':
                this.handleScaleTool(snappedPos, 'start');
                break;
            case 'dimension':
                this.handleDimensionTool(snappedPos);
                break;
            case 'measure':
                this.handleMeasureTool(snappedPos);
                break;
        }
    }

    handleMouseMove(e) {
        const pos = this.getMousePos(e);
        const worldPos = this.screenToWorld(pos.x, pos.y);
        const snappedPos = this.snapPoint(worldPos);

        this.mouse = { ...pos, worldX: snappedPos.x, worldY: snappedPos.y };

        // Update coordinate display
        document.getElementById('coordinates').textContent =
            `X: ${snappedPos.x.toFixed(2)}, Y: ${snappedPos.y.toFixed(2)}`;

        if (this.isDragging) {
            this.camera.x = pos.x - this.dragStart.x;
            this.camera.y = pos.y - this.dragStart.y;
            return;
        }

        if (this.isDrawing) {
            switch(this.currentTool) {
                case 'line':
                case 'rectangle':
                case 'circle':
                    this.tempPoints[1] = snappedPos;
                    break;
                case 'move':
                    this.handleMoveTool(snappedPos, 'move');
                    break;
                case 'rotate':
                    this.handleRotateTool(snappedPos, 'rotate');
                    break;
                case 'scale':
                    this.handleScaleTool(snappedPos, 'scale');
                    break;
            }
        }
    }

    handleMouseUp(e) {
        if (this.isDragging) {
            this.isDragging = false;
            return;
        }

        if (this.isDrawing) {
            switch(this.currentTool) {
                case 'line':
                case 'rectangle':
                case 'circle':
                    this.finishDrawing();
                    break;
                case 'move':
                case 'rotate':
                case 'scale':
                    this.finishTransform();
                    break;
            }
        }
    }

    handleWheel(e) {
        e.preventDefault();
        const delta = -e.deltaY;
        const zoomFactor = 1.1;

        const mousePos = this.getMousePos(e);
        const worldBefore = this.screenToWorld(mousePos.x, mousePos.y);

        if (delta > 0) {
            this.camera.zoom *= zoomFactor;
        } else {
            this.camera.zoom /= zoomFactor;
        }

        this.camera.zoom = Math.max(0.1, Math.min(10, this.camera.zoom));

        const worldAfter = this.screenToWorld(mousePos.x, mousePos.y);
        this.camera.x += (worldAfter.x - worldBefore.x) * this.camera.zoom;
        this.camera.y += (worldAfter.y - worldBefore.y) * this.camera.zoom;

        document.getElementById('zoom').textContent =
            `Zoom: ${(this.camera.zoom * 100).toFixed(0)}%`;
    }

    // Drawing tool handlers
    handleLineTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        } else {
            this.tempPoints.push(pos);
            this.addEntity({
                type: 'line',
                points: [...this.tempPoints],
                layer: this.currentLayer,
                style: this.getCurrentStyle()
            });
            this.tempPoints = [];
            this.isDrawing = false;
            this.saveHistory();
        }
    }

    handlePolylineTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        } else {
            this.tempPoints.push(pos);
        }
    }

    handleRectangleTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        }
    }

    handleCircleTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        }
    }

    handleArcTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        } else if (this.tempPoints.length === 1) {
            this.tempPoints.push(pos);
        } else if (this.tempPoints.length === 2) {
            this.tempPoints.push(pos);
            this.addEntity({
                type: 'arc',
                points: [...this.tempPoints],
                layer: this.currentLayer,
                style: this.getCurrentStyle()
            });
            this.tempPoints = [];
            this.isDrawing = false;
            this.saveHistory();
        }
    }

    handlePolygonTool(pos) {
        if (!this.isDrawing) {
            const sides = parseInt(prompt('Number of sides:', '6')) || 6;
            const radius = parseFloat(prompt('Radius:', '50')) || 50;
            const points = [];
            for (let i = 0; i < sides; i++) {
                const angle = (i * 2 * Math.PI / sides) - Math.PI / 2;
                points.push({
                    x: pos.x + Math.cos(angle) * radius,
                    y: pos.y + Math.sin(angle) * radius
                });
            }
            this.addEntity({
                type: 'polygon',
                points: points,
                layer: this.currentLayer,
                style: this.getCurrentStyle()
            });
            this.saveHistory();
        }
    }

    handleSplineTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        } else {
            this.tempPoints.push(pos);
        }
    }

    handleDimensionTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
        } else {
            this.tempPoints.push(pos);
            const distance = Math.sqrt(
                Math.pow(this.tempPoints[1].x - this.tempPoints[0].x, 2) +
                Math.pow(this.tempPoints[1].y - this.tempPoints[0].y, 2)
            );
            this.addEntity({
                type: 'dimension',
                points: [...this.tempPoints],
                value: distance,
                layer: this.currentLayer,
                style: this.getCurrentStyle()
            });
            this.tempPoints = [];
            this.isDrawing = false;
            this.saveHistory();
        }
    }

    handleMeasureTool(pos) {
        if (!this.isDrawing) {
            this.tempPoints = [pos];
            this.isDrawing = true;
            document.getElementById('status').textContent = 'Click second point...';
        } else {
            this.tempPoints.push(pos);
            const distance = Math.sqrt(
                Math.pow(this.tempPoints[1].x - this.tempPoints[0].x, 2) +
                Math.pow(this.tempPoints[1].y - this.tempPoints[0].y, 2)
            );
            alert(`Distance: ${distance.toFixed(2)} units`);
            this.tempPoints = [];
            this.isDrawing = false;
            document.getElementById('status').textContent = 'Ready';
        }
    }

    handleSelect(pos) {
        const selected = this.findEntityAtPoint(pos);

        if (selected) {
            if (!this.selectedEntities.includes(selected)) {
                this.selectedEntities = [selected];
            }
        } else {
            this.selectedEntities = [];
        }
    }

    handleMoveTool(pos, phase) {
        if (phase === 'start') {
            if (this.selectedEntities.length > 0) {
                this.isDrawing = true;
                this.tempPoints = [pos];
                this.dragStart = { ...pos };
            }
        } else if (phase === 'move' && this.isDrawing) {
            const dx = pos.x - this.dragStart.x;
            const dy = pos.y - this.dragStart.y;

            this.selectedEntities.forEach(entity => {
                entity.points = entity.points.map(p => ({
                    x: p.x + dx,
                    y: p.y + dy
                }));
            });

            this.dragStart = { ...pos };
        }
    }

    handleRotateTool(pos, phase) {
        if (phase === 'start') {
            if (this.selectedEntities.length > 0) {
                this.isDrawing = true;
                this.tempPoints = [pos];
            }
        } else if (phase === 'rotate' && this.isDrawing) {
            const angle = parseFloat(prompt('Rotation angle (degrees):', '90'));
            if (angle) {
                const rad = angle * Math.PI / 180;
                this.selectedEntities.forEach(entity => {
                    const center = this.getEntityCenter(entity);
                    entity.points = entity.points.map(p => {
                        const dx = p.x - center.x;
                        const dy = p.y - center.y;
                        return {
                            x: center.x + dx * Math.cos(rad) - dy * Math.sin(rad),
                            y: center.y + dx * Math.sin(rad) + dy * Math.cos(rad)
                        };
                    });
                });
            }
            this.isDrawing = false;
            this.saveHistory();
        }
    }

    handleScaleTool(pos, phase) {
        if (phase === 'start') {
            if (this.selectedEntities.length > 0) {
                this.isDrawing = true;
                this.tempPoints = [pos];
            }
        } else if (phase === 'scale' && this.isDrawing) {
            const scale = parseFloat(prompt('Scale factor:', '2.0'));
            if (scale) {
                this.selectedEntities.forEach(entity => {
                    const center = this.getEntityCenter(entity);
                    entity.points = entity.points.map(p => ({
                        x: center.x + (p.x - center.x) * scale,
                        y: center.y + (p.y - center.y) * scale
                    }));
                });
            }
            this.isDrawing = false;
            this.saveHistory();
        }
    }

    finishDrawing() {
        if (this.tempPoints.length < 2) return;

        switch(this.currentTool) {
            case 'line':
                this.addEntity({
                    type: 'line',
                    points: [...this.tempPoints],
                    layer: this.currentLayer,
                    style: this.getCurrentStyle()
                });
                break;
            case 'rectangle':
                const rect = this.createRectangle(this.tempPoints[0], this.tempPoints[1]);
                this.addEntity({
                    type: 'rectangle',
                    points: rect,
                    layer: this.currentLayer,
                    style: this.getCurrentStyle()
                });
                break;
            case 'circle':
                const radius = Math.sqrt(
                    Math.pow(this.tempPoints[1].x - this.tempPoints[0].x, 2) +
                    Math.pow(this.tempPoints[1].y - this.tempPoints[0].y, 2)
                );
                this.addEntity({
                    type: 'circle',
                    center: this.tempPoints[0],
                    radius: radius,
                    layer: this.currentLayer,
                    style: this.getCurrentStyle()
                });
                break;
        }

        this.tempPoints = [];
        this.isDrawing = false;
        this.saveHistory();
    }

    finishTransform() {
        this.isDrawing = false;
        this.saveHistory();
    }

    createRectangle(p1, p2) {
        return [
            { x: p1.x, y: p1.y },
            { x: p2.x, y: p1.y },
            { x: p2.x, y: p2.y },
            { x: p1.x, y: p2.y }
        ];
    }

    getEntityCenter(entity) {
        if (entity.type === 'circle') {
            return entity.center;
        }

        let sumX = 0, sumY = 0;
        entity.points.forEach(p => {
            sumX += p.x;
            sumY += p.y;
        });
        return {
            x: sumX / entity.points.length,
            y: sumY / entity.points.length
        };
    }

    findEntityAtPoint(pos, tolerance = 10) {
        const worldTolerance = tolerance / this.camera.zoom;

        for (let i = this.entities.length - 1; i >= 0; i--) {
            const entity = this.entities[i];
            if (!this.layers[entity.layer].visible) continue;

            if (entity.type === 'circle') {
                const dist = Math.sqrt(
                    Math.pow(pos.x - entity.center.x, 2) +
                    Math.pow(pos.y - entity.center.y, 2)
                );
                if (Math.abs(dist - entity.radius) < worldTolerance) {
                    return entity;
                }
            } else if (entity.points) {
                for (let j = 0; j < entity.points.length - 1; j++) {
                    const p1 = entity.points[j];
                    const p2 = entity.points[j + 1];
                    const dist = this.pointToLineDistance(pos, p1, p2);
                    if (dist < worldTolerance) {
                        return entity;
                    }
                }
            }
        }
        return null;
    }

    pointToLineDistance(p, l1, l2) {
        const A = p.x - l1.x;
        const B = p.y - l1.y;
        const C = l2.x - l1.x;
        const D = l2.y - l1.y;

        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;

        if (lenSq !== 0) param = dot / lenSq;

        let xx, yy;

        if (param < 0) {
            xx = l1.x;
            yy = l1.y;
        } else if (param > 1) {
            xx = l2.x;
            yy = l2.y;
        } else {
            xx = l1.x + param * C;
            yy = l1.y + param * D;
        }

        const dx = p.x - xx;
        const dy = p.y - yy;
        return Math.sqrt(dx * dx + dy * dy);
    }

    getCurrentStyle() {
        return {
            strokeColor: this.strokeColor,
            fillColor: this.fillColor,
            fillEnabled: this.fillEnabled,
            lineWidth: this.lineWidth,
            lineStyle: this.lineStyle
        };
    }

    addEntity(entity) {
        this.entities.push(entity);
    }

    deleteSelected() {
        this.selectedEntities.forEach(entity => {
            const index = this.entities.indexOf(entity);
            if (index > -1) {
                this.entities.splice(index, 1);
            }
        });
        this.selectedEntities = [];
        this.saveHistory();
    }

    cancelCurrentOperation() {
        this.isDrawing = false;
        this.tempPoints = [];
        this.selectedEntities = [];
        document.getElementById('status').textContent = 'Ready';
    }

    setTool(tool) {
        this.currentTool = tool;
        this.cancelCurrentOperation();
        document.getElementById('currentTool').textContent = `Tool: ${tool}`;

        // Update UI
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tool === tool) {
                btn.classList.add('active');
            }
        });
    }

    // History management
    saveHistory() {
        // Remove any future history
        this.history = this.history.slice(0, this.historyIndex + 1);

        // Add current state
        this.history.push(JSON.stringify(this.entities));
        this.historyIndex++;

        // Limit history size
        if (this.history.length > 50) {
            this.history.shift();
            this.historyIndex--;
        }
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.entities = JSON.parse(this.history[this.historyIndex]);
            this.selectedEntities = [];
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.entities = JSON.parse(this.history[this.historyIndex]);
            this.selectedEntities = [];
        }
    }

    // File operations
    newFile() {
        if (confirm('Create new file? Current work will be lost if not saved.')) {
            this.entities = [];
            this.selectedEntities = [];
            this.history = [];
            this.historyIndex = -1;
            this.saveHistory();
        }
    }

    saveFile() {
        const data = {
            version: '1.0',
            layers: this.layers,
            entities: this.entities,
            camera: this.camera
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cad-drawing-${Date.now()}.cad`;
        a.click();
        URL.revokeObjectURL(url);
    }

    loadFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.entities = data.entities || [];
                this.layers = data.layers || this.layers;
                this.camera = data.camera || this.camera;
                this.saveHistory();
            } catch (error) {
                alert('Error loading file: ' + error.message);
            }
        };
        reader.readAsText(file);
    }

    exportSVG() {
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="-500 -500 1000 1000">\n`;

        this.entities.forEach(entity => {
            if (!this.layers[entity.layer].visible) return;

            const style = entity.style;
            const strokeStyle = `stroke="${style.strokeColor}" stroke-width="${style.lineWidth}" fill="${style.fillEnabled ? style.fillColor : 'none'}"`;

            switch(entity.type) {
                case 'line':
                    svg += `  <line x1="${entity.points[0].x}" y1="${entity.points[0].y}" x2="${entity.points[1].x}" y2="${entity.points[1].y}" ${strokeStyle}/>\n`;
                    break;
                case 'polyline':
                case 'rectangle':
                case 'polygon':
                    const points = entity.points.map(p => `${p.x},${p.y}`).join(' ');
                    svg += `  <polygon points="${points}" ${strokeStyle}/>\n`;
                    break;
                case 'circle':
                    svg += `  <circle cx="${entity.center.x}" cy="${entity.center.y}" r="${entity.radius}" ${strokeStyle}/>\n`;
                    break;
                case 'spline':
                    if (entity.points.length > 1) {
                        let path = `M ${entity.points[0].x} ${entity.points[0].y}`;
                        for (let i = 1; i < entity.points.length; i++) {
                            path += ` L ${entity.points[i].x} ${entity.points[i].y}`;
                        }
                        svg += `  <path d="${path}" ${strokeStyle}/>\n`;
                    }
                    break;
            }
        });

        svg += `</svg>`;

        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cad-drawing-${Date.now()}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    }

    exportDXF() {
        let dxf = '0\nSECTION\n2\nENTITIES\n';

        this.entities.forEach(entity => {
            if (!this.layers[entity.layer].visible) return;

            switch(entity.type) {
                case 'line':
                    dxf += '0\nLINE\n';
                    dxf += `8\n${this.layers[entity.layer].name}\n`;
                    dxf += `10\n${entity.points[0].x}\n20\n${entity.points[0].y}\n30\n0.0\n`;
                    dxf += `11\n${entity.points[1].x}\n21\n${entity.points[1].y}\n31\n0.0\n`;
                    break;
                case 'circle':
                    dxf += '0\nCIRCLE\n';
                    dxf += `8\n${this.layers[entity.layer].name}\n`;
                    dxf += `10\n${entity.center.x}\n20\n${entity.center.y}\n30\n0.0\n`;
                    dxf += `40\n${entity.radius}\n`;
                    break;
                case 'polyline':
                case 'rectangle':
                case 'polygon':
                    dxf += '0\nLWPOLYLINE\n';
                    dxf += `8\n${this.layers[entity.layer].name}\n`;
                    dxf += `90\n${entity.points.length}\n`;
                    dxf += '70\n1\n'; // Closed
                    entity.points.forEach(p => {
                        dxf += `10\n${p.x}\n20\n${p.y}\n`;
                    });
                    break;
            }
        });

        dxf += '0\nENDSEC\n0\nEOF\n';

        const blob = new Blob([dxf], { type: 'application/dxf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cad-drawing-${Date.now()}.dxf`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Rendering
    render() {
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
        this.ctx.translate(this.camera.x / this.camera.zoom, this.camera.y / this.camera.zoom);

        // Draw grid
        if (this.showGrid) {
            this.drawGrid();
        }

        // Draw entities
        this.entities.forEach(entity => {
            if (this.layers[entity.layer].visible) {
                this.drawEntity(entity, this.selectedEntities.includes(entity));
            }
        });

        // Draw temporary shapes
        if (this.isDrawing && this.tempPoints.length > 0) {
            this.drawTemporary();
        }

        this.ctx.restore();

        requestAnimationFrame(() => this.render());
    }

    drawGrid() {
        const gridSize = this.gridSize;
        const startX = Math.floor((-this.canvas.width / 2 - this.camera.x) / this.camera.zoom / gridSize) * gridSize;
        const endX = Math.ceil((this.canvas.width / 2 - this.camera.x) / this.camera.zoom / gridSize) * gridSize;
        const startY = Math.floor((-this.canvas.height / 2 - this.camera.y) / this.camera.zoom / gridSize) * gridSize;
        const endY = Math.ceil((this.canvas.height / 2 - this.camera.y) / this.camera.zoom / gridSize) * gridSize;

        this.ctx.strokeStyle = '#2a2a2a';
        this.ctx.lineWidth = 1 / this.camera.zoom;

        for (let x = startX; x <= endX; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, startY);
            this.ctx.lineTo(x, endY);
            this.ctx.stroke();
        }

        for (let y = startY; y <= endY; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(startX, y);
            this.ctx.lineTo(endX, y);
            this.ctx.stroke();
        }

        // Draw axes
        this.ctx.strokeStyle = '#3a3a3a';
        this.ctx.lineWidth = 2 / this.camera.zoom;
        this.ctx.beginPath();
        this.ctx.moveTo(startX, 0);
        this.ctx.lineTo(endX, 0);
        this.ctx.moveTo(0, startY);
        this.ctx.lineTo(0, endY);
        this.ctx.stroke();
    }

    drawEntity(entity, selected = false) {
        const style = entity.style;

        this.ctx.strokeStyle = selected ? '#00ff00' : style.strokeColor;
        this.ctx.lineWidth = style.lineWidth / this.camera.zoom;
        this.ctx.fillStyle = style.fillColor;

        // Set line style
        if (style.lineStyle === 'dashed') {
            this.ctx.setLineDash([10 / this.camera.zoom, 5 / this.camera.zoom]);
        } else if (style.lineStyle === 'dotted') {
            this.ctx.setLineDash([2 / this.camera.zoom, 5 / this.camera.zoom]);
        } else {
            this.ctx.setLineDash([]);
        }

        switch(entity.type) {
            case 'line':
                this.ctx.beginPath();
                this.ctx.moveTo(entity.points[0].x, entity.points[0].y);
                this.ctx.lineTo(entity.points[1].x, entity.points[1].y);
                this.ctx.stroke();
                break;

            case 'polyline':
            case 'spline':
                if (entity.points.length > 1) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(entity.points[0].x, entity.points[0].y);
                    for (let i = 1; i < entity.points.length; i++) {
                        this.ctx.lineTo(entity.points[i].x, entity.points[i].y);
                    }
                    this.ctx.stroke();
                }
                break;

            case 'rectangle':
            case 'polygon':
                this.ctx.beginPath();
                this.ctx.moveTo(entity.points[0].x, entity.points[0].y);
                for (let i = 1; i < entity.points.length; i++) {
                    this.ctx.lineTo(entity.points[i].x, entity.points[i].y);
                }
                this.ctx.closePath();
                if (style.fillEnabled) this.ctx.fill();
                this.ctx.stroke();
                break;

            case 'circle':
                this.ctx.beginPath();
                this.ctx.arc(entity.center.x, entity.center.y, entity.radius, 0, Math.PI * 2);
                if (style.fillEnabled) this.ctx.fill();
                this.ctx.stroke();
                break;

            case 'arc':
                if (entity.points.length === 3) {
                    const center = entity.points[0];
                    const r1 = Math.sqrt(Math.pow(entity.points[1].x - center.x, 2) + Math.pow(entity.points[1].y - center.y, 2));
                    const angle1 = Math.atan2(entity.points[1].y - center.y, entity.points[1].x - center.x);
                    const angle2 = Math.atan2(entity.points[2].y - center.y, entity.points[2].x - center.x);
                    this.ctx.beginPath();
                    this.ctx.arc(center.x, center.y, r1, angle1, angle2);
                    this.ctx.stroke();
                }
                break;

            case 'dimension':
                if (entity.points.length === 2) {
                    const p1 = entity.points[0];
                    const p2 = entity.points[1];

                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();

                    // Draw arrows
                    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
                    const arrowSize = 10 / this.camera.zoom;

                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p1.x + Math.cos(angle - 2.8) * arrowSize, p1.y + Math.sin(angle - 2.8) * arrowSize);
                    this.ctx.lineTo(p1.x + Math.cos(angle + 2.8) * arrowSize, p1.y + Math.sin(angle + 2.8) * arrowSize);
                    this.ctx.closePath();
                    this.ctx.fill();

                    // Draw text
                    this.ctx.save();
                    this.ctx.scale(1 / this.camera.zoom, 1 / this.camera.zoom);
                    this.ctx.fillStyle = '#ffffff';
                    this.ctx.font = '14px Arial';
                    const midX = ((p1.x + p2.x) / 2) * this.camera.zoom;
                    const midY = ((p1.y + p2.y) / 2) * this.camera.zoom;
                    this.ctx.fillText(entity.value.toFixed(2), midX, midY - 5);
                    this.ctx.restore();
                }
                break;
        }

        this.ctx.setLineDash([]);
    }

    drawTemporary() {
        this.ctx.strokeStyle = '#00aaff';
        this.ctx.lineWidth = 2 / this.camera.zoom;
        this.ctx.setLineDash([5 / this.camera.zoom, 5 / this.camera.zoom]);

        switch(this.currentTool) {
            case 'line':
                if (this.tempPoints.length === 2) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.tempPoints[0].x, this.tempPoints[0].y);
                    this.ctx.lineTo(this.tempPoints[1].x, this.tempPoints[1].y);
                    this.ctx.stroke();
                }
                break;

            case 'rectangle':
                if (this.tempPoints.length === 2) {
                    const rect = this.createRectangle(this.tempPoints[0], this.tempPoints[1]);
                    this.ctx.beginPath();
                    this.ctx.moveTo(rect[0].x, rect[0].y);
                    for (let i = 1; i < rect.length; i++) {
                        this.ctx.lineTo(rect[i].x, rect[i].y);
                    }
                    this.ctx.closePath();
                    this.ctx.stroke();
                }
                break;

            case 'circle':
                if (this.tempPoints.length === 2) {
                    const radius = Math.sqrt(
                        Math.pow(this.tempPoints[1].x - this.tempPoints[0].x, 2) +
                        Math.pow(this.tempPoints[1].y - this.tempPoints[0].y, 2)
                    );
                    this.ctx.beginPath();
                    this.ctx.arc(this.tempPoints[0].x, this.tempPoints[0].y, radius, 0, Math.PI * 2);
                    this.ctx.stroke();
                }
                break;

            case 'polyline':
            case 'spline':
                if (this.tempPoints.length > 0) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.tempPoints[0].x, this.tempPoints[0].y);
                    for (let i = 1; i < this.tempPoints.length; i++) {
                        this.ctx.lineTo(this.tempPoints[i].x, this.tempPoints[i].y);
                    }
                    this.ctx.lineTo(this.mouse.worldX, this.mouse.worldY);
                    this.ctx.stroke();
                }
                break;
        }

        // Draw points
        this.ctx.fillStyle = '#00aaff';
        this.tempPoints.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 5 / this.camera.zoom, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.setLineDash([]);
    }
}

// Initialize the application
let cadEngine;

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('cadCanvas');
    cadEngine = new CADEngine(canvas);

    // Setup UI event listeners
    document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
        btn.addEventListener('click', () => {
            cadEngine.setTool(btn.dataset.tool);
        });
    });

    document.getElementById('newFile').addEventListener('click', () => cadEngine.newFile());
    document.getElementById('saveFile').addEventListener('click', () => cadEngine.saveFile());
    document.getElementById('exportSVG').addEventListener('click', () => cadEngine.exportSVG());
    document.getElementById('exportDXF').addEventListener('click', () => cadEngine.exportDXF());
    document.getElementById('undo').addEventListener('click', () => cadEngine.undo());
    document.getElementById('redo').addEventListener('click', () => cadEngine.redo());
    document.getElementById('deleteBtn').addEventListener('click', () => cadEngine.deleteSelected());

    // File input
    document.getElementById('openFile').addEventListener('click', () => {
        document.getElementById('fileInput').click();
    });

    document.getElementById('fileInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            cadEngine.loadFile(file);
        }
    });

    // Grid controls
    document.getElementById('snapToGrid').addEventListener('change', (e) => {
        cadEngine.snapToGrid = e.target.checked;
    });

    document.getElementById('showGrid').addEventListener('change', (e) => {
        cadEngine.showGrid = e.target.checked;
    });

    document.getElementById('gridSize').addEventListener('change', (e) => {
        cadEngine.gridSize = parseInt(e.target.value);
    });

    // Style controls
    document.getElementById('strokeColor').addEventListener('change', (e) => {
        cadEngine.strokeColor = e.target.value;
    });

    document.getElementById('fillColor').addEventListener('change', (e) => {
        cadEngine.fillColor = e.target.value;
    });

    document.getElementById('fillEnabled').addEventListener('change', (e) => {
        cadEngine.fillEnabled = e.target.checked;
    });

    document.getElementById('lineWidth').addEventListener('change', (e) => {
        cadEngine.lineWidth = parseInt(e.target.value);
    });

    document.getElementById('lineStyle').addEventListener('change', (e) => {
        cadEngine.lineStyle = e.target.value;
    });

    // Layer management
    document.getElementById('addLayer').addEventListener('click', () => {
        const name = prompt('Layer name:', `Layer ${cadEngine.layers.length + 1}`);
        if (name) {
            cadEngine.layers.push({ name, visible: true, locked: false });
            updateLayersUI();
        }
    });

    function updateLayersUI() {
        const container = document.getElementById('layers');
        container.innerHTML = '';

        cadEngine.layers.forEach((layer, index) => {
            const div = document.createElement('div');
            div.className = 'layer-item' + (index === cadEngine.currentLayer ? ' active' : '');
            div.dataset.layer = index;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'layer-visible';
            checkbox.checked = layer.visible;
            checkbox.addEventListener('change', () => {
                layer.visible = checkbox.checked;
            });

            const span = document.createElement('span');
            span.className = 'layer-name';
            span.textContent = layer.name;

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'layer-delete';
            deleteBtn.textContent = '×';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (cadEngine.layers.length > 1) {
                    cadEngine.layers.splice(index, 1);
                    if (cadEngine.currentLayer >= cadEngine.layers.length) {
                        cadEngine.currentLayer = cadEngine.layers.length - 1;
                    }
                    updateLayersUI();
                }
            });

            div.appendChild(checkbox);
            div.appendChild(span);
            div.appendChild(deleteBtn);

            div.addEventListener('click', () => {
                cadEngine.currentLayer = index;
                updateLayersUI();
            });

            container.appendChild(div);
        });
    }

    updateLayersUI();

    // Precision input
    document.getElementById('applyPrecise').addEventListener('click', () => {
        const x = parseFloat(document.getElementById('preciseX').value);
        const y = parseFloat(document.getElementById('preciseY').value);

        if (!isNaN(x) && !isNaN(y) && cadEngine.selectedEntities.length > 0) {
            const entity = cadEngine.selectedEntities[0];
            const center = cadEngine.getEntityCenter(entity);
            const dx = x - center.x;
            const dy = y - center.y;

            entity.points = entity.points.map(p => ({
                x: p.x + dx,
                y: p.y + dy
            }));

            cadEngine.saveHistory();
        }
    });

    // Update precision inputs when selection changes
    setInterval(() => {
        if (cadEngine.selectedEntities.length > 0) {
            const center = cadEngine.getEntityCenter(cadEngine.selectedEntities[0]);
            document.getElementById('preciseX').value = center.x.toFixed(2);
            document.getElementById('preciseY').value = center.y.toFixed(2);
        }
    }, 100);
});
