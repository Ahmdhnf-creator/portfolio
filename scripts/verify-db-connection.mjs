// Verifikasi koneksi DB (task 022): menjalankan `SELECT 1` sungguhan ke
// DATABASE_URL (transaction pooler) dan DIRECT_URL via protokol Postgres
// asli (SSLRequest -> TLS -> SCRAM-SHA-256 -> query).
//
// Hanya memakai modul bawaan Node (net/tls/crypto) — TIDAK menambah
// dependency, TIDAK menampilkan kredensial (hanya PASS/FAIL).
// Jalankan: node scripts/verify-db-connection.mjs
import net from "node:net";
import tls from "node:tls";
import crypto from "node:crypto";
import fs from "node:fs";

const envPath = new URL("../.env.local", import.meta.url);
const env = {};
for (const ln of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const m = ln.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
}

function parseUrl(u) {
  const x = new URL(u);
  return {
    host: x.hostname,
    port: Number(x.port || 5432),
    user: decodeURIComponent(x.username),
    password: decodeURIComponent(x.password),
    database: (x.pathname || "/postgres").slice(1) || "postgres",
  };
}

const xor = (a, b) => Buffer.from(a.map((v, i) => v ^ b[i]));
const hmac = (k, d) => crypto.createHmac("sha256", k).update(d).digest();

function scramProof(cfg, clientNonce, serverFirst, clientFirstBare) {
  const attrs = Object.fromEntries(
    serverFirst.split(",").map((p) => [p[0], p.slice(2)]),
  );
  const serverNonce = attrs.r;
  if (!serverNonce.startsWith(clientNonce)) throw new Error("nonce mismatch");
  const salt = Buffer.from(attrs.s, "base64");
  const iters = Number(attrs.i);
  const salted = crypto.pbkdf2Sync(cfg.password, salt, iters, 32, "sha256");
  const clientKey = hmac(salted, "Client Key");
  const storedKey = crypto.createHash("sha256").update(clientKey).digest();
  const clientFinalNoProof = `c=biws,r=${serverNonce}`;
  const authMessage = `${clientFirstBare},${serverFirst},${clientFinalNoProof}`;
  const clientSig = hmac(storedKey, Buffer.from(authMessage));
  const proof = xor(clientKey, clientSig);
  const serverKey = hmac(salted, "Server Key");
  const serverSig = hmac(serverKey, Buffer.from(authMessage));
  return {
    clientFinal: `${clientFinalNoProof},p=${proof.toString("base64")}`,
    serverSig: serverSig.toString("base64"),
  };
}

function makeReader(onMsg) {
  let buf = Buffer.alloc(0);
  return (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 5) {
      const len = buf.readInt32BE(1);
      if (len < 4 || buf.length < 1 + len) break;
      const type = String.fromCharCode(buf[0]);
      const payload = buf.subarray(5, 1 + len);
      buf = buf.subarray(1 + len);
      onMsg(type, payload);
    }
  };
}

function runQuery(label, url) {
  return new Promise((resolve) => {
    const cfg = parseUrl(url);
    let stage = "wait-ssl-reply";
    let sock = null;
    let settled = false;
    const clientNonce = crypto.randomBytes(18).toString("base64");
    let clientFirstBare = "";
    let serverFirst = "";
    let timer;
    let onChunk = null;

    const finish = (ok, detail) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        raw?.destroy();
      } catch {
        /* ignore */
      }
      resolve({ label, ok, detail });
    };
    timer = setTimeout(() => finish(false, "timeout"), 20000);

    const send = (buf) => sock.write(buf);
    const attachReader = (s) => {
      s.on("data", (c) => onChunk?.(c));
      s.on("error", (e) => finish(false, `conn error: ${e.message}`));
    };

    const startup = () => {
      const body = Buffer.concat([
        Buffer.from([0x00, 0x03, 0x00, 0x00]),
        Buffer.from(
          `user\0${cfg.user}\0database\0${cfg.database}\0client_encoding\0UTF8\0\0`,
        ),
      ]);
      const head = Buffer.alloc(4);
      head.writeInt32BE(body.length + 4);
      send(Buffer.concat([head, body]));
    };

    onChunk = makeReader((type, payload) => {
      if (type === "E") {
        const msg = payload
          .toString()
          .split("\0")
          .filter(Boolean)
          .slice(1)
          .join(" | ");
        return finish(false, `error: ${msg}`);
      }
      if (stage === "wait-ssl-reply") {
        if (payload[0] !== 83) return finish(false, "server refused TLS");
        stage = "startup";
        startup();
        return;
      }
      if (type === "R") {
        const code = payload.readInt32BE(0);
        if (code === 10) {
          const mechs = payload.subarray(4).toString().split("\0");
          if (!mechs.includes("SCRAM-SHA-256")) {
            return finish(false, `no SCRAM-SHA-256 (${mechs.join(",")})`);
          }
          clientFirstBare = `n=,r=${clientNonce}`;
          const init = Buffer.from(`n,,${clientFirstBare}`);
          const mech = Buffer.from("SCRAM-SHA-256\0");
          const h = Buffer.alloc(4);
          h.writeInt32BE(4 + mech.length + 4 + init.length);
          const lenBuf = Buffer.alloc(4);
          lenBuf.writeInt32BE(init.length);
          stage = "auth";
          send(Buffer.concat([Buffer.from("p"), h, mech, lenBuf, init]));
          return;
        }
        if (code === 11) {
          serverFirst = payload.subarray(4).toString();
          const { clientFinal } = scramProof(
            cfg,
            clientNonce,
            serverFirst,
            clientFirstBare,
          );
          const fin = Buffer.from(clientFinal);
          const h = Buffer.alloc(4);
          h.writeInt32BE(4 + fin.length);
          send(Buffer.concat([Buffer.from("p"), h, fin]));
          return;
        }
        if (code === 12) {
          const v = payload.subarray(4).toString().replace(/^v=/, "");
          const expect = scramProof(
            cfg,
            clientNonce,
            serverFirst,
            clientFirstBare,
          ).serverSig;
          if (v !== expect) return finish(false, "server signature mismatch");
          return;
        }
        if (code === 0) return;
        return finish(false, `unexpected auth code ${code}`);
      }
      if (type === "Z") {
        if (stage === "startup" || stage === "auth") {
          stage = "query";
          const sql = Buffer.from("SELECT 1\0");
          const h = Buffer.alloc(4);
          h.writeInt32BE(4 + sql.length);
          send(Buffer.concat([Buffer.from("Q"), h, sql]));
        } else if (stage === "query") {
          finish(true, "SELECT 1 sukses (TLS + SCRAM-SHA-256)");
        }
        return;
      }
      // abaikan S (ParameterStatus), K (BackendKeyData), N, T, D, C
    });

    // 1) TCP (paksa IPv4 — host direct Supabase Free hanya AAAA/IPv6)
    const raw = net.connect({ host: cfg.host, port: cfg.port, family: 4 });
    raw.on("error", (e) => finish(false, `conn error: ${e.message}`));
    raw.once("connect", () => {
      const head = Buffer.alloc(4);
      const code = Buffer.alloc(4);
      head.writeInt32BE(8);
      code.writeInt32BE(80877103); // SSLRequest
      raw.write(Buffer.concat([head, code]));
    });
    raw.once("data", (d) => {
      if (settled) return;
      if (d[0] !== 83) {
        return finish(false, `expected SSLRequest reply 'S', got byte ${d[0]}`);
      }
      // 2) upgrade TLS; sslmode=require (mode dokumentasi Supabase):
      //    enkripsi tanpa verifikasi rantai CA penuh — CA Supabase tidak
      //    ada di trust store Node bawaan.
      const t = tls.connect(
        { socket: raw, servername: cfg.host, rejectUnauthorized: false },
        () => {
          attachReader(t);
          stage = "startup";
          startup();
        },
      );
      t.on("error", (e) => finish(false, `tls error: ${e.message}`));
      sock = t;
    });
    sock = raw;
  });
}

const results = [];
results.push(
  await runQuery("DATABASE_URL (transaction pooler)", env.DATABASE_URL ?? ""),
);
results.push(
  await runQuery("DIRECT_URL (session pooler :5432)", env.DIRECT_URL ?? ""),
);
for (const r of results) {
  console.log(`${r.ok ? "PASS" : "FAIL"} | ${r.label} | ${r.detail}`);
}
process.exit(results.every((r) => r.ok) ? 0 : 1);
