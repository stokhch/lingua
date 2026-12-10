CREATE TABLE public.lingva_storage_version (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  format smallint NOT NULL CHECK (format IN (0, 1)),
  revision uuid NOT NULL
);

CREATE TABLE public.lingva_collections (
  name text PRIMARY KEY
);

CREATE TABLE public.lingva_metadata (
  name text PRIMARY KEY,
  data jsonb
);

CREATE TABLE public.lingva_users (
  id text PRIMARY KEY,
  email text,
  name text,
  password_hash text,
  created_at bigint,
  data jsonb NOT NULL
);

CREATE TABLE public.lingva_user_state (
  user_id text PRIMARY KEY REFERENCES public.lingva_users(id),
  data jsonb
);

CREATE TABLE public.lingva_user_links (
  user_id text NOT NULL REFERENCES public.lingva_users(id),
  kind text NOT NULL CHECK (kind IN ('friends', 'blocked')),
  position integer NOT NULL,
  target_id text,
  data jsonb,
  PRIMARY KEY (user_id, kind, position)
);

CREATE TABLE public.lingva_sessions (
  token text PRIMARY KEY,
  user_id text,
  expires_at bigint,
  data jsonb
);

CREATE TABLE public.lingva_friend_requests (
  position integer PRIMARY KEY,
  sender_id text,
  recipient_id text,
  created_at bigint,
  data jsonb
);

CREATE TABLE public.lingva_duels (
  id text PRIMARY KEY,
  sender_id text,
  recipient_id text,
  created_at bigint,
  data jsonb NOT NULL
);

CREATE TABLE public.lingva_classes (
  id text PRIMARY KEY,
  owner_id text,
  code text,
  name text,
  created_at bigint,
  data jsonb NOT NULL
);

CREATE TABLE public.lingva_class_members (
  class_id text NOT NULL REFERENCES public.lingva_classes(id),
  position integer NOT NULL,
  user_id text,
  data jsonb,
  PRIMARY KEY (class_id, position)
);

CREATE TABLE public.lingva_class_contests (
  class_id text NOT NULL REFERENCES public.lingva_classes(id),
  position integer NOT NULL,
  data jsonb,
  PRIMARY KEY (class_id, position)
);

CREATE TABLE public.lingva_conversations (
  id text PRIMARY KEY,
  first_user_id text,
  second_user_id text,
  created_at bigint,
  last_message_at bigint,
  data jsonb NOT NULL
);

CREATE TABLE public.lingva_messages (
  conversation_id text NOT NULL REFERENCES public.lingva_conversations(id),
  position bigint NOT NULL,
  message_id text,
  sender_id text,
  sent_at bigint,
  body text,
  data jsonb,
  PRIMARY KEY (conversation_id, position)
);

CREATE TABLE public.lingva_message_reads (
  conversation_id text NOT NULL REFERENCES public.lingva_conversations(id),
  user_id text NOT NULL,
  read_at bigint,
  data jsonb,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE public.lingva_reaction_owners (
  owner_id text PRIMARY KEY
);

CREATE TABLE public.lingva_reaction_events (
  owner_id text NOT NULL REFERENCES public.lingva_reaction_owners(owner_id),
  event_key text NOT NULL,
  PRIMARY KEY (owner_id, event_key)
);

CREATE TABLE public.lingva_reactions (
  owner_id text NOT NULL,
  event_key text NOT NULL,
  actor_id text NOT NULL,
  reaction text,
  created_at bigint,
  data jsonb,
  PRIMARY KEY (owner_id, event_key, actor_id),
  FOREIGN KEY (owner_id, event_key) REFERENCES public.lingva_reaction_events(owner_id, event_key)
);

CREATE TABLE public.lingva_reports (
  position integer PRIMARY KEY,
  report_id text,
  reporter_id text,
  subject_id text,
  status text,
  created_at bigint,
  data jsonb
);

-- Previous versions can start against the legacy table. Reject their writes after cutover.
CREATE FUNCTION public.lingva_guard_legacy_write()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.lingva_storage_version WHERE singleton AND format = 1) THEN
    RAISE EXCEPTION 'Lingua is using normalized storage. Run the storage rollback before using a legacy writer.'
      USING ERRCODE = '55000';
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER lingva_guard_legacy_write
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON public.lingva_store
  FOR EACH STATEMENT EXECUTE FUNCTION public.lingva_guard_legacy_write();
