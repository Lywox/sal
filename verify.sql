BEGIN;
DO $$
DECLARE
 p jsonb := jsonb_build_object('time',now(),'update',-101,'user',-123,'chat',-55,
 'original','Kart, ödəniş','lang','az','reason','ok','category','billing','route','classify');
 r jsonb;
BEGIN
 r:=record_ticket(p);
 ASSERT r->>'category'='billing' AND r->>'id' IS NOT NULL;
 ASSERT record_ticket(p) IS NULL;
 ASSERT (intake(p||'{"route":"history"}'))->>'history' LIKE '%Kart, ödəniş';
 ASSERT (intake(p||'{"route":"history","user":-999}'))->>'history'='';
 FOR i IN 1..4 LOOP
   ASSERT intake(p)->>'route'='classify';
 END LOOP;
 ASSERT intake(p)->>'route'='limit';
END $$;
ROLLBACK;
