import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface ChartData {
  name: string;
  value: number;
}

interface StatsChartProps {
  data: ChartData[];
  title: string;
}

export default function StatsChart({ data, title }: StatsChartProps) {
  return (
    <div className="parchment-card rounded-2xl p-6">
      <h3 className="font-medieval mb-4 text-xl font-bold">{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(217, 119, 6, 0.2)" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1c130c',
              borderColor: '#d97706',
              borderRadius: '12px',
              color: '#fef3c7',
            }}
          />
          <Bar dataKey="value" name="Кількість сувоїв" fill="#d97706" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}