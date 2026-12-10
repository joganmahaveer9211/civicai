import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PRIORITY_COLORS, STATUS_COLORS } from '../constants';
import { Empty } from './ui';

const PALETTE = ['#1d4ed8', '#16a34a', '#f59e0b', '#0ea5e9', '#8b5cf6', '#64748b'];

function ChartCard({ title, children }) {
  return (
    <div className="card-civic h-100">
      <h6 className="text-navy mb-3">{title}</h6>
      <div style={{ width: '100%', height: 260 }}>{children}</div>
    </div>
  );
}

const BarBox = ({ data, colors }) => (
  <ResponsiveContainer>
    <BarChart data={data} margin={{ left: -15 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
        {data.map((d, i) => <Cell key={d.name} fill={colors ? colors[d.name] : PALETTE[i % PALETTE.length]} />)}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

const PieBox = ({ data }) => (
  <ResponsiveContainer>
    <PieChart>
      <Pie data={data} dataKey="count" nameKey="name" outerRadius={90} label={({ count }) => count}>
        {data.map((d, i) => <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />)}
      </Pie>
      <Tooltip />
      <Legend wrapperStyle={{ fontSize: 12 }} />
    </PieChart>
  </ResponsiveContainer>
);

// data = response of GET /analytics/charts/
export default function ChartsPanel({ data }) {
  if (!data || data.total === 0) {
    return <div className="card-civic"><Empty title="No complaint data yet">Charts will appear once complaints are submitted.</Empty></div>;
  }
  return (
    <div className="row g-3">
      <div className="col-12 col-xl-6"><ChartCard title="Complaints by category"><BarBox data={data.by_category} /></ChartCard></div>
      <div className="col-12 col-xl-6"><ChartCard title="Complaints by priority"><BarBox data={data.by_priority} colors={PRIORITY_COLORS} /></ChartCard></div>
      <div className="col-12 col-xl-6"><ChartCard title="Complaints by status"><BarBox data={data.by_status} colors={STATUS_COLORS} /></ChartCard></div>
      <div className="col-12 col-xl-6"><ChartCard title="Complaints by department"><PieBox data={data.by_department} /></ChartCard></div>
    </div>
  );
}
