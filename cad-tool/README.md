# ProCAD - Professional CAD Engineering Tool

A powerful yet simple-to-use web-based CAD (Computer-Aided Design) engineering tool for creating and editing technical drawings.

## Features

### Drawing Tools
- **Line** - Draw precise straight lines
- **Polyline** - Create connected line segments
- **Rectangle** - Draw rectangles with perfect corners
- **Circle** - Create circles by center and radius
- **Arc** - Draw circular arcs
- **Polygon** - Create regular polygons (hexagons, octagons, etc.)
- **Spline** - Draw smooth curves through multiple points
- **Text** - Add text annotations (planned)

### Editing Tools
- **Select** - Click to select entities for editing
- **Move** - Drag selected entities to new positions
- **Rotate** - Rotate entities around their center
- **Scale** - Resize entities proportionally
- **Mirror** - Flip entities horizontally or vertically
- **Offset** - Create parallel copies of lines/curves
- **Delete** - Remove selected entities

### Measurement Tools
- **Dimension** - Add dimensional annotations with measurements
- **Measure** - Measure distance between two points

### Advanced Features
- **Grid System** - Adjustable grid with snap-to-grid functionality
- **Layers** - Organize drawings on multiple layers
- **Precision Input** - Enter exact coordinates and dimensions
- **Undo/Redo** - Full history with 50-step undo
- **Zoom & Pan** - Navigate large drawings easily
- **File Management** - Save/load native CAD format
- **Export** - Export to SVG and DXF formats

### Professional Features
- Multiple line styles (solid, dashed, dotted)
- Customizable line widths
- Fill colors for closed shapes
- Stroke colors
- Layer visibility control
- Grid size adjustment
- Snap-to-grid toggle

## Getting Started

### Installation

1. Simply open `index.html` in a modern web browser
2. No installation or dependencies required
3. Works completely offline

### Quick Start

1. **Select a drawing tool** from the left toolbar
2. **Click on the canvas** to place points
3. **Use the right panel** to adjust colors and styles
4. **Save your work** using the File menu

## Usage Guide

### Basic Drawing

#### Drawing a Line
1. Click the Line tool (or press `L`)
2. Click once for the start point
3. Click again for the end point

#### Drawing a Rectangle
1. Click the Rectangle tool (or press `R`)
2. Click and drag to define the rectangle
3. Release to finish

#### Drawing a Circle
1. Click the Circle tool (or press `C`)
2. Click once for the center
3. Click again to set the radius

#### Drawing a Polygon
1. Click the Polygon tool
2. Click where you want the polygon center
3. Enter the number of sides
4. Enter the radius

#### Drawing Polylines and Splines
1. Click the Polyline or Spline tool
2. Click to add each point
3. Press `ESC` or select another tool to finish

### Editing

#### Selecting Objects
1. Click the Select tool (or press `V`)
2. Click on any entity to select it
3. Selected entities appear in green

#### Moving Objects
1. Select one or more entities
2. Click the Move tool (or press `M`)
3. Click and drag to move
4. Release to finish

#### Rotating Objects
1. Select one or more entities
2. Click the Rotate tool
3. Click to start rotation
4. Enter the rotation angle in degrees
5. Objects rotate around their center

#### Scaling Objects
1. Select one or more entities
2. Click the Scale tool
3. Click to start scaling
4. Enter the scale factor (e.g., 2.0 for double size)

#### Deleting Objects
1. Select one or more entities
2. Press `Delete` or `Backspace`
3. Or click the Delete button

### Navigation

#### Panning
- Hold `Shift` + drag with left mouse
- Or use middle mouse button and drag

#### Zooming
- Use mouse wheel to zoom in/out
- Zoom centers on cursor position

### Working with Layers

1. **Add a new layer**: Click "+ Add Layer"
2. **Switch layers**: Click on a layer name
3. **Hide/show layer**: Toggle the checkbox
4. **Delete layer**: Click the × button
5. **Active layer**: Highlighted in blue

### Precision Input

Use the Precision Input panel to:
1. Move entities to exact coordinates
2. Set precise lengths
3. Set precise angles

### Measurements

#### Measuring Distance
1. Click the Measure tool
2. Click two points
3. Distance displays in a popup

#### Adding Dimensions
1. Click the Dimension tool
2. Click two points to dimension
3. Dimension line with measurement appears

### Grid and Snapping

- **Toggle Grid**: Check/uncheck "Show Grid"
- **Toggle Snapping**: Check/uncheck "Snap to Grid"
- **Adjust Grid Size**: Change the grid size value
- Default grid: 20 units

### Styling

Adjust the appearance of entities:
- **Stroke Color**: Outline color
- **Fill Color**: Interior color
- **Fill Enabled**: Toggle fill on/off
- **Line Width**: Thickness (1-20)
- **Line Style**: Solid, dashed, or dotted

### File Operations

#### New File
- Click "New" or press `Ctrl+N`
- Confirms before clearing current work

#### Save File
- Click "Save" or press `Ctrl+S`
- Saves as `.cad` JSON format
- Preserves all layers, entities, and camera position

#### Open File
- Click "Open" or press `Ctrl+O`
- Select a `.cad` file
- Loads all content

#### Export SVG
- Click "SVG" to export as Scalable Vector Graphics
- Compatible with Illustrator, Inkscape, web browsers
- Preserves vectors and styling

#### Export DXF
- Click "DXF" to export as Drawing Exchange Format
- Compatible with AutoCAD, SolidWorks, other CAD software
- Industry-standard format

## Keyboard Shortcuts

### Tools
- `V` - Select tool
- `L` - Line tool
- `P` - Polyline tool
- `R` - Rectangle tool
- `C` - Circle tool
- `A` - Arc tool
- `S` - Spline tool
- `T` - Text tool
- `M` - Move tool

### Actions
- `Delete`/`Backspace` - Delete selected
- `Ctrl+Z` - Undo
- `Ctrl+Y` - Redo
- `Ctrl+S` - Save
- `Ctrl+O` - Open
- `Ctrl+N` - New file
- `ESC` - Cancel current operation

### Navigation
- `Shift+Drag` - Pan view
- `Mouse Wheel` - Zoom in/out

## Tips and Best Practices

### For Engineering Drawings

1. **Use Grid Snapping** for precise alignment
2. **Organize with Layers** - separate layers for dimensions, annotations, main geometry
3. **Set Grid Size** appropriately for your scale (10 for fine detail, 50 for large drawings)
4. **Use Dimensions** instead of manual text for measurements
5. **Save frequently** - use Ctrl+S often

### For Complex Drawings

1. **Start with rough layout** using polylines
2. **Refine with precise tools** like lines and circles
3. **Use layers** to separate different components
4. **Add dimensions last** after geometry is finalized
5. **Export to SVG** for documentation
6. **Export to DXF** for further CAD work

### Performance Tips

1. **Hide unused layers** to improve rendering speed
2. **Use appropriate zoom levels** - zoom in for detail work
3. **Organize entities on layers** for better management
4. **Delete unused entities** to keep file size small

## Technical Details

### File Format

CAD files are saved in JSON format with the following structure:

```json
{
  "version": "1.0",
  "layers": [...],
  "entities": [...],
  "camera": {...}
}
```

### Supported Entity Types

- Line
- Polyline
- Rectangle
- Circle
- Arc
- Polygon
- Spline
- Dimension

### Export Formats

- **SVG**: Full styling support, web-compatible
- **DXF**: AutoCAD compatible, industry standard
- **Native CAD**: Complete with layers and history

### Browser Compatibility

- Chrome/Edge: Fully supported
- Firefox: Fully supported
- Safari: Fully supported
- Modern browsers with HTML5 Canvas support

## Advanced Usage

### Programmatic Extension

The CAD engine can be extended by modifying `cad-engine.js`:

```javascript
// Add custom entity types
cadEngine.addEntity({
    type: 'custom',
    points: [...],
    customData: {...}
});

// Add custom rendering
cadEngine.drawEntity = function(entity) {
    // Custom rendering logic
};
```

### Custom Tools

Add new tools by:
1. Adding a button to the toolbar in `index.html`
2. Implementing the tool handler in `cad-engine.js`
3. Adding the keyboard shortcut

### Integration

Integrate with other systems:
- Load/save to server via AJAX
- Import/export additional formats
- Add database connectivity
- Implement collaborative editing

## Troubleshooting

### Issue: Grid not visible
- Solution: Check "Show Grid" is enabled
- Try increasing grid size if zoomed out far

### Issue: Snapping not working
- Solution: Check "Snap to Grid" is enabled
- Verify grid size is appropriate for your zoom level

### Issue: Can't select entities
- Solution: Ensure Select tool is active (press V)
- Check if the layer is visible

### Issue: Undo not working
- Solution: History only stores last 50 actions
- Older actions are automatically removed

### Issue: Export fails
- Solution: Check browser allows downloads
- Verify entities exist on visible layers

## Future Enhancements

Potential features for future versions:
- Text annotations
- Bezier curves
- Hatching and patterns
- Boolean operations (union, subtract, intersect)
- Constraints system (parallel, perpendicular, equal length)
- Parametric dimensions
- 3D extrusion
- PDF export
- PNG/JPEG raster export
- Copy/paste functionality
- Group/ungroup entities
- Align and distribute tools
- Symbol libraries
- Template system

## Credits

ProCAD - Professional CAD Engineering Tool
Built with HTML5 Canvas and vanilla JavaScript
No external dependencies required

## License

This project is open source and available for personal and commercial use.

## Support

For issues, questions, or contributions, please visit the project repository.

---

**Version**: 1.0
**Last Updated**: 2025
**Compatibility**: All modern browsers with HTML5 Canvas support
