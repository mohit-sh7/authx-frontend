import { LucideIcon } from 'lucide-react';
import { Card } from './ui/card';
import { motion } from 'framer-motion';

interface MetricCardProps {
  label: string;
  value: number | string;
  change: string;
  icon: LucideIcon;
}

export function MetricCard({ label, value, change, icon: Icon }: MetricCardProps) {
  const isPositive = change.startsWith('+');

  return (
    <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-white to-neutral-50/50 dark:from-neutral-900 dark:to-neutral-800/50 backdrop-blur-xl shadow-lg shadow-neutral-200/50 dark:shadow-neutral-950/50 hover:shadow-xl hover:shadow-neutral-300/50 dark:hover:shadow-neutral-900/50 transition-all duration-300 group">
      {/* Gradient background effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/5 dark:to-purple-500/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500" />
      
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-2">{label}</p>
            <motion.p 
              className="text-4xl font-bold bg-gradient-to-r from-neutral-900 to-neutral-600 dark:from-white dark:to-neutral-300 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {value.toLocaleString()}
            </motion.p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 dark:shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
            <Icon className="w-7 h-7 text-white" />
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
            isPositive 
              ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' 
              : 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400'
          }`}>
            {change}
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">from last month</span>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </Card>
  );
}