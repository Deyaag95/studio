
"use client"

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, toDate } from 'date-fns';
import type { MaintenanceAction } from "@/lib/types";

interface MaintenanceChartProps {
  actions: MaintenanceAction[];
}

const isValidDate = (date: any) => {
  return date && !isNaN(new Date(date).getTime());
};

export default function MaintenanceChart({ actions }: MaintenanceChartProps) {
  const chartData = React.useMemo(() => {
    const validActions = actions.filter(a => isValidDate(a.date));
    if (validActions.length === 0) {
      return [];
    }
    
    // Determine the date range from the actions
    const dates = validActions.map(a => toDate(new Date(a.date)));
    const startDate = startOfWeek(dates.reduce((a, b) => a < b ? a : b));
    const endDate = endOfWeek(dates.reduce((a, b) => a > b ? a : b));

    // Create an interval of days for the chart
    const dateInterval = eachDayOfInterval({ start: startDate, end: endDate });

    // Group actions by day
    const groupedByDay = dateInterval.map(day => {
      const formattedDay = format(day, 'yyyy-MM-dd');
      const actionsOnDay = validActions.filter(a => format(new Date(a.date), 'yyyy-MM-dd') === formattedDay);
      return {
        date: format(day, 'MMM d'),
        Pending: actionsOnDay.filter(a => a.status === 'Pending').length,
        Done: actionsOnDay.filter(a => a.status === 'Done').length,
      };
    });

    return groupedByDay;
  }, [actions]);

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={chartData}
          margin={{
            top: 5, right: 30, left: 20, bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="Pending" fill="#f59e0b" name="Pending" />
          <Bar dataKey="Done" fill="hsl(var(--primary))" name="Done" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
