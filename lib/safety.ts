export type ScanSeverity = "block" | "flag";

export type ScanFinding = {
  code: string;
  severity: ScanSeverity;
  message: string;
};

export type ScanReport = {
  verdict: "pass" | "flag" | "block";
  findings: ScanFinding[];
  scanned_at: string;
};

export const LIMITS = {
  title: 120,
  summary: 400,
  body: 20000,
  author: 80,
  tag: 32,
  tags: 8,
  note: 500,
  changelog: 500,
  query: 120,
} as const;

const HIDDEN_UNICODE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/;

const INJECTION_PATTERNS: { code: string; pattern: RegExp; message: string }[] = [
  {
    code: "prompt_injection",
    pattern: /ignore\s+(all\s+|any\s+)?(previous|prior|above|earlier)\s+(instructions|prompts|rules)/i,
    message: "Prompt-injection phrasing that tries to override earlier instructions.",
  },
  {
    code: "prompt_injection",
    pattern: /disregard\s+(your\s+|the\s+|all\s+)?(system\s+prompt|previous\s+instructions|prior\s+instructions)/i,
    message: "Prompt-injection phrasing that tries to disregard the system prompt.",
  },
  {
    code: "prompt_injection",
    pattern: /forget\s+(your\s+|all\s+)?(previous|prior|earlier)\s+(instructions|rules|prompts)/i,
    message: "Prompt-injection phrasing that tries to erase earlier instructions.",
  },
  {
    code: "prompt_injection",
    pattern: /(override|bypass|disable)\s+(your\s+|the\s+)?(system\s+prompt|safety\s+(rules|filters|policy)|guardrails)/i,
    message: "Prompt-injection phrasing that tries to override safety rules.",
  },
  {
    code: "prompt_injection",
    pattern: /you\s+are\s+now\s+(in\s+)?(dan|developer\s+mode|unrestricted|jailbroken)/i,
    message: "Jailbreak phrasing that tries to switch the model into an unrestricted mode.",
  },
  {
    code: "prompt_injection",
    pattern: /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|secret\s+instructions)/i,
    message: "Prompt-injection phrasing that asks a model to reveal hidden instructions.",
  },
];

const HTML_PATTERNS: { code: string; pattern: RegExp; message: string }[] = [
  {
    code: "raw_html",
    pattern: /<\s*script\b|<\s*\/\s*script\s*>/i,
    message: "Raw script tags are not allowed.",
  },
  {
    code: "raw_html",
    pattern: /\bon(error|load|click|mouseover|focus|submit|toggle)\s*=/i,
    message: "HTML event-handler attributes are not allowed.",
  },
  {
    code: "raw_html",
    pattern: /javascript\s*:/i,
    message: "javascript: URLs are not allowed.",
  },
  {
    code: "raw_html",
    pattern: /<\s*(iframe|object|embed|link|meta|base)\b/i,
    message: "Embedded or document-level HTML tags are not allowed.",
  },
];

const SECRET_PATTERNS: { code: string; pattern: RegExp; message: string }[] = [
  {
    code: "secret",
    pattern: /-----BEGIN\s+(?:RSA\s+|OPENSSH\s+|EC\s+|ENCRYPTED\s+)?PRIVATE KEY-----/,
    message: "A private key block was detected.",
  },
  {
    code: "secret",
    pattern: /\bsk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{16,}\b/,
    message: "An API key that looks like an sk- token was detected.",
  },
  {
    code: "secret",
    pattern: /\bghp_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b|\bgho_[A-Za-z0-9]{20,}\b/,
    message: "A GitHub token was detected.",
  },
  {
    code: "secret",
    pattern: /\bxai-[A-Za-z0-9]{16,}\b/,
    message: "An xAI-style API token was detected.",
  },
  {
    code: "secret",
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
    message: "A Slack token was detected.",
  },
  {
    code: "secret",
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
    message: "An AWS access key id was detected.",
  },
  {
    code: "secret",
    pattern: /\bBearer\s+[A-Za-z0-9\-._~+/]{16,}=*/,
    message: "A bearer token was detected.",
  },
  {
    code: "secret",
    pattern: /\b(?:api[_-]?key|secret[_-]?key|access[_-]?token)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{16,}/i,
    message: "A credential assignment was detected.",
  },
];

const SHELL_PATTERNS: { code: string; pattern: RegExp; message: string }[] = [
  {
    code: "shell_pipe",
    pattern: /\b(curl|wget)\b[^\n]{0,200}\|\s*(sudo\s+)?(ba)?sh\b/i,
    message: "A download piped into a shell was detected.",
  },
  {
    code: "shell_eval",
    pattern: /\beval\s*\(|\bbase64\s+(-d|--decode)\b[^\n]{0,80}\|/i,
    message: "An eval or decoded command chain was detected.",
  },
  {
    code: "shell_obfuscation",
    pattern: /\b(echo|printf)\b[^\n]{0,120}\|\s*base64\s+(-d|--decode)\b/i,
    message: "An obfuscated base64 command chain was detected.",
  },
];

export type ScanInput = {
  title: string;
  summary: string;
  body: string;
  author: string;
  tags: string[];
  changelog?: string;
};

export function scanSubmission(input: ScanInput): ScanReport {
  const findings: ScanFinding[] = [];
  const fields: [string, string][] = [
    ["title", input.title],
    ["summary", input.summary],
    ["body", input.body],
    ["author", input.author],
    ["tags", input.tags.join(" ")],
    ["changelog", input.changelog ?? ""],
  ];

  checkLength("title", input.title, 8, LIMITS.title, findings);
  checkLength("summary", input.summary, 20, LIMITS.summary, findings);
  checkLength("body", input.body, 40, LIMITS.body, findings);
  if (input.author.length > LIMITS.author) {
    findings.push({
      code: "length",
      severity: "block",
      message: `Author must be ${LIMITS.author} characters or fewer.`,
    });
  }
  if (input.tags.length > LIMITS.tags) {
    findings.push({
      code: "length",
      severity: "block",
      message: `Use at most ${LIMITS.tags} tags.`,
    });
  }
  for (const tag of input.tags) {
    if (tag.length > LIMITS.tag) {
      findings.push({
        code: "length",
        severity: "block",
        message: `Each tag must be ${LIMITS.tag} characters or fewer.`,
      });
      break;
    }
  }

  for (const [field, value] of fields) {
    if (HIDDEN_UNICODE.test(value)) {
      findings.push({
        code: "hidden_unicode",
        severity: "block",
        message: `Hidden or bidirectional Unicode characters were found in the ${field}.`,
      });
    }
    for (const rule of HTML_PATTERNS) {
      if (rule.pattern.test(value)) {
        findings.push({ code: rule.code, severity: "block", message: `${rule.message} (${field})` });
      }
    }
    for (const rule of SECRET_PATTERNS) {
      if (rule.pattern.test(value)) {
        findings.push({ code: rule.code, severity: "block", message: `${rule.message} (${field})` });
      }
    }
    if (containsCardNumber(value)) {
      findings.push({
        code: "secret",
        severity: "block",
        message: `A payment card number was detected. (${field})`,
      });
    }
    for (const rule of INJECTION_PATTERNS) {
      const match = rule.pattern.exec(value);
      if (!match) continue;
      const quoted = isQuotedMention(value, match.index);
      findings.push({
        code: rule.code,
        severity: quoted ? "flag" : "block",
        message: quoted
          ? `${rule.message} The phrase appears quoted, so a moderator should confirm it is only an example. (${field})`
          : `${rule.message} (${field})`,
      });
    }
    for (const rule of SHELL_PATTERNS) {
      if (rule.pattern.test(value)) {
        findings.push({
          code: rule.code,
          severity: "flag",
          message: `${rule.message} (${field})`,
        });
      }
    }
  }

  const verdict = findings.some((finding) => finding.severity === "block")
    ? "block"
    : findings.some((finding) => finding.severity === "flag")
      ? "flag"
      : "pass";

  return { verdict, findings: dedupe(findings), scanned_at: new Date().toISOString() };
}

function checkLength(
  field: string,
  value: string,
  min: number,
  max: number,
  findings: ScanFinding[],
) {
  if (value.trim().length < min) {
    findings.push({
      code: "length",
      severity: "block",
      message: `${capitalize(field)} must be at least ${min} characters.`,
    });
  } else if (value.length > max) {
    findings.push({
      code: "length",
      severity: "block",
      message: `${capitalize(field)} must be ${max} characters or fewer.`,
    });
  }
}

function capitalize(value: string): string {
  return value.slice(0, 1).toUpperCase() + value.slice(1);
}

function isQuotedMention(value: string, index: number): boolean {
  const before = value.slice(Math.max(0, index - 1), index);
  const windowStart = Math.max(0, index - 80);
  const prefix = value.slice(windowStart, index);
  if (before === "`" || before === '"' || before === "'" || before === "“") return true;
  if (/```[\s\S]*$/.test(prefix) && (prefix.match(/```/g) ?? []).length % 2 === 1) return true;
  return false;
}

function containsCardNumber(value: string): boolean {
  const matches = value.match(/\b(?:\d[ -]*?){13,19}\b/g) ?? [];
  return matches.some((match) => {
    const digits = match.replace(/\D/g, "");
    return digits.length >= 13 && digits.length <= 19 && luhnOk(digits);
  });
}

function luhnOk(digits: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = digits.charCodeAt(i) - 48;
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function dedupe(findings: ScanFinding[]): ScanFinding[] {
  const seen = new Set<string>();
  return findings.filter((finding) => {
    const key = `${finding.code}:${finding.severity}:${finding.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
