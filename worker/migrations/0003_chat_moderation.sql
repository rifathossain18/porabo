ALTER TABLE users ADD COLUMN bannedAt TEXT;
ALTER TABLE users ADD COLUMN banReason TEXT;

CREATE TABLE IF NOT EXISTS chat_conversations (
  id TEXT PRIMARY KEY,
  applicationId TEXT NOT NULL UNIQUE,
  postId TEXT NOT NULL,
  studentId TEXT NOT NULL,
  tutorId TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  lastMessageAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_studentId ON chat_conversations(studentId);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_tutorId ON chat_conversations(tutorId);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_expiry ON chat_conversations(lastMessageAt);

INSERT OR IGNORE INTO chat_conversations
  (id, applicationId, postId, studentId, tutorId, createdAt, lastMessageAt)
SELECT 'chat_' || a.id, a.id, a.postId, p.studentId, a.tutorId,
       a.createdAt, a.updatedAt
FROM tuition_applications a
JOIN tuition_posts p ON p.id = a.postId
WHERE a.status IN ('PENDING', 'ACCEPTED')
  AND julianday(a.updatedAt) >= julianday('now', '-30 days');

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  conversationId TEXT NOT NULL,
  senderId TEXT NOT NULL,
  body TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  FOREIGN KEY(conversationId) REFERENCES chat_conversations(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversationId ON chat_messages(conversationId, createdAt);
CREATE INDEX IF NOT EXISTS idx_chat_messages_expiry ON chat_messages(expiresAt);

CREATE TABLE IF NOT EXISTS chat_reports (
  id TEXT PRIMARY KEY,
  conversationId TEXT NOT NULL,
  reporterId TEXT NOT NULL,
  reportedUserId TEXT NOT NULL,
  reportedMessageId TEXT,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'REVIEWED')),
  createdAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chat_reports_status ON chat_reports(status, createdAt);
