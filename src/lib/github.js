const BASE = "https://api.github.com";

export async function fetchUserRepos(username, page = 1, perPage = 100) {
  const url = `${BASE}/users/${encodeURIComponent(username)}/repos?sort=updated&direction=desc&per_page=${perPage}&page=${page}`;

  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  const rate = {
    remaining: parseInt(res.headers.get("x-ratelimit-remaining") ?? "0", 10),
    limit: parseInt(res.headers.get("x-ratelimit-limit") ?? "0", 10),
    reset: parseInt(res.headers.get("x-ratelimit-reset") ?? "0", 10),
  };

  if (res.status === 404) {
    throw new Error(`User "${username}" not found.`);
  }

  if (res.status === 403 && rate.remaining === 0) {
    const wait = Math.max(0, Math.floor(rate.reset - Date.now() / 1000));
    throw new Error(`Rate limit reached. Resets in ${formatTime(wait)}.`);
  }

  if (!res.ok) {
    throw new Error(`GitHub API returned ${res.status}.`);
  }

  const repos = await res.json();

  return { repos, rate };
}

export async function fetchRepoDetail(owner, repo) {
  const url = `${BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  const rate = {
    remaining: parseInt(res.headers.get("x-ratelimit-remaining") ?? "0", 10),
    limit: parseInt(res.headers.get("x-ratelimit-limit") ?? "0", 10),
    reset: parseInt(res.headers.get("x-ratelimit-reset") ?? "0", 10),
  };

  if (res.status === 404) {
    throw new Error(`Repo "${owner}/${repo}" not found.`);
  }

  if (res.status === 403 && rate.remaining === 0) {
    const wait = Math.max(0, Math.floor(rate.reset - Date.now() / 1000));
    throw new Error(`Rate limit reached. Resets in ${formatTime(wait)}.`);
  }

  if (!res.ok) {
    throw new Error(`GitHub API returned ${res.status}.`);
  }

  const repoData = await res.json();

  return { repo: repoData, rate };
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

/**
 * Fetch the latest release for a repository.
 * Returns null if no releases exist.
 */
export async function fetchLatestRelease(owner, repo) {
  const url = `${BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases/latest`;

  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (res.status === 404) return null;

  const rate = {
    remaining: parseInt(res.headers.get("x-ratelimit-remaining") ?? "0", 10),
    limit: parseInt(res.headers.get("x-ratelimit-limit") ?? "0", 10),
    reset: parseInt(res.headers.get("x-ratelimit-reset") ?? "0", 10),
  };

  if (res.status === 403 && rate.remaining === 0) {
    const wait = Math.max(0, Math.floor(rate.reset - Date.now() / 1000));
    throw new Error(`Rate limit reached. Resets in ${formatTime(wait)}.`);
  }

  if (!res.ok) {
    throw new Error(`GitHub API returned ${res.status}.`);
  }

  return res.json();
}

/**
 * Fetch the README content for a repository.
 * Returns the decoded markdown text.
 */
export async function fetchReadme(owner, repo) {
  const url = `${BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`;

  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (res.status === 404) return null;

  const rate = {
    remaining: parseInt(res.headers.get("x-ratelimit-remaining") ?? "0", 10),
    limit: parseInt(res.headers.get("x-ratelimit-limit") ?? "0", 10),
    reset: parseInt(res.headers.get("x-ratelimit-reset") ?? "0", 10),
  };

  if (res.status === 403 && rate.remaining === 0) {
    const wait = Math.max(0, Math.floor(rate.reset - Date.now() / 1000));
    throw new Error(`Rate limit reached. Resets in ${formatTime(wait)}.`);
  }

  if (!res.ok) {
    throw new Error(`GitHub API returned ${res.status}.`);
  }

  const data = await res.json();
  // GitHub returns content as base64-encoded
  return atob(data.content);
}
