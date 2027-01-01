-- RAG V4 assistant identity and persisted retrieval scopes.
-- Additive, idempotent, and safe for legacy conversations.

ALTER TABLE IF EXISTS ai_conversations
  ADD COLUMN IF NOT EXISTS assistant_id varchar(24) NOT NULL DEFAULT 'beauty';

ALTER TABLE IF EXISTS ai_messages
  ADD COLUMN IF NOT EXISTS assistant_id varchar(24) NOT NULL DEFAULT 'beauty';

DO $$
BEGIN
  IF to_regclass('ai_conversations') IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint WHERE conname = 'ai_conversations_assistant_id_check'
    ) THEN
      ALTER TABLE ai_conversations
        ADD CONSTRAINT ai_conversations_assistant_id_check
        CHECK (assistant_id IN ('skin', 'hair', 'beauty'));
    END IF;
  END IF;
END $$;

ALTER TABLE IF EXISTS rag_knowledge_records
  ADD COLUMN IF NOT EXISTS assistant_scopes jsonb NOT NULL DEFAULT '["beauty"]'::jsonb;

ALTER TABLE IF EXISTS rag_knowledge_chunks
  ADD COLUMN IF NOT EXISTS assistant_scopes jsonb NOT NULL DEFAULT '["beauty"]'::jsonb;

UPDATE rag_knowledge_records
SET assistant_scopes = COALESCE(metadata->'assistantScopes', assistant_scopes)
WHERE metadata ? 'assistantScopes';

UPDATE rag_knowledge_chunks
SET assistant_scopes = COALESCE(metadata->'assistantScopes', assistant_scopes)
WHERE metadata ? 'assistantScopes';

-- The assistant API currently stores conversations in the compatibility
-- app_records table. Backfill identity there as well for existing users.
UPDATE app_records
SET data = jsonb_set(COALESCE(data, '{}'::jsonb), '{assistantId}', '"beauty"'::jsonb, true),
    updated_at = now()
WHERE model_name = 'AssistantConversation'
  AND NOT (COALESCE(data, '{}'::jsonb) ? 'assistantId');

UPDATE app_records
SET data = jsonb_set(
  COALESCE(data, '{}'::jsonb),
  '{messages}',
  (
    SELECT COALESCE(jsonb_agg(
      CASE
        WHEN jsonb_typeof(message) = 'object' AND NOT (message ? 'assistantId')
          THEN message || '{"assistantId":"beauty"}'::jsonb
        ELSE message
      END
    ), '[]'::jsonb)
    FROM jsonb_array_elements(COALESCE(data->'messages', '[]'::jsonb)) AS message
  ),
  true
),
updated_at = now()
WHERE model_name = 'AssistantConversation'
  AND jsonb_typeof(COALESCE(data->'messages', '[]'::jsonb)) = 'array';
