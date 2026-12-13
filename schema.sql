CREATE TABLE IF NOT EXISTS arrivals (
 user_id bigint NOT NULL, received timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS arrivals_by_user ON arrivals(user_id,received);
CREATE TABLE IF NOT EXISTS tickets (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 update_id bigint UNIQUE NOT NULL, created_at timestamptz NOT NULL,
 user_id bigint NOT NULL, username text, chat_id bigint NOT NULL,
 category text NOT NULL CHECK(category IN ('billing','technical','general','fallback')),
 original_message text NOT NULL, language text NOT NULL, reason text NOT NULL
);
CREATE INDEX IF NOT EXISTS recent ON tickets(user_id,chat_id,id DESC);

CREATE OR REPLACE FUNCTION intake(p jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE u bigint := (p->>'user')::bigint; h text;
BEGIN
 PERFORM pg_advisory_xact_lock(u);
 DELETE FROM arrivals WHERE received <= clock_timestamp()-interval '60 seconds';
 IF (SELECT count(*) FROM arrivals WHERE user_id=u)>=5 THEN
   RETURN p || '{"route":"limit"}'::jsonb;
 END IF;
 INSERT INTO arrivals(user_id) VALUES(u);
 IF p->>'route'='history' THEN
   SELECT string_agg('#'||id||' · '||category||' — '||left(original_message,120), E'\n' ORDER BY id DESC) INTO h
   FROM (SELECT * FROM tickets WHERE user_id=u AND chat_id=(p->>'chat')::bigint ORDER BY id DESC LIMIT 5) t;
   RETURN p || jsonb_build_object('history',coalesce(h,''));
 END IF;
 RETURN p;
END $$;

CREATE OR REPLACE FUNCTION record_ticket(p jsonb) RETURNS jsonb LANGUAGE sql AS $$
 INSERT INTO tickets(update_id,created_at,user_id,username,chat_id,category,original_message,language,reason)
 VALUES ((p->>'update')::bigint,(p->>'time')::timestamptz,(p->>'user')::bigint,p->>'username',
 (p->>'chat')::bigint,p->>'category',p->>'original',p->>'lang',p->>'reason')
 ON CONFLICT (update_id) DO NOTHING RETURNING p || jsonb_build_object('id',id)
$$;
