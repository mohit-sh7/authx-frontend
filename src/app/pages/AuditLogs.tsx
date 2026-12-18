import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, Download } from 'lucide-react';
import { mockAuditEvents } from '../lib/mock-data';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { toast } from 'sonner';

const eventTypes = [
  'all',
  'user.login',
  'user.created',
  'session.revoked',
  'mfa.enabled',
  'mfa.disabled',
];

export function AuditLogsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('all');

  const filteredEvents = mockAuditEvents.filter((event) => {
    const matchesSearch =
      event.actor.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.actor.ip?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesEventType =
      selectedEventType === 'all' || event.event === selectedEventType;
    return matchesSearch && matchesEventType;
  });

  const handleExport = () => {
    toast.success('Exporting audit logs...', {
      description: 'Your CSV file will download shortly',
    });
  };

  const getEventColor = (event: string) => {
    if (event.includes('login') || event.includes('created')) return 'bg-green-100 text-green-700';
    if (event.includes('revoked') || event.includes('deleted')) return 'bg-red-100 text-red-700';
    if (event.includes('enabled') || event.includes('updated')) return 'bg-blue-100 text-blue-700';
    return 'bg-neutral-100 text-neutral-700';
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">Audit Logs</h1>
          <p className="text-neutral-500">Track all events and activities in your organization</p>
        </div>

        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <Input
                placeholder="Search by email or IP address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={selectedEventType} onValueChange={setSelectedEventType}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type === 'all' ? 'All Events' : type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Metadata</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event, index) => (
                  <motion.tr
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <TableCell>
                      <Badge className={`${getEventColor(event.event)} hover:${getEventColor(event.event)}`}>
                        {event.event}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {event.actor.email || 'System'}
                    </TableCell>
                    <TableCell className="font-mono text-sm text-neutral-600">
                      {event.actor.ip || '—'}
                    </TableCell>
                    <TableCell>
                      {event.metadata && Object.keys(event.metadata).length > 0 ? (
                        <div className="text-sm text-neutral-600">
                          {Object.entries(event.metadata).map(([key, value]) => (
                            <div key={key}>
                              <span className="font-medium">{key}:</span>{' '}
                              {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-600">
                      {new Date(event.timestamp).toLocaleString()}
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredEvents.length === 0 && (
            <div className="text-center py-12 text-neutral-500">
              No audit events found matching your filters.
            </div>
          )}

          <div className="mt-6 flex items-center justify-between text-sm text-neutral-500">
            <span>Showing {filteredEvents.length} of {mockAuditEvents.length} events</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
