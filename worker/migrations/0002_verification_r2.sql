CREATE TABLE IF NOT EXISTS verification_document_refs (
  userId TEXT PRIMARY KEY,
  identityDocumentType TEXT NOT NULL
    CHECK(identityDocumentType IN ('NID', 'BIRTH_CERTIFICATE')),
  identityFrontKey TEXT NOT NULL,
  identityBackKey TEXT,
  studentIdFrontKey TEXT NOT NULL,
  studentIdBackKey TEXT,
  selfieKey TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS profile_picture_refs (
  userId TEXT PRIMARY KEY,
  objectKey TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS google_identities (
  googleSubject TEXT PRIMARY KEY,
  userId TEXT NOT NULL UNIQUE,
  createdAt TEXT NOT NULL,
  FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO google_identities (googleSubject, userId, createdAt)
SELECT json_extract(data, '$.googleSubject'), id, createdAt
FROM users
WHERE json_extract(data, '$.googleSubject') IS NOT NULL;
