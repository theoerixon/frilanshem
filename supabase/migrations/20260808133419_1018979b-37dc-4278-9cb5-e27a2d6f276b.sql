REVOKE EXECUTE ON FUNCTION public.get_my_watch_email_status(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_watch_email_status(integer) TO authenticated;