<script>
  import { marked } from "marked";

  let { repo, release = null, readme = null } = $props();

  marked.setOptions({
    breaks: true,
    gfm: true,
  });

  let readmeHtml = $derived(readme ? marked.parse(readme) : null);

  const LANGUAGE_COLORS = {
    JavaScript:  "#f1e05a",
    TypeScript:  "#3178c6",
    Python:      "#3572A5",
    Java:        "#b07219",
    Go:          "#00ADD8",
    Rust:        "#dea584",
    Ruby:        "#701516",
    C:           "#555555",
    "C++":       "#f34b7d",
    "C#":        "#178600",
    HTML:        "#e34c26",
    CSS:         "#563d7c",
    SCSS:        "#c6538c",
    Shell:       "#89e051",
    PHP:         "#4F5D95",
    Kotlin:      "#A97BFF",
    Swift:       "#F05138",
    Dart:        "#00B4AB",
    Lua:         "#000080",
    Elixir:      "#6e4a7e",
    Haskell:     "#5e5086",
    Clojure:     "#db5855",
    Scala:       "#c22d40",
    Svelte:      "#ff3e00",
    Vue:         "#41b883",
    Dockerfile:  "#384d54",
    MDX:         "#1d72aa",
  };

  let langColor = $derived(LANGUAGE_COLORS[repo.language] ?? "#8b949e");

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function formatNumber(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "k";
    return String(n);
  }
</script>

<div class="repo-detail">
  <h1>
    <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
      {repo.name}
    </a>
    {#if repo.fork}
      <span class="fork-badge">fork</span>
    {/if}
  </h1>

  {#if repo.description}
    <p class="detail-desc">{repo.description}</p>
  {/if}

  <div class="detail-stats">
    {#if repo.language}
      <span class="detail-stat">
        <span class="language-dot" style="background-color: {langColor}"></span>
        {repo.language}
      </span>
    {/if}

    <span class="detail-stat">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.751.751 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/>
      </svg>
      {formatNumber(repo.stargazers_count)}
    </span>

    <span class="detail-stat">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878a2.25 2.25 0 10-1.5 0z"/>
      </svg>
      {formatNumber(repo.forks_count)}
    </span>

    <span class="detail-stat">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d="M1.679 7.932c.412-.621 1.242-1.75 2.366-2.717C5.175 4.242 6.527 3.5 8 3.5a5.5 5.5 0 015.5 5.5c0 1.416-.605 2.69-1.568 3.576-.124.11-.247.213-.371.305.258.182.535.349.83.483a.75.75 0 11-.632 1.36A7.35 7.35 0 0111.5 13.5a5.5 5.5 0 01-8.492-4.587.75.75 0 011.254-.826A4.002 4.002 0 008 12a4 4 0 003.457-1.985 5.488 5.488 0 01-3.457-1.015 5.488 5.488 0 01-1.64-1.64c-.17-.17-.33-.35-.48-.54a4.002 4.002 0 00-3.476 1.892.75.75 0 11-1.254.826 5.499 5.499 0 013.68-2.535z"/>
      </svg>
      {formatNumber(repo.watchers_count)}
    </span>

    <span class="detail-stat">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d="M8 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
        <path fill="currentColor" d="M8 0a8 8 0 100 16A8 8 0 008 0zM1.5 8a6.5 6.5 0 1113 0 6.5 6.5 0 01-13 0z"/>
      </svg>
      {formatNumber(repo.open_issues_count)} issues
    </span>
  </div>

  {#if repo.topics && repo.topics.length > 0}
    <div class="detail-section">
      <h3>Topics</h3>
      <div class="topics-list">
        {#each repo.topics as topic}
          <span class="topic-tag">{topic}</span>
        {/each}
      </div>
    </div>
  {/if}

  <div class="detail-section">
    <h3>Details</h3>
    <div class="detail-meta">
      {#if repo.license}
        <div><strong>License:</strong> {repo.license.spdx_id || repo.license.name}</div>
      {/if}
      <div><strong>Default branch:</strong> {repo.default_branch}</div>
      <div><strong>Created:</strong> {formatDate(repo.created_at)}</div>
      <div><strong>Updated:</strong> {formatDate(repo.updated_at)}</div>
      {#if repo.fork && repo.source}
        <div>
          <strong>Forked from:</strong>
          <a href={repo.source.html_url} target="_blank" rel="noopener noreferrer">
            {repo.source.full_name}
          </a>
        </div>
      {/if}
    </div>
  </div>

  {#if release}
    <div class="detail-section">
      <h3>Latest Release</h3>
      <div class="release-info">
        <a class="release-name" href={release.html_url} target="_blank" rel="noopener noreferrer">
          {release.name || release.tag_name}
        </a>
        <span class="release-tag">{release.tag_name}</span>
        {#if release.prerelease}
          <span class="release-prerelease">pre-release</span>
        {/if}
        <span class="release-date">{formatDate(release.published_at)}</span>
      </div>
    </div>
  {/if}

  {#if readme}
    <div class="detail-section">
      <h3>README</h3>
      <div class="readme-content">
        {@html readmeHtml}
      </div>
    </div>
  {/if}
</div>
