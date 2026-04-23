'use client';

import { useState } from 'react';
import { Bot, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { getRidePlanningAssistance } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

export function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setResponse('');
    setApiError(null);

    try {
      const result = await getRidePlanningAssistance(query);

      if (result.success) {
        setResponse(result.response || '');
      } else {
        setApiError(result.error || "An unexpected error occurred.");
      }
    } catch (err: any) {
      setApiError("GenAI service is currently unavailable. Please check your API keys.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg z-50"
          size="icon"
        >
          <Bot className="h-6 w-6" />
          <span className="sr-only">Open AI Assistant</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Ride Planning Assistant
            </DialogTitle>
            <DialogDescription>
              Ask anything about your trip, from packing tips to the best pit
              stops.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Textarea
              id="query"
              placeholder="e.g., 'What are some fun things to do in Hyderabad?'"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              rows={4}
              disabled={isLoading}
            />
            {apiError && (
              <div className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 p-3 rounded border border-destructive/20 animate-in fade-in slide-in-from-top-1">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}
            {response && (
              <div className="prose prose-sm max-h-48 overflow-y-auto rounded-md border bg-muted p-4">
                <p className="whitespace-pre-wrap">{response}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Ask Assistant
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
