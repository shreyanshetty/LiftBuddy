const crypto = require("crypto");

function getSecret(secretName, fallbackValue) {
  return process.env[secretName] || fallbackValue;
}

function getEncryptionKey() {
  return crypto
    .createHash("sha256")
    .update(getSecret("HEVY_ENCRYPTION_SECRET", "development-hevy-encryption-secret"))
    .digest();
}

function encryptValue(value) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);

  return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
}

function decryptValue(value) {
  const [ivHex, encryptedHex] = String(value).split(":");
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

function hashApiKey(apiKey) {
  return crypto.createHash("sha256").update(String(apiKey)).digest("hex");
}

module.exports = {
  encryptValue,
  decryptValue,
  hashApiKey,
};
