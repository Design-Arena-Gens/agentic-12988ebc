(function(){
  const canvas = document.getElementById('planCanvas');
  const ctx = canvas.getContext('2d');
  const scaleInput = document.getElementById('scale');
  const scaleValue = document.getElementById('scaleValue');
  const downloadBtn = document.getElementById('downloadBtn');
  const resetBtn = document.getElementById('resetBtn');

  // Design parameters (feet)
  const hall = { length: 24, width: 12 };
  const room = { length: 12, width: 11 };
  const stair = { length: 6, width: 8 }; // assumed practical size inside hall corner
  const total = { length: hall.length, width: room.width + hall.width + room.width }; // 24 ? 34

  // Rendering parameters
  let S = parseInt(scaleInput.value, 10); // pixels per foot
  const margin = 40; // px around drawing

  function feetToPx(ft) { return ft * S; }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function setupCanvasSize() {
    const widthPx = feetToPx(total.length) + margin * 2;
    const heightPx = feetToPx(total.width) + margin * 2 + 80; // room for bottom dims/text
    canvas.width = Math.max(700, Math.ceil(widthPx));
    canvas.height = Math.max(520, Math.ceil(heightPx));
  }

  function drawRect(x, y, w, h, opts = {}) {
    const { fill = null, stroke = '#1e293b', lineWidth = 3 } = opts;
    ctx.save();
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  function drawLabel(text, x, y, align = 'center') {
    ctx.save();
    ctx.font = '12px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawDimensionLine(x1, y1, x2, y2, label) {
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;

    // line
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    // arrows
    const arrowSize = 6;
    function drawArrow(px, py, angle){
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - arrowSize*Math.cos(angle - Math.PI/6), py - arrowSize*Math.sin(angle - Math.PI/6));
      ctx.moveTo(px, py);
      ctx.lineTo(px - arrowSize*Math.cos(angle + Math.PI/6), py - arrowSize*Math.sin(angle + Math.PI/6));
      ctx.stroke();
    }
    const angle = Math.atan2(y2 - y1, x2 - x1);
    drawArrow(x1, y1, angle + Math.PI);
    drawArrow(x2, y2, angle);

    // label
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    drawLabel(label, midX, midY - 10);

    ctx.restore();
  }

  function drawPlan() {
    setupCanvasSize();
    clearCanvas();

    const originX = margin;
    const originY = margin + 20; // leave top for labels

    // Outer boundary (building footprint): 24' ? 34'
    const outerX = originX;
    const outerY = originY;
    const outerW = feetToPx(total.length);
    const outerH = feetToPx(total.width);
    drawRect(outerX, outerY, outerW, outerH, { fill: '#ffffff', stroke: '#475569', lineWidth: 2 });

    // Compute band positions along Y: [top rooms][hall][bottom rooms]
    const topBandH = feetToPx(room.width);
    const hallBandH = feetToPx(hall.width);
    const bottomBandH = feetToPx(room.width);

    // Hall rectangle inside outer
    const hallX = outerX;
    const hallY = outerY + topBandH;
    const hallW = feetToPx(hall.length);
    const hallH = hallBandH;
    drawRect(hallX, hallY, hallW, hallH, { fill: '#e0f2fe', stroke: '#0ea5e9', lineWidth: 3 });
    drawLabel('Hall 24? ? 12?', hallX + hallW/2, hallY + hallH/2);

    // Top rooms: two rooms 12? ? 11?
    const roomTopY = outerY;
    const roomBottomY = outerY + topBandH + hallBandH; // not used directly

    const roomA = { x: outerX, y: roomTopY, w: feetToPx(room.length), h: topBandH };
    const roomB = { x: outerX + feetToPx(room.length), y: roomTopY, w: feetToPx(room.length), h: topBandH };

    drawRect(roomA.x, roomA.y, roomA.w, roomA.h, { fill: '#f1f5f9', stroke: '#334155', lineWidth: 3 });
    drawRect(roomB.x, roomB.y, roomB.w, roomB.h, { fill: '#f1f5f9', stroke: '#334155', lineWidth: 3 });
    drawLabel('Room 12? ? 11?', roomA.x + roomA.w/2, roomA.y + roomA.h/2);
    drawLabel('Room 12? ? 11?', roomB.x + roomB.w/2, roomB.y + roomB.h/2);

    // Bottom rooms: two rooms 12? ? 11?
    const bottomY = outerY + topBandH + hallBandH;
    const roomC = { x: outerX, y: bottomY, w: feetToPx(room.length), h: bottomBandH };
    const roomD = { x: outerX + feetToPx(room.length), y: bottomY, w: feetToPx(room.length), h: bottomBandH };

    drawRect(roomC.x, roomC.y, roomC.w, roomC.h, { fill: '#f1f5f9', stroke: '#334155', lineWidth: 3 });
    drawRect(roomD.x, roomD.y, roomD.w, roomD.h, { fill: '#f1f5f9', stroke: '#334155', lineWidth: 3 });
    drawLabel('Room 12? ? 11?', roomC.x + roomC.w/2, roomC.y + roomC.h/2);
    drawLabel('Room 12? ? 11?', roomD.x + roomD.w/2, roomD.y + roomD.h/2);

    // Stair in one corner of the hall (use top-left corner inside hall)
    const stairX = hallX + 0; // starting at hall's left edge
    const stairY = hallY + 0; // starting at hall's top edge
    const stairW = feetToPx(stair.length);
    const stairH = feetToPx(stair.width);
    drawRect(stairX, stairY, stairW, stairH, { fill: '#fde68a', stroke: '#d97706', lineWidth: 2.5 });
    drawLabel('Stair', stairX + stairW/2, stairY + stairH/2);

    // Main dimensions around the outer footprint
    // Horizontal (top): 24? overall
    const dimTopY = outerY - 18;
    drawDimensionLine(outerX, dimTopY, outerX + outerW, dimTopY, '24?');

    // Vertical (left): 34? overall
    const dimLeftX = outerX - 18;
    drawDimensionLine(dimLeftX, outerY, dimLeftX, outerY + outerH, '34?');

    // Internal band labels on right
    const rightX = outerX + outerW + 8;
    drawLabel('11? (Top Rooms)', rightX, outerY + topBandH/2, 'left');
    drawLabel('12? (Hall)', rightX, hallY + hallH/2, 'left');
    drawLabel('11? (Bottom Rooms)', rightX, bottomY + bottomBandH/2, 'left');

    // Footer note
    drawLabel('Ceiling Height: 11?6? (reference)', outerX + outerW/2, outerY + outerH + 30);
  }

  function downloadPNG(){
    const link = document.createElement('a');
    link.download = 'ground-floor-plan.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  // Events
  scaleInput.addEventListener('input', () => {
    S = parseInt(scaleInput.value, 10);
    scaleValue.textContent = String(S);
    drawPlan();
  });
  downloadBtn.addEventListener('click', downloadPNG);
  resetBtn.addEventListener('click', () => {
    scaleInput.value = 18;
    S = 18;
    scaleValue.textContent = '18';
    drawPlan();
  });

  // Initial render
  drawPlan();
})();
