-- Create table for freelancer requests from potential clients
CREATE TABLE public.freelancer_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  personnummer TEXT NOT NULL,
  company TEXT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  budget TEXT NOT NULL,
  timeline TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.freelancer_requests ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public form submission)
CREATE POLICY "Anyone can submit a request"
ON public.freelancer_requests
FOR INSERT
WITH CHECK (true);

-- Only admins can view requests
CREATE POLICY "Admins can view all requests"
ON public.freelancer_requests
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update requests
CREATE POLICY "Admins can update requests"
ON public.freelancer_requests
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can delete requests
CREATE POLICY "Admins can delete requests"
ON public.freelancer_requests
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_freelancer_requests_updated_at
BEFORE UPDATE ON public.freelancer_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();