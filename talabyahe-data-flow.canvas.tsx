import {
  Card,
  CardBody,
  CardHeader,
  H1,
  H2,
  Stack,
  Text,
  useHostTheme,
} from 'cursor/canvas';

type Point = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
type LabelPlacement = 'above' | 'below' | 'left' | 'right';

type ArrowDef = {
  points: Point[];
  label?: string;
  labelPos?: Point;
  labelPlace?: LabelPlacement;
  dashed?: boolean;
};

function estimateLabelWidth(text: string): number {
  return Math.max(44, text.length * 5.4 + 10);
}

function boxAnchor(box: Box, side: 'left' | 'right' | 'top' | 'bottom', ratio = 0.5): Point {
  switch (side) {
    case 'left':
      return { x: box.x, y: box.y + box.h * ratio };
    case 'right':
      return { x: box.x + box.w, y: box.y + box.h * ratio };
    case 'top':
      return { x: box.x + box.w * ratio, y: box.y };
    case 'bottom':
      return { x: box.x + box.w * ratio, y: box.y + box.h };
  }
}

function polylinePath(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

function routeBusBelow(from: Point, to: Point, busY: number, dropX?: number): Point[] {
  const dx = dropX ?? from.x;
  return [from, { x: dx, y: from.y }, { x: dx, y: busY }, { x: to.x, y: busY }, to];
}

function routeBusAbove(from: Point, to: Point, busY: number, riseX?: number): Point[] {
  const rx = riseX ?? from.x;
  return [from, { x: rx, y: from.y }, { x: rx, y: busY }, { x: to.x, y: busY }, to];
}

function Entity({ x, y, w, h, label, fill, stroke, text }: Box & { label: string; fill: string; stroke: string; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fill={text} fontSize={13} fontWeight={600}>
        {label}
      </text>
    </g>
  );
}

function Process({
  x, y, w, h, num, title, headerFill, bodyFill, stroke, onAccent, bodyText,
}: Box & { num: string; title: string; headerFill: string; bodyFill: string; stroke: string; onAccent: string; bodyText: string }) {
  const r = 10;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} ry={r} fill={bodyFill} stroke={stroke} strokeWidth={1.5} />
      <path
        d={`M ${x} ${y + 28} H ${x + w} V ${y + r} Q ${x + w} ${y} ${x + w - r} ${y} H ${x + r} Q ${x} ${y} ${x} ${y + r} Z`}
        fill={headerFill}
      />
      <text x={x + 12} y={y + 19} fill={onAccent} fontSize={12} fontWeight={700}>{num}</text>
      <text x={x + w / 2} y={y + 52} textAnchor="middle" fill={bodyText} fontSize={12} fontWeight={600}>{title}</text>
    </g>
  );
}

function DataStore({ x, y, w, h, label, fill, stroke, text }: Box & { label: string; fill: string; stroke: string; text: string }) {
  const cap = 14;
  return (
    <g>
      <path d={`M ${x + cap} ${y} H ${x + w} V ${y + h} H ${x} V ${y} H ${x + cap}`} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <line x1={x} y1={y} x2={x + cap} y2={y} stroke={stroke} strokeWidth={1.5} />
      <line x1={x} y1={y + h} x2={x + cap} y2={y + h} stroke={stroke} strokeWidth={1.5} />
      <text x={x + w / 2 + 4} y={y + h / 2 + 4} textAnchor="middle" fill={text} fontSize={10.5} fontWeight={600}>{label}</text>
    </g>
  );
}

function FlowPath({ points, stroke, dashed = false }: { points: Point[]; stroke: string; dashed?: boolean }) {
  return (
    <path
      d={polylinePath(points)}
      fill="none"
      stroke={stroke}
      strokeWidth={1.2}
      strokeDasharray={dashed ? '6 5' : undefined}
      markerEnd="url(#arrowhead)"
    />
  );
}

function FlowLabel({
  x, y, text, bg, color, stroke, place = 'above',
}: { x: number; y: number; text: string; bg: string; color: string; stroke: string; place?: LabelPlacement }) {
  const fontSize = 9;
  const padY = 3;
  const width = estimateLabelWidth(text);
  const height = fontSize + padY * 2;
  const gap = 7;
  let rx = x - width / 2;
  let ry = place === 'above' ? y - height - gap : place === 'below' ? y + gap : y - height / 2;
  if (place === 'left') rx = x - width - gap;
  if (place === 'right') rx = x + gap;
  return (
    <g>
      <rect x={rx} y={ry} width={width} height={height} fill={bg} stroke={stroke} strokeWidth={0.75} rx={3} />
      <text x={rx + width / 2} y={ry + height - padY - 1} textAnchor="middle" fill={color} fontSize={fontSize}>{text}</text>
    </g>
  );
}

function DfdDiagram() {
  const theme = useHostTheme();
  const entityFill = theme.bg.elevated;
  const processBody = theme.fill.secondary;
  const processHeader = theme.accent.primary;
  const storeFill = theme.fill.tertiary;
  const stroke = theme.stroke.primary;
  const labelText = theme.text.secondary;
  const mainText = theme.text.primary;
  const onAccent = theme.text.onAccent;
  const labelBg = theme.bg.editor;
  const zoneStroke = theme.stroke.secondary;

  // ── Server databases (central DB — left column) ──
  const d1: Box = { x: 40, y: 130, w: 172, h: 40 };
  const d2: Box = { x: 40, y: 188, w: 172, h: 40 };
  const d3: Box = { x: 40, y: 246, w: 172, h: 40 };
  const d5: Box = { x: 40, y: 304, w: 172, h: 40 };

  // ── Device database (conductor phone) ──
  const d4: Box = { x: 268, y: 620, w: 172, h: 40 };

  // ── External entities ──
  const conductor: Box = { x: 268, y: 720, w: 118, h: 48 };
  const admin: Box = { x: 1100, y: 360, w: 118, h: 48 };

  // ── Processes ──
  const p1: Box = { x: 620, y: 120, w: 230, h: 66 };
  const p2: Box = { x: 620, y: 230, w: 230, h: 66 };
  const p3: Box = { x: 620, y: 340, w: 230, h: 66 };
  const p4: Box = { x: 620, y: 450, w: 230, h: 66 };
  const p5: Box = { x: 620, y: 560, w: 230, h: 66 };

  const arrows: ArrowDef[] = [
    // Conductor ↔ processes (bottom buses)
    { points: routeBusBelow(boxAnchor(conductor, 'right', 0.15), boxAnchor(p1, 'bottom', 0.2), 778, 382), label: 'Employee ID', labelPos: { x: 520, y: 778 }, labelPlace: 'above' },
    { points: routeBusBelow(boxAnchor(p1, 'bottom', 0.1), boxAnchor(conductor, 'right', 0.28), 766, 600), label: 'Session', labelPos: { x: 520, y: 766 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(conductor, 'right', 0.38), boxAnchor(p2, 'bottom', 0.35), 754, 394), label: 'Route + Bus', labelPos: { x: 520, y: 754 }, labelPlace: 'above' },
    { points: routeBusBelow(boxAnchor(p2, 'bottom', 0.1), boxAnchor(conductor, 'right', 0.46), 742, 612), label: 'Trip started', labelPos: { x: 520, y: 742 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(conductor, 'right', 0.56), boxAnchor(p3, 'bottom', 0.5), 730, 406), label: 'Stops + discount', labelPos: { x: 520, y: 730 }, labelPlace: 'above' },
    { points: routeBusBelow(boxAnchor(p3, 'bottom', 0.1), boxAnchor(conductor, 'right', 0.64), 718, 624), label: 'Ticket + receipt', labelPos: { x: 520, y: 718 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(conductor, 'right', 0.74), boxAnchor(p2, 'bottom', 0.88), 706, 418), label: 'End trip', labelPos: { x: 520, y: 706 }, labelPlace: 'above' },
    { points: routeBusBelow(boxAnchor(p2, 'bottom', 0.88), boxAnchor(conductor, 'right', 0.82), 694, 636), label: 'Earnings', labelPos: { x: 520, y: 694 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(conductor, 'right', 0.9), boxAnchor(p5, 'bottom', 0.25), 682, 430), label: 'Incident report', labelPos: { x: 520, y: 682 }, labelPlace: 'above' },

    // Server DB ↔ processes (top buses)
    { points: routeBusAbove(boxAnchor(d1, 'right', 0.5), boxAnchor(p1, 'left', 0.3), 108, 220), label: 'Read / verify', labelPos: { x: 340, y: 108 }, labelPlace: 'above' },
    { points: routeBusAbove(boxAnchor(d2, 'right', 0.5), boxAnchor(p2, 'left', 0.3), 218, 228), label: 'Route + bus', labelPos: { x: 350, y: 218 }, labelPlace: 'above' },
    { points: routeBusAbove(boxAnchor(d3, 'right', 0.5), boxAnchor(p3, 'left', 0.3), 328, 236), label: 'Lookup fare', labelPos: { x: 360, y: 328 }, labelPlace: 'above' },
    { points: routeBusAbove(boxAnchor(d5, 'right', 0.5), boxAnchor(p4, 'left', 0.3), 418, 246), label: 'Tickets', labelPos: { x: 370, y: 418 }, labelPlace: 'above' },
    { points: routeBusAbove(boxAnchor(d2, 'right', 0.5), boxAnchor(p4, 'left', 0.82), 428, 256), label: 'Active buses', labelPos: { x: 380, y: 428 }, labelPlace: 'above' },
    { points: routeBusAbove(boxAnchor(d5, 'right', 0.5), boxAnchor(p5, 'left', 0.82), 538, 266), label: 'Earnings', labelPos: { x: 390, y: 538 }, labelPlace: 'above' },

    // Device DB ↔ trip/ticket processes
    { points: routeBusAbove(boxAnchor(d4, 'top', 0.5), boxAnchor(p2, 'left', 0.12), 568, 354), label: 'Active trip', labelPos: { x: 420, y: 568 }, labelPlace: 'above' },
    { points: routeBusAbove(boxAnchor(p2, 'left', 0.12), boxAnchor(d4, 'top', 0.3), 558, 610), labelPos: { x: 430, y: 558 }, labelPlace: 'below' },
    { points: routeBusAbove(boxAnchor(p3, 'left', 0.12), boxAnchor(d4, 'top', 0.7), 548, 620), label: 'Store tickets', labelPos: { x: 440, y: 548 }, labelPlace: 'below' },
    { points: routeBusAbove(boxAnchor(p5, 'left', 0.12), boxAnchor(d5, 'right', 0.5), 548, 600), label: 'Save report', labelPos: { x: 450, y: 548 }, labelPlace: 'above' },

    // Sync: device cache → central DB
    {
      points: [
        boxAnchor(d4, 'left', 0.5),
        { x: 220, y: boxAnchor(d4, 'left', 0.5).y },
        { x: 220, y: 324 },
        boxAnchor(d5, 'left', 0.5),
      ],
      label: 'Sync when online',
      labelPos: { x: 200, y: 470 },
      labelPlace: 'left',
      dashed: true,
    },

    // Admin ↔ processes
    { points: routeBusAbove(boxAnchor(admin, 'left', 0.35), boxAnchor(p4, 'right', 0.5), 438, 1050), label: 'View dashboard', labelPos: { x: 920, y: 438 }, labelPlace: 'above' },
    { points: routeBusBelow(boxAnchor(p4, 'right', 0.82), boxAnchor(admin, 'left', 0.62), 628, 1020), label: 'Live stats', labelPos: { x: 920, y: 628 }, labelPlace: 'below' },
    { points: routeBusAbove(boxAnchor(admin, 'left', 0.52), boxAnchor(p5, 'right', 0.5), 548, 1040), label: 'Manage records', labelPos: { x: 920, y: 548 }, labelPlace: 'above' },
    { points: routeBusBelow(boxAnchor(admin, 'left', 0.72), boxAnchor(p5, 'right', 0.2), 616, 1030), label: 'Generate report', labelPos: { x: 920, y: 616 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(p5, 'right', 0.82), boxAnchor(admin, 'left', 0.88), 604, 1010), label: 'Export .xlsx', labelPos: { x: 920, y: 604 }, labelPlace: 'below' },

    // Admin writes to server DB
    { points: routeBusBelow(boxAnchor(p5, 'bottom', 0.15), boxAnchor(d1, 'bottom', 0.5), 818, 660), label: 'Update D1', labelPos: { x: 420, y: 818 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(p5, 'bottom', 0.5), boxAnchor(d2, 'bottom', 0.5), 830, 680), label: 'Update D2', labelPos: { x: 420, y: 830 }, labelPlace: 'below' },
    { points: routeBusBelow(boxAnchor(p5, 'bottom', 0.85), boxAnchor(d3, 'bottom', 0.5), 842, 700), label: 'Update D3', labelPos: { x: 420, y: 842 }, labelPlace: 'below' },
  ];

  return (
    <svg viewBox="0 0 1260 860" width="100%" style={{ maxWidth: 1260, display: 'block' }}>
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={stroke} />
        </marker>
      </defs>

      <text x={630} y={34} textAnchor="middle" fill={mainText} fontSize={17} fontWeight={700}>
        TalaByahe — Level 1 Data Flow Diagram
      </text>
      <text x={630} y={54} textAnchor="middle" fill={labelText} fontSize={11}>
        Conductor mobile app + Admin web portal + Central server database + Device offline cache
      </text>

      {/* Server DB zone */}
      <rect x={28} y={100} width={196} height={262} fill="none" stroke={zoneStroke} strokeWidth={1} strokeDasharray="4 4" rx={6} />
      <text x={36} y={116} fill={labelText} fontSize={10} fontWeight={700}>CENTRAL SERVER DATABASE</text>

      {/* Device DB zone */}
      <rect x={256} y={604} width={196} height={68} fill="none" stroke={zoneStroke} strokeWidth={1} strokeDasharray="4 4" rx={6} />
      <text x={264} y={618} fill={labelText} fontSize={10} fontWeight={700}>DEVICE (CONDUCTOR PHONE)</text>

      <g>{arrows.map((a, i) => <FlowPath key={i} points={a.points} stroke={stroke} dashed={a.dashed} />)}</g>

      <DataStore {...d1} label="D1 Employees" fill={storeFill} stroke={stroke} text={mainText} />
      <DataStore {...d2} label="D2 Routes & Buses" fill={storeFill} stroke={stroke} text={mainText} />
      <DataStore {...d3} label="D3 Fare Matrix" fill={storeFill} stroke={stroke} text={mainText} />
      <DataStore {...d5} label="D5 Tickets & Reports" fill={storeFill} stroke={stroke} text={mainText} />
      <DataStore {...d4} label="D4 Local Trip Cache" fill={storeFill} stroke={stroke} text={mainText} />

      <Entity {...conductor} label="Conductor" fill={entityFill} stroke={stroke} text={mainText} />
      <Entity {...admin} label="Admin" fill={entityFill} stroke={stroke} text={mainText} />

      <Process {...p1} num="1.0" title="Authentication" headerFill={processHeader} bodyFill={processBody} stroke={stroke} onAccent={onAccent} bodyText={mainText} />
      <Process {...p2} num="2.0" title="Trip Management" headerFill={processHeader} bodyFill={processBody} stroke={stroke} onAccent={onAccent} bodyText={mainText} />
      <Process {...p3} num="3.0" title="Fare & Ticketing" headerFill={processHeader} bodyFill={processBody} stroke={stroke} onAccent={onAccent} bodyText={mainText} />
      <Process {...p4} num="4.0" title="Live Monitoring" headerFill={processHeader} bodyFill={processBody} stroke={stroke} onAccent={onAccent} bodyText={mainText} />
      <Process {...p5} num="5.0" title="Config & Reporting" headerFill={processHeader} bodyFill={processBody} stroke={stroke} onAccent={onAccent} bodyText={mainText} />

      <g>
        {arrows.map((a, i) =>
          a.label && a.labelPos ? (
            <FlowLabel key={i} x={a.labelPos.x} y={a.labelPos.y} text={a.label} bg={labelBg} color={labelText} stroke={stroke} place={a.labelPlace} />
          ) : null,
        )}
      </g>

      <text x={620} y={108} fill={labelText} fontSize={10} fontWeight={600}>PROCESSES</text>
      <text x={1100} y={350} fill={labelText} fontSize={10} fontWeight={600}>ADMIN (WEB)</text>
    </svg>
  );
}

const flows = [
  { step: 'Sign in', actor: 'Conductor', process: '1.0 Authentication', data: 'Employee ID verified against D1 on the server; session created on device.' },
  { step: 'Start trip', actor: 'Conductor', process: '2.0 Trip Management', data: 'Route/bus read from D2; active trip written to D4 on the phone.' },
  { step: 'Issue ticket', actor: 'Conductor', process: '3.0 Fare & Ticketing', data: 'Fare from D3; ticket saved to D4; receipt shown on conductor app.' },
  { step: 'Sync', actor: 'System', process: 'Background sync', data: 'When online, D4 uploads tickets/trips to D5 on the central server.' },
  { step: 'End trip', actor: 'Conductor', process: '2.0 Trip Management', data: 'Earnings summary shown; D4 cleared after sync.' },
  { step: 'Issue report', actor: 'Conductor', process: '5.0 Config & Reporting', data: 'Incident report saved to D5.' },
  { step: 'Monitor', actor: 'Admin', process: '4.0 Live Monitoring', data: 'Reads D2 and D5 for live dashboard.' },
  { step: 'Configure', actor: 'Admin', process: '5.0 Config & Reporting', data: 'CRUD on D1, D2, D3; reports exported from D5.' },
];

export default function TalabyaheDataFlowCanvas() {
  const theme = useHostTheme();

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1260 }}>
      <Stack gap={6}>
        <H1>TalaByahe Data Flow (with database)</H1>
        <Text style={{ color: theme.text.secondary }}>
          D1, D2, D3, and D5 live on the central server. D4 is the offline cache on the conductor&apos;s phone.
          Conductor and Admin never connect to databases directly — only through processes.
        </Text>
      </Stack>

      <Card>
        <CardBody style={{ padding: 12, overflowX: 'auto' }}>
          <DfdDiagram />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Database placement" />
        <CardBody>
          <Stack gap={8}>
            <Text style={{ color: theme.text.secondary }}>
              Left dashed box = Central Server Database (D1 Employees, D2 Routes &amp; Buses, D3 Fare Matrix, D5 Tickets &amp; Reports).
            </Text>
            <Text style={{ color: theme.text.secondary }}>
              Lower dashed box = Device storage (D4 Local Trip Cache on the conductor phone). Dashed arrow D4 → D5 = sync when online.
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Legend" />
        <CardBody>
          <Text style={{ color: theme.text.secondary }}>
            Square = external entity · Rounded box = process · Open-ended box = data store · Dashed arrow = sync / offline path
          </Text>
        </CardBody>
      </Card>

      <Stack gap={12}>
        <H2>End-to-end flows</H2>
        {flows.map((f) => (
          <Card key={f.step} size="sm">
            <CardHeader title={`${f.step} — ${f.actor}`} subtitle={f.process} />
            <CardBody><Text style={{ color: theme.text.secondary }}>{f.data}</Text></CardBody>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
