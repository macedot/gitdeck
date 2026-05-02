<script>
  /**
   * @param {Object} props
   * @param {import('./github.js').Repo} props.repo
   */
  let { repo } = $props();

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
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 30)  return `${days}d ago`;
    if (days < 365) return `${Math.floor(days / 30)}mo ago`;
    return `${Math.floor(days / 365)}y ago`;
  }
</script>

<article class="card">
  <div class="card-header">
    <svg class="repo-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path fill="currentColor" d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z"/>
    </svg>
    <a class="repo-name" href={repo.html_url} target="_blank" rel="noopener noreferrer">
      {repo.name}
    </a>
    {#if repo.fork}
      <span class="fork-badge">fork</span>
    {/if}
  </div>

  {#if repo.description}
    <p class="description">{repo.description}</p>
  {/if}

  <div class="card-footer">
    {#if repo.language}
      <span class="language">
        <span class="language-dot" style="background-color: {langColor}"></span>
        {repo.language}
      </span>
    {/if}

    {#if repo.stargazers_count > 0}
      <span class="stat">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.751.751 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/>
        </svg>
        {repo.stargazers_count}
      </span>
    {/if}

    {#if repo.forks_count > 0}
      <span class="stat">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878a2.25 2.25 0 10-1.5 0z"/>
        </svg>
        {repo.forks_count}
      </span>
    {/if}

    <span class="updated">{formatDate(repo.updated_at)}</span>
  </div>
</article>
