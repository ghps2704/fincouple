import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { CategoryTotal } from '../../types'
import { formatCurrency, formatPercent } from '../../lib/formatters'
import { Card } from '../ui/Card'

interface CategoryPieChartProps {
  data: CategoryTotal[]
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: CategoryTotal }> }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload
    return (
      <div className="bg-white dark:bg-surface border border-border-light dark:border-border rounded-xl p-3 shadow-lg text-sm">
        <p className="font-semibold text-slate-700 dark:text-slate-200">{item.label}</p>
        <p className="text-expense font-bold">{formatCurrency(item.total)}</p>
        <p className="text-slate-400 text-xs">{formatPercent(item.percentage)} do total</p>
      </div>
    )
  }
  return null
}

export function CategoryPieChart({ data }: CategoryPieChartProps) {
  return (
    <Card className="flex flex-col">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
        Gastos por Categoria
      </h3>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
          Sem gastos neste mês
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="total"
              nameKey="label"
            >
              {data.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-xs text-slate-500 dark:text-slate-400">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}
