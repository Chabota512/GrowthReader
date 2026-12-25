import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface HeatMapCalendarProps {
  data: Array<{
    date: string;
    count: number;
  }>;
  maxCount?: number;
  loading?: boolean;
}

export function HeatMapCalendar({ data, maxCount, loading = false }: HeatMapCalendarProps) {
  const { weeks, months, calculatedMaxCount } = useMemo(() => {
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - 364);
    
    const dataMap = new Map(
      data.map((d) => [new Date(d.date).toDateString(), d.count])
    );
    
    const weeks: Array<Array<{ date: Date; count: number }>> = [];
    let currentWeek: Array<{ date: Date; count: number }> = [];
    const months: Array<{ name: string; startCol: number }> = [];
    let lastMonth = -1;
    let calculatedMaxCount = maxCount || 1;

    for (let i = 0; i < 365; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dateString = date.toDateString();
      const count = dataMap.get(dateString) || 0;
      
      if (count > calculatedMaxCount && !maxCount) {
        calculatedMaxCount = count;
      }

      const month = date.getMonth();
      if (month !== lastMonth) {
        months.push({
          name: date.toLocaleDateString('default', { month: 'short' }),
          startCol: weeks.length,
        });
        lastMonth = month;
      }

      currentWeek.push({ date, count });
      
      if (date.getDay() === 6 || i === 364) {
        weeks.push([...currentWeek]);
        currentWeek = [];
      }
    }

    return { weeks, months, calculatedMaxCount };
  }, [data, maxCount]);

  const getIntensityClass = (count: number) => {
    if (count === 0) return 'bg-muted';
    const intensity = Math.min(Math.ceil((count / calculatedMaxCount) * 4), 4);
    
    switch (intensity) {
      case 1: return 'bg-primary/20';
      case 2: return 'bg-primary/40';
      case 3: return 'bg-primary/60';
      case 4: return 'bg-primary/80';
      default: return 'bg-muted';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="heatmap-calendar">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Activity Heatmap</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <div className="flex gap-1 mb-2 text-xs text-muted-foreground">
              {months.map((month, index) => (
                <div
                  key={index}
                  style={{ marginLeft: index === 0 ? 0 : `${(month.startCol - (months[index - 1]?.startCol || 0)) * 12}px` }}
                >
                  {month.name}
                </div>
              ))}
            </div>
            
            <div className="flex gap-1">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => (
                    <div
                      key={dayIndex}
                      className={`w-3 h-3 rounded-sm ${getIntensityClass(day.count)} hover-elevate cursor-pointer transition-transform hover:scale-150`}
                      title={`${day.date.toLocaleDateString()}: ${day.count} action${day.count !== 1 ? 's' : ''}`}
                      data-testid={`heatmap-day-${day.date.toISOString().split('T')[0]}`}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
              <span>Less</span>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`w-3 h-3 rounded-sm ${
                      level === 0 ? 'bg-muted' : `bg-primary/${level * 20}`
                    }`}
                  />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
